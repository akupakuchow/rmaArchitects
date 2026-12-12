import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createDefaultSiteData } from './data/defaultSiteData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envStorageDir = String(process.env.STORAGE_DIR || '').trim();
const localStorageDir = path.join(__dirname, 'storage');
const BASE_STORAGE_DIR = envStorageDir
  ? path.resolve(envStorageDir)
  : fs.existsSync(localStorageDir)
    ? localStorageDir
    : __dirname;

const DATA_DIR = path.join(BASE_STORAGE_DIR, 'data');
const UPLOAD_DIR = path.join(BASE_STORAGE_DIR, 'uploads');
const DIST_DIR = path.join(__dirname, 'dist');
const SITE_DATA_PATH = path.join(DATA_DIR, 'siteData.json');
const ADMIN_AUTH_PATH = path.join(DATA_DIR, 'adminAuth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function ensureSiteDataInitialized() {
  const defaults = createDefaultSiteData();
  if (!fs.existsSync(SITE_DATA_PATH)) {
    fs.writeFileSync(SITE_DATA_PATH, JSON.stringify(defaults, null, 2), 'utf8');
    return defaults;
  }
  try {
    const raw = fs.readFileSync(SITE_DATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const rawProjects = Array.isArray(parsed.projects)
      ? parsed.projects
      : defaults.projects;
    const defaultCategoryBySlug = new Map(
      (defaults.projects || []).map((p) => [p.slug, p.category])
    );
    const categories = Array.isArray(parsed.categories)
      ? parsed.categories
      : defaults.categories;

    const projects = rawProjects.map((proj) => {
      if (typeof proj?.category === 'string' && proj.category.trim()) {
        return proj;
      }
      return {
        ...proj,
        category:
          defaultCategoryBySlug.get(proj?.slug) ||
          categories[0] ||
          'RESIDENCE',
      };
    });

    return {
      ...defaults,
      ...parsed,
      about: { ...defaults.about, ...(parsed.about || {}) },
      contact: { ...defaults.contact, ...(parsed.contact || {}) },
      entranceSlides: Array.isArray(parsed.entranceSlides)
        ? parsed.entranceSlides
        : defaults.entranceSlides,
      homeSlides: Array.isArray(parsed.homeSlides)
        ? parsed.homeSlides
        : defaults.homeSlides,
      categories,
      projects,
      press: Array.isArray(parsed.press) ? parsed.press : defaults.press,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
        ? parsed.newsletterSubscribers
        : [],
    };
  } catch (err) {
    console.error('Error reading existing siteData.json; leaving file untouched:', err);
    return defaults;
  }
}

function readSiteData() {
  return ensureSiteDataInitialized();
}

function writeSiteData(nextData) {
  const tmpPath = `${SITE_DATA_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextData, null, 2), 'utf8');
  fs.renameSync(tmpPath, SITE_DATA_PATH);
}

function readAuthStore() {
  if (!fs.existsSync(ADMIN_AUTH_PATH)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(ADMIN_AUTH_PATH, 'utf8')) || {};
  } catch {
    return {};
  }
}

function writeAuthStore(nextStore) {
  const tmpPath = `${ADMIN_AUTH_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, ADMIN_AUTH_PATH);
}

function getEnvAdminPasscode() {
  return String(process.env.ADMIN_PASSCODE || '').trim();
}

function getSessionSecret() {
  const envSecret = String(process.env.SESSION_SECRET || '').trim();
  if (envSecret) {
    return envSecret;
  }
  const store = readAuthStore();
  if (store.sessionSecret && typeof store.sessionSecret === 'string') {
    return store.sessionSecret;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  writeAuthStore({ ...store, sessionSecret: generated });
  return generated;
}

function hashSha256(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

function verifyPasscode(candidate) {
  const cleanCandidate = String(candidate || '').trim();
  if (!cleanCandidate) return false;

  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return crypto.timingSafeEqual(hashSha256(cleanCandidate), hashSha256(envPass));
  }

  const store = readAuthStore();
  if (store.passcodeSalt && store.passcodeHash) {
    const derived = crypto.scryptSync(cleanCandidate, store.passcodeSalt, 64);
    const stored = Buffer.from(store.passcodeHash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  }

  return false;
}

function issueAdminToken() {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    return parsed?.role === 'admin' && Number(parsed?.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const header = String(req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  return next();
}

const rateBuckets = new Map();
function createRateLimiter(maxRequests, windowMs) {
  return (req, res, next) => {
    const key = `${req.path}:${req.ip || 'unknown'}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || now > entry.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    entry.count += 1;
    return next();
  };
}

const authRateLimit = createRateLimiter(20, 15 * 60 * 1000);
const publicSubmitRateLimit = createRateLimiter(30, 15 * 60 * 1000);

function sanitizeText(value, maxLen = 2000) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeImageSrc(src) {
  const clean = String(src || '').trim();
  if (!clean) return '';
  if (clean.startsWith('/images/') || clean.startsWith('/uploads/')) {
    return clean;
  }
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeExternalUrl(url, allowEmpty = false) {
  const clean = String(url || '').trim();
  if (!clean) return allowEmpty ? '' : '#';
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Allow internal path links starting with /
    if (clean.startsWith('/') && !clean.startsWith('//')) {
      return clean;
    }
  }
  return null;
}

function slugifyTitle(text) {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `project-${Date.now()}`;
}

function collectReferencedUploads(siteData) {
  const refs = new Set();
  const track = (src) => {
    if (typeof src === 'string' && src.startsWith('/uploads/')) {
      refs.add(src);
    }
  };
  (siteData.entranceSlides || []).forEach((s) => track(s.src));
  (siteData.homeSlides || []).forEach((s) => track(s.src));
  (siteData.projects || []).forEach((p) => {
    track(p.heroSrc);
    (p.album || []).forEach((photo) => track(photo.src));
  });
  track(siteData.about?.portraitSrc);
  track(siteData.contact?.backgroundSrc);
  return refs;
}

function deleteOrphanedUploads(candidateUrls, currentSiteData) {
  const stillReferenced = collectReferencedUploads(currentSiteData);
  for (const url of candidateUrls) {
    if (typeof url !== 'string' || !url.startsWith('/uploads/')) continue;
    if (stillReferenced.has(url)) continue;
    const filename = path.basename(url);
    const resolved = path.resolve(UPLOAD_DIR, filename);
    if (!resolved.startsWith(`${UPLOAD_DIR}${path.sep}`)) continue;
    if (fs.existsSync(resolved)) {
      try {
        fs.unlinkSync(resolved);
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXTS.has(ext) ? ext : '.jpg';
    const base = path
      .basename(file.originalname || 'image', ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    cb(null, `${base || 'rma'}-${unique}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 30,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_IMAGE_EXTS.has(ext) && ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP, GIF, and AVIF image files are allowed.'));
    }
  },
});

ensureSiteDataInitialized();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

// Statically serve uploaded media
app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    maxAge: '7d',
    fallthrough: true,
  })
);
app.use('/uploads', (_req, res) => {
  res.status(404).json({ error: 'Uploaded asset not found' });
});

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Public Site Data (excludes private inquiries & newsletter subscribers)
app.get('/api/site-data', (_req, res) => {
  const data = readSiteData();
  res.json({
    entranceSlides: data.entranceSlides,
    homeSlides: data.homeSlides,
    categories: data.categories,
    projects: data.projects,
    about: data.about,
    press: data.press,
    contact: data.contact,
  });
});

// Public Design Inquiry Submission
app.post('/api/inquiries', publicSubmitRateLimit, (req, res) => {
  const name = sanitizeText(req.body?.name, 140);
  const email = sanitizeText(req.body?.email, 160);
  const phone = sanitizeText(req.body?.phone, 60);
  const projectType = sanitizeText(req.body?.projectType, 140) || 'Private Residence';
  const location = sanitizeText(req.body?.location, 160);
  const budget = sanitizeText(req.body?.budget, 100);
  const message = sanitizeText(req.body?.message, 3000);

  if (!name || !email || !location || !message) {
    return res
      .status(400)
      .json({ error: 'Name, email, project location, and project scope are required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const data = readSiteData();
  const inquiry = {
    id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name,
    email,
    phone,
    projectType,
    location,
    budget,
    message,
    createdAt: new Date().toISOString(),
  };

  data.inquiries = [inquiry, ...(data.inquiries || [])];
  writeSiteData(data);

  return res.status(201).json({ ok: true, inquiry });
});

// Public Newsletter Signup
app.post('/api/newsletter', publicSubmitRateLimit, (req, res) => {
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const data = readSiteData();
  const existing = (data.newsletterSubscribers || []).find(
    (s) => String(s.email).toLowerCase() === email
  );
  if (existing) {
    return res.json({ ok: true, alreadySubscribed: true, subscriber: existing });
  }

  const subscriber = {
    id: `sub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    email,
    subscribedAt: new Date().toISOString(),
  };
  data.newsletterSubscribers = [subscriber, ...(data.newsletterSubscribers || [])];
  writeSiteData(data);

  return res.status(201).json({ ok: true, alreadySubscribed: false, subscriber });
});

// Admin Auth Status & Setup
app.get('/api/admin/status', (_req, res) => {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return res.json({ configured: true, requiresSetup: false, source: 'env' });
  }
  const store = readAuthStore();
  if (store.passcodeHash && store.passcodeSalt) {
    return res.json({ configured: true, requiresSetup: false, source: 'local' });
  }
  return res.json({ configured: false, requiresSetup: true, source: 'none' });
});

app.post('/api/admin/setup', authRateLimit, (req, res) => {
  if (getEnvAdminPasscode()) {
    return res
      .status(409)
      .json({ error: 'Admin passcode is managed via ADMIN_PASSCODE environment variable.' });
  }
  const store = readAuthStore();
  if (store.passcodeHash && store.passcodeSalt) {
    return res.status(409).json({ error: 'Admin passcode is already configured.' });
  }

  const passcode = String(req.body?.passcode || '').trim();
  if (passcode.length < 6 || passcode.length > 128) {
    return res
      .status(400)
      .json({ error: 'Passcode must be between 6 and 128 characters.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  writeAuthStore({
    ...store,
    passcodeSalt: salt,
    passcodeHash: hash,
  });

  const token = issueAdminToken();
  return res.status(201).json({ ok: true, token });
});

app.post('/api/admin/login', authRateLimit, (req, res) => {
  const passcode = String(req.body?.passcode || '');
  if (!verifyPasscode(passcode)) {
    return res.status(401).json({ error: 'Invalid admin passcode.' });
  }
  const token = issueAdminToken();
  return res.json({ ok: true, token });
});

// Protected Admin Dashboard Payload
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const data = readSiteData();
  res.json(data);
});

// Protected Media Upload (single "file" or multiple "files")
app.post(
  '/api/admin/upload',
  requireAdmin,
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'files', maxCount: 30 },
  ]),
  (req, res) => {
    const fileMap = req.files || {};
    const uploaded = [
      ...(Array.isArray(fileMap.file) ? fileMap.file : []),
      ...(Array.isArray(fileMap.files) ? fileMap.files : []),
    ];

    if (uploaded.length === 0) {
      return res.status(400).json({ error: 'No image files received.' });
    }

    const files = uploaded.map((f) => ({
      url: `/uploads/${f.filename}`,
      filename: f.filename,
      originalName: f.originalname,
      size: f.size,
    }));

    return res.status(201).json({ ok: true, files });
  }
);

// Protected: Update Hero Sliders (Entrance & Home)
app.put('/api/admin/sliders', requireAdmin, (req, res) => {
  const data = readSiteData();
  const prevRefs = collectReferencedUploads(data);

  const normalizeSlides = (arr, prefix) =>
    arr
      .map((item, idx) => {
        const src = sanitizeImageSrc(item?.src);
        if (!src) return null;
        return {
          id: sanitizeText(item?.id, 80) || `${prefix}-${Date.now()}-${idx}`,
          src,
          alt: sanitizeText(item?.alt, 300) || 'RMA Architects architectural showcase',
          title: sanitizeText(item?.title, 160) || 'Architectural Commission',
          location: sanitizeText(item?.location, 160) || 'Dhaka, Bangladesh',
          year: sanitizeText(item?.year, 24) || '2026',
          materials: sanitizeText(item?.materials, 240) || '',
          summary: sanitizeText(item?.summary, 500) || '',
        };
      })
      .filter(Boolean);

  if (Array.isArray(req.body?.entranceSlides)) {
    const nextEntrance = normalizeSlides(req.body.entranceSlides, 'entrance');
    if (nextEntrance.length === 0) {
      return res.status(400).json({ error: 'Entrance slider must have at least one slide.' });
    }
    data.entranceSlides = nextEntrance;
  }

  if (Array.isArray(req.body?.homeSlides)) {
    const nextHome = normalizeSlides(req.body.homeSlides, 'home');
    if (nextHome.length === 0) {
      return res.status(400).json({ error: 'Home slider must have at least one slide.' });
    }
    data.homeSlides = nextHome;
  }

  writeSiteData(data);
  deleteOrphanedUploads(prevRefs, data);

  return res.json({
    ok: true,
    entranceSlides: data.entranceSlides,
    homeSlides: data.homeSlides,
  });
});

// Protected: Create Project Album
app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const data = readSiteData();
  const title = sanitizeText(req.body?.title, 160).toUpperCase();
  const heroSrc = sanitizeImageSrc(req.body?.heroSrc);

  if (!title) {
    return res.status(400).json({ error: 'Project title is required.' });
  }
  if (!heroSrc) {
    return res.status(400).json({ error: 'A valid cover image is required.' });
  }

  const requestedSlug = sanitizeText(req.body?.slug, 120);
  const baseSlug = slugifyTitle(requestedSlug || title);
  let slug = baseSlug;
  let counter = 2;
  while ((data.projects || []).some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const albumInput = Array.isArray(req.body?.album) ? req.body.album : [];
  const album = albumInput
    .map((photo, idx) => {
      const src = sanitizeImageSrc(photo?.src);
      if (!src) return null;
      return {
        id: sanitizeText(photo?.id, 100) || `${slug}-${Date.now()}-${idx}`,
        src,
        alt: sanitizeText(photo?.alt, 300) || `${title} — architectural view ${idx + 1}`,
        caption:
          sanitizeText(photo?.caption, 200) ||
          `${title} · Plate ${String(idx + 1).padStart(2, '0')}`,
        rowAspect: photo?.rowAspect === 'portrait' ? 'portrait' : 'landscape',
      };
    })
    .filter(Boolean);

  if (album.length === 0) {
    album.push({
      id: `${slug}-1`,
      src: heroSrc,
      alt: `${title} — architectural view 1`,
      caption: `${title} · Plate 01`,
      rowAspect: 'landscape',
    });
  }

  const projectCategory =
    sanitizeText(req.body?.category, 80).toUpperCase() ||
    (data.categories || [])[0] ||
    'RESIDENCE';

  const project = {
    slug,
    title,
    category: projectCategory,
    location: sanitizeText(req.body?.location, 160) || 'Dhaka, Bangladesh',
    year: sanitizeText(req.body?.year, 24) || String(new Date().getFullYear()),
    area: sanitizeText(req.body?.area, 80) || 'TBD',
    typology: sanitizeText(req.body?.typology, 160) || 'Architecture & Interior Design',
    materials: sanitizeText(req.body?.materials, 240) || 'Natural Stone · Warm Timber',
    photographer: sanitizeText(req.body?.photographer, 140) || 'RMA Archive',
    published: sanitizeText(req.body?.published, 140) || 'RMA Monograph',
    leadArchitect: sanitizeText(req.body?.leadArchitect, 140) || 'Rafia Mariam Ahmed',
    structuralEngineer:
      sanitizeText(req.body?.structuralEngineer, 140) || 'RMA Structural Consultants',
    contractor: sanitizeText(req.body?.contractor, 140) || 'Dhaka Craft Guild',
    heroSrc,
    heroAlt: sanitizeText(req.body?.heroAlt, 300) || `${title} cover architectural photograph`,
    overview: sanitizeText(req.body?.overview, 3000) || '',
    album,
  };

  data.projects = [...(data.projects || []), project];
  writeSiteData(data);

  return res.status(201).json({ ok: true, project, projects: data.projects });
});

// Protected: Update Project Album
app.put('/api/admin/projects/:slug', requireAdmin, (req, res) => {
  const data = readSiteData();
  const prevRefs = collectReferencedUploads(data);
  const idx = (data.projects || []).findIndex((p) => p.slug === req.params.slug);
  if (idx === -1) {
    return res.status(404).json({ error: 'Project album not found.' });
  }

  const current = data.projects[idx];
  const nextTitle = req.body?.title
    ? sanitizeText(req.body.title, 160).toUpperCase()
    : current.title;
  const nextHeroSrc = req.body?.heroSrc
    ? sanitizeImageSrc(req.body.heroSrc) || current.heroSrc
    : current.heroSrc;

  let nextAlbum = current.album;
  if (Array.isArray(req.body?.album)) {
    nextAlbum = req.body.album
      .map((photo, pIdx) => {
        const src = sanitizeImageSrc(photo?.src);
        if (!src) return null;
        return {
          id: sanitizeText(photo?.id, 100) || `${current.slug}-${Date.now()}-${pIdx}`,
          src,
          alt:
            sanitizeText(photo?.alt, 300) ||
            `${nextTitle} — architectural view ${pIdx + 1}`,
          caption:
            sanitizeText(photo?.caption, 200) ||
            `${nextTitle} · Plate ${String(pIdx + 1).padStart(2, '0')}`,
          rowAspect: photo?.rowAspect === 'portrait' ? 'portrait' : 'landscape',
        };
      })
      .filter(Boolean);
  }

  const updated = {
    ...current,
    title: nextTitle,
    category:
      req.body?.category !== undefined
        ? sanitizeText(req.body.category, 80).toUpperCase()
        : current.category || '',
    location:
      req.body?.location !== undefined
        ? sanitizeText(req.body.location, 160)
        : current.location,
    year: req.body?.year !== undefined ? sanitizeText(req.body.year, 24) : current.year,
    area: req.body?.area !== undefined ? sanitizeText(req.body.area, 80) : current.area,
    typology:
      req.body?.typology !== undefined
        ? sanitizeText(req.body.typology, 160)
        : current.typology,
    materials:
      req.body?.materials !== undefined
        ? sanitizeText(req.body.materials, 240)
        : current.materials,
    photographer:
      req.body?.photographer !== undefined
        ? sanitizeText(req.body.photographer, 140)
        : current.photographer,
    published:
      req.body?.published !== undefined
        ? sanitizeText(req.body.published, 140)
        : current.published,
    leadArchitect:
      req.body?.leadArchitect !== undefined
        ? sanitizeText(req.body.leadArchitect, 140)
        : current.leadArchitect,
    structuralEngineer:
      req.body?.structuralEngineer !== undefined
        ? sanitizeText(req.body.structuralEngineer, 140)
        : current.structuralEngineer,
    contractor:
      req.body?.contractor !== undefined
        ? sanitizeText(req.body.contractor, 140)
        : current.contractor,
    heroSrc: nextHeroSrc,
    heroAlt:
      req.body?.heroAlt !== undefined
        ? sanitizeText(req.body.heroAlt, 300)
        : current.heroAlt,
    overview:
      req.body?.overview !== undefined
        ? sanitizeText(req.body.overview, 3000)
        : current.overview,
    album: nextAlbum,
  };

  data.projects[idx] = updated;
  writeSiteData(data);
  deleteOrphanedUploads(prevRefs, data);

  return res.json({ ok: true, project: updated, projects: data.projects });
});

// Protected: Delete Project Album
app.delete('/api/admin/projects/:slug', requireAdmin, (req, res) => {
  const data = readSiteData();
  const prevRefs = collectReferencedUploads(data);
  const exists = (data.projects || []).some((p) => p.slug === req.params.slug);
  if (!exists) {
    return res.status(404).json({ error: 'Project album not found.' });
  }
  data.projects = data.projects.filter((p) => p.slug !== req.params.slug);
  writeSiteData(data);
  deleteOrphanedUploads(prevRefs, data);

  return res.json({ ok: true, projects: data.projects });
});

// Protected: Project Categories CRUD
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const name = sanitizeText(req.body?.name, 80).toUpperCase();
  if (!name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  if (name === 'ALL') {
    return res.status(400).json({ error: '"ALL" is reserved for viewing all projects.' });
  }

  const data = readSiteData();
  const categories = Array.isArray(data.categories) ? data.categories : [];
  if (categories.includes(name)) {
    return res.status(409).json({ error: `Category "${name}" already exists.` });
  }

  data.categories = [...categories, name];
  writeSiteData(data);

  return res.status(201).json({ ok: true, category: name, categories: data.categories });
});

app.delete('/api/admin/categories/:name', requireAdmin, (req, res) => {
  const target = sanitizeText(decodeURIComponent(req.params.name || ''), 80).toUpperCase();
  if (!target) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  const data = readSiteData();
  const categories = Array.isArray(data.categories) ? data.categories : [];
  if (!categories.includes(target)) {
    return res.status(404).json({ error: 'Category not found.' });
  }

  const inUse = (data.projects || []).some(
    (p) => String(p.category || '').toUpperCase() === target
  );
  if (inUse) {
    return res.status(409).json({
      error: `Category "${target}" is assigned to one or more albums. Reassign those albums before deleting.`,
    });
  }

  data.categories = categories.filter((c) => c !== target);
  writeSiteData(data);

  return res.json({ ok: true, categories: data.categories });
});

// Protected: Update About Page
app.put('/api/admin/about', requireAdmin, (req, res) => {
  const data = readSiteData();
  const prevRefs = collectReferencedUploads(data);
  const current = data.about || {};

  const portraitSrc = req.body?.portraitSrc
    ? sanitizeImageSrc(req.body.portraitSrc) || current.portraitSrc
    : current.portraitSrc;

  data.about = {
    portraitSrc,
    portraitAlt:
      req.body?.portraitAlt !== undefined
        ? sanitizeText(req.body.portraitAlt, 300)
        : current.portraitAlt,
    heading:
      req.body?.heading !== undefined
        ? sanitizeText(req.body.heading, 160)
        : current.heading,
    principalHeading:
      req.body?.principalHeading !== undefined
        ? sanitizeText(req.body.principalHeading, 160)
        : current.principalHeading,
    principalBio:
      req.body?.principalBio !== undefined
        ? sanitizeText(req.body.principalBio, 4000)
        : current.principalBio,
    ideologyHeading:
      req.body?.ideologyHeading !== undefined
        ? sanitizeText(req.body.ideologyHeading, 160)
        : current.ideologyHeading,
    ideologyText:
      req.body?.ideologyText !== undefined
        ? sanitizeText(req.body.ideologyText, 4000)
        : current.ideologyText,
  };

  writeSiteData(data);
  deleteOrphanedUploads(prevRefs, data);

  return res.json({ ok: true, about: data.about });
});

// Protected: Press CRUD
app.post('/api/admin/press', requireAdmin, (req, res) => {
  const publication = sanitizeText(req.body?.publication, 160).toUpperCase();
  const title = sanitizeText(req.body?.title, 300);
  const url = sanitizeExternalUrl(req.body?.url);

  if (!publication || !title || !url) {
    return res
      .status(400)
      .json({ error: 'Publication name, article title, and valid URL are required.' });
  }

  const data = readSiteData();
  const item = {
    id: `press-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    publication,
    title,
    url,
  };
  data.press = [item, ...(data.press || [])];
  writeSiteData(data);

  return res.status(201).json({ ok: true, item, press: data.press });
});

app.put('/api/admin/press/:id', requireAdmin, (req, res) => {
  const data = readSiteData();
  const idx = (data.press || []).findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Press entry not found.' });
  }

  const current = data.press[idx];
  const nextUrl =
    req.body?.url !== undefined ? sanitizeExternalUrl(req.body.url) : current.url;
  if (nextUrl === null) {
    return res.status(400).json({ error: 'Invalid article URL.' });
  }

  const updated = {
    ...current,
    publication:
      req.body?.publication !== undefined
        ? sanitizeText(req.body.publication, 160).toUpperCase()
        : current.publication,
    title:
      req.body?.title !== undefined
        ? sanitizeText(req.body.title, 300)
        : current.title,
    url: nextUrl,
  };

  data.press[idx] = updated;
  writeSiteData(data);

  return res.json({ ok: true, item: updated, press: data.press });
});

app.delete('/api/admin/press/:id', requireAdmin, (req, res) => {
  const data = readSiteData();
  const exists = (data.press || []).some((p) => p.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ error: 'Press entry not found.' });
  }
  data.press = data.press.filter((p) => p.id !== req.params.id);
  writeSiteData(data);
  return res.json({ ok: true, press: data.press });
});

// Protected: Update Work With Us / Contact
app.put('/api/admin/contact', requireAdmin, (req, res) => {
  const data = readSiteData();
  const prevRefs = collectReferencedUploads(data);
  const current = data.contact || {};

  const backgroundSrc = req.body?.backgroundSrc
    ? sanitizeImageSrc(req.body.backgroundSrc) || current.backgroundSrc
    : current.backgroundSrc;

  const instagramUrl =
    req.body?.instagramUrl !== undefined
      ? sanitizeExternalUrl(req.body.instagramUrl, true)
      : current.instagramUrl;
  const facebookUrl =
    req.body?.facebookUrl !== undefined
      ? sanitizeExternalUrl(req.body.facebookUrl, true)
      : current.facebookUrl;

  if (instagramUrl === null || facebookUrl === null) {
    return res.status(400).json({ error: 'Social links must use valid http or https URLs.' });
  }

  const email =
    req.body?.email !== undefined ? sanitizeText(req.body.email, 160) : current.email;
  if (email && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid studio email address.' });
  }

  data.contact = {
    backgroundSrc,
    backgroundAlt:
      req.body?.backgroundAlt !== undefined
        ? sanitizeText(req.body.backgroundAlt, 300)
        : current.backgroundAlt,
    heading:
      req.body?.heading !== undefined
        ? sanitizeText(req.body.heading, 160)
        : current.heading,
    email,
    address:
      req.body?.address !== undefined
        ? sanitizeText(req.body.address, 300)
        : current.address,
    instagramUrl,
    facebookUrl,
    newsletterHeading:
      req.body?.newsletterHeading !== undefined
        ? sanitizeText(req.body.newsletterHeading, 160)
        : current.newsletterHeading,
  };

  writeSiteData(data);
  deleteOrphanedUploads(prevRefs, data);

  return res.json({ ok: true, contact: data.contact });
});

// Protected: Delete Inquiry or Newsletter Subscriber
app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const data = readSiteData();
  data.inquiries = (data.inquiries || []).filter((i) => i.id !== req.params.id);
  writeSiteData(data);
  return res.json({ ok: true, inquiries: data.inquiries });
});

app.delete('/api/admin/newsletter/:id', requireAdmin, (req, res) => {
  const data = readSiteData();
  data.newsletterSubscribers = (data.newsletterSubscribers || []).filter(
    (s) => s.id !== req.params.id
  );
  writeSiteData(data);
  return res.json({ ok: true, newsletterSubscribers: data.newsletterSubscribers });
});

// 404 for unknown /api routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Error handler (including Multer upload validation errors)
app.use((err, _req, res, _next) => {
  if (err) {
    const status = err.code === 'LIMIT_FILE_SIZE' || err.message ? 400 : 500;
    return res.status(status).json({ error: err.message || 'Server error' });
  }
  return res.status(500).json({ error: 'Unexpected server error' });
});

const isDev = process.argv.includes('--dev');
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RMA Architects server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
