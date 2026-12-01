export interface ArchitecturalSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  location: string;
  year: string;
  materials: string;
  summary: string;
}

export interface PressArticle {
  id: string;
  publication: string;
  title: string;
  url: string;
}

export interface CareerOpening {
  id: string;
  role: string;
  studio: string;
  type: string;
  experience: string;
  description: string;
}

export interface PortfolioAlbumPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  rowAspect: 'landscape' | 'portrait';
}

export interface PortfolioProject {
  slug: string;
  title: string;
  category: string;
  location: string;
  year: string;
  area: string;
  typology: string;
  materials: string;
  photographer: string;
  published: string;
  leadArchitect: string;
  structuralEngineer: string;
  contractor: string;
  heroSrc: string;
  heroAlt: string;
  overview: string;
  album: PortfolioAlbumPhoto[];
}

export interface AboutData {
  portraitSrc: string;
  portraitAlt: string;
  heading: string;
  principalHeading: string;
  principalBio: string;
  ideologyHeading: string;
  ideologyText: string;
}

export interface ContactData {
  backgroundSrc: string;
  backgroundAlt: string;
  heading: string;
  email: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  newsletterHeading: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  budget: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface PublicSiteData {
  entranceSlides: ArchitecturalSlide[];
  homeSlides: ArchitecturalSlide[];
  categories: string[];
  projects: PortfolioProject[];
  about: AboutData;
  press: PressArticle[];
  contact: ContactData;
}

export interface FullSiteData extends PublicSiteData {
  inquiries: InquiryItem[];
  newsletterSubscribers: NewsletterSubscriber[];
}

export const DEFAULT_CATEGORIES: string[] = [
  'RESIDENCE',
  'RESTAURANT',
  'COMMERCIAL',
  'WELLNESS',
];

export const PRINCIPALS_PORTRAIT_SRC = '/images/rafia-portrait.jpg';

export const CONTACT_SALON_SRC = '/images/hero-4.jpg';

export const HERO_SLIDES: ArchitecturalSlide[] = [
  {
    id: 'hero-1',
    src: '/images/hero-1.jpg',
    alt: 'RMA Architects featured architectural commission — hero view 1',
    title: 'The Lotus Jade',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    materials: 'Architectural Concrete · Warm Timber · Natural Stone',
    summary:
      'Bespoke spatial composition integrating natural daylight, tactile stonework, and serene interior proportions.',
  },
  {
    id: 'hero-2',
    src: '/images/hero-2.jpg',
    alt: 'RMA Architects featured architectural commission — hero view 2',
    title: 'Gazipur Factory',
    location: 'Gazipur, Bangladesh',
    year: '2025',
    materials: 'Exposed Brick · Structural Steel · Daylight Louvers',
    summary:
      'An industrial campus rooted in passive cooling, landscaped courtyards, and humane spatial clarity.',
  },
  {
    id: 'hero-3',
    src: '/images/hero-3.jpg',
    alt: 'RMA Architects featured architectural commission — hero view 3',
    title: 'Gala Makeover Studio',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    materials: 'Mineral Plaster · Custom Millwork · Brushed Brass',
    summary:
      'Refined interior architecture choreography pairing curved sculptural volumes with warm diffused lighting.',
  },
  {
    id: 'hero-4',
    src: '/images/hero-4.jpg',
    alt: 'RMA Architects featured architectural commission — hero view 4',
    title: 'Gala Makeover Studio II',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    materials: 'Honed Travertine · Fluted Oak · Textured Lime Wash',
    summary:
      'A calm experiential studio environment shaped by material honesty and fluid spatial circulation.',
  },
  {
    id: 'hero-6',
    src: '/images/hero-6.jpg',
    alt: 'RMA Architects featured architectural commission — hero view 6',
    title: 'Selected Works',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    materials: 'Monolithic Stone · Timber · Landscaped Courtyards',
    summary:
      'Architecture, interior design, and landscaping crafted to reflect surrounding nature and cultural context.',
  },
];

export const ARCHITECTURAL_SLIDES: ArchitecturalSlide[] = HERO_SLIDES;
export const HOME_SLIDER_IMAGES: ArchitecturalSlide[] = HERO_SLIDES;

function buildSequentialAlbum(
  folder: string,
  prefix: string,
  numbers: number[],
  projectTitle: string
): PortfolioAlbumPhoto[] {
  return numbers.map((num, idx) => ({
    id: `${prefix}-${num}`,
    src: `/images/${folder}/${prefix}-${num}.jpg`,
    alt: `${projectTitle} — architectural view ${num}`,
    caption: `${projectTitle} · Plate ${String(idx + 1).padStart(2, '0')}`,
    rowAspect: Math.floor(idx / 3) % 2 === 1 ? 'portrait' : 'landscape',
  }));
}

const ALBUM_1_NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23,
  24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
];

const ALBUM_2_NUMBERS = Array.from({ length: 27 }, (_, i) => i + 1);

const ALBUM_3_NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23,
  24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41,
];

const ALBUM_4_NUMBERS = Array.from({ length: 37 }, (_, i) => i + 1);

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'the-lotus-jade',
    title: 'THE LOTUS JADE',
    category: 'RESIDENCE',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    area: '7,800 sq ft',
    typology: 'Architecture & Interior Design',
    materials: 'Natural Stone · Warm Timber · Mineral Plaster',
    photographer: 'RMA Archive',
    published: 'Architectural Digest',
    leadArchitect: 'Rafia Mariam Ahmed',
    structuralEngineer: 'RMA Structural Consultants',
    contractor: 'Dhaka Craft Guild',
    heroSrc: '/images/album1/album1-cover.jpg',
    heroAlt: 'The Lotus Jade cover architectural photograph',
    overview:
      'Designed as an oasis of spatial calm, The Lotus Jade weaves tactile natural stone, bespoke timber joinery, and soft diffused daylight into an intimate architectural sequence deeply attuned to its tropical surroundings.',
    album: buildSequentialAlbum('album1', 'album1', ALBUM_1_NUMBERS, 'The Lotus Jade'),
  },
  {
    slug: 'gazipur-factory',
    title: 'GAZIPUR FACTORY',
    category: 'COMMERCIAL',
    location: 'Gazipur, Bangladesh',
    year: '2025',
    area: '64,000 sq ft',
    typology: 'Industrial & Landscape Architecture',
    materials: 'Exposed Brick · Structural Steel · Landscaped Courts',
    photographer: 'RMA Archive',
    published: 'Dezeen',
    leadArchitect: 'Rafia Mariam Ahmed',
    structuralEngineer: 'Bengal Structural Associates',
    contractor: 'Apex Industrial Builders',
    heroSrc: '/images/album2/album2-cover.jpg',
    heroAlt: 'Gazipur Factory cover architectural photograph',
    overview:
      'Reimagining industrial architecture in Gazipur, this facility integrates climate-responsive brick screens, shaded verdant courtyards, and generous natural ventilation to elevate everyday working spaces.',
    album: buildSequentialAlbum('album2', 'album2', ALBUM_2_NUMBERS, 'Gazipur Factory'),
  },
  {
    slug: 'gala-makeover-studio',
    title: 'GALA MAKEOVER STUDIO',
    category: 'WELLNESS',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    area: '4,200 sq ft',
    typology: 'Commercial Interior Architecture',
    materials: 'Lime Plaster · Fluted Wood · Honed Stone · Brass',
    photographer: 'RMA Archive',
    published: 'ArchDaily',
    leadArchitect: 'Rafia Mariam Ahmed',
    structuralEngineer: 'RMA Studio Team',
    contractor: 'Dhaka Craft Guild',
    heroSrc: '/images/album3/album3-cover.jpg',
    heroAlt: 'Gala Makeover Studio cover architectural photograph',
    overview:
      'Sculptural arched thresholds, custom warm-toned millwork, and calibrated architectural lighting shape Gala Makeover Studio into an immersive, serene hospitality and beauty sanctuary.',
    album: buildSequentialAlbum(
      'album3',
      'album3',
      ALBUM_3_NUMBERS,
      'Gala Makeover Studio'
    ),
  },
  {
    slug: 'gala-makeover-studio-2',
    title: 'GALA MAKEOVER STUDIO',
    category: 'WELLNESS',
    location: 'Dhaka, Bangladesh',
    year: '2026',
    area: '5,100 sq ft',
    typology: 'Commercial Interior Architecture',
    materials: 'Travertine · Textured Plaster · Custom Joinery',
    photographer: 'RMA Archive',
    published: 'Elle Decor',
    leadArchitect: 'Rafia Mariam Ahmed',
    structuralEngineer: 'RMA Studio Team',
    contractor: 'Apex Artisans Ltd.',
    heroSrc: '/images/album4/album4-cover.jpg',
    heroAlt: 'Gala Makeover Studio flagship cover architectural photograph',
    overview:
      'Expanding the Gala spatial language across private suites and luminous reception galleries, this flagship edition balances tactile mineral finishes with quiet geometric restraint.',
    album: buildSequentialAlbum(
      'album4',
      'album4',
      ALBUM_4_NUMBERS,
      'Gala Makeover Studio'
    ),
  },
];

export const PRESS_ARTICLES: PressArticle[] = [
  {
    id: 'archidiaries-terracotta-tales',
    publication: 'ARCHIDIARIES',
    title: 'Terracotta Tales – RMA Architects',
    url: 'https://archidiaries.com/projects/terracotta-tales-rma-architects/',
  },
  {
    id: 'archidiaries-practice-profile',
    publication: 'ARCHIDIARIES',
    title: 'Practice Profile: RMA Architects',
    url: 'https://archidiaries.com/practices/rma-architects/',
  },
  {
    id: 'tbs-gala-wellness',
    publication: 'THE BUSINESS STANDARD',
    title: 'Gala Wellness Centre and Spa: Rustic, Minimalistic and Contemporary',
    url: 'https://www.tbsnews.net/features/habitat/gala-wellness-centre-and-spa-rustic-minimalistic-and-contemporary',
  },
  {
    id: 'showcase-soothing-serenity',
    publication: 'SHOWCASE MAGAZINE',
    title: 'Soothing Serenity',
    url: 'https://www.showcase.com.bd/soothing-serenity/',
  },
  {
    id: 'showcase-8th-inspiring',
    publication: 'SHOWCASE MAGAZINE',
    title: '8th Inspiring Architecture Practice',
    url: 'https://www.showcase.com.bd/8th-inspiring-architecture-practice/',
  },
  {
    id: 'ceramic-bd-4th-issue',
    publication: 'CERAMIC BANGLADESH',
    title: '4th Issue Feature: RMA Architects',
    url: 'https://ceramicbangladesh.com/category/4th-issue/',
  },
  {
    id: 'daily-star-emerald',
    publication: 'THE DAILY STAR',
    title: 'Inside Look: Emerald Restaurants',
    url: 'https://www.thedailystar.net/business/news/inside-look-emerald-restaurants-1872760',
  },
  {
    id: 'tbs-furniture-evolution',
    publication: 'THE BUSINESS STANDARD',
    title: 'Embracing the Modern Evolution of Furniture Design in Bangladesh',
    url: 'https://www.tbsnews.net/features/habitat/embracing-modern-evolution-furniture-design-bangladesh-595782',
  },
  {
    id: 'tbs-boutique-online',
    publication: 'THE BUSINESS STANDARD',
    title: 'How Boutique Online Stores Are Redefining the Furniture Industry',
    url: 'https://www.tbsnews.net/features/habitat/how-boutique-online-stores-are-redefining-furniture-industry-1048241',
  },
  {
    id: 'prantography-thai-emerald',
    publication: 'PRANTOGRAPHY',
    title: 'Architecture & Interior: Thai Emerald',
    url: 'https://prantography.com/architecture-interior/thai-emerald/',
  },
];

export const DEFAULT_ABOUT_DATA: AboutData = {
  portraitSrc: PRINCIPALS_PORTRAIT_SRC,
  portraitAlt: 'Rafia Mariam Ahmed, Principal Architect of RMA Architects',
  heading: 'ABOUT THE FIRM',
  principalHeading: 'RAFIA MARIAM AHMED',
  principalBio:
    'Rafia Mariam Ahmed earned her Bachelor of Architecture (B.Arch.) from BRAC University in 2007 and founded RMA Architects in 2013. Continuing her architectural scholarship, she completed her Master of Architecture (M.Arch.) at BUET (Bangladesh University of Engineering & Technology) in 2019.',
  ideologyHeading: 'PRACTICE IDEOLOGY',
  ideologyText:
    'RMA Architects began its journey in 2012, delivering architecture, interior design, and landscaping projects both locally and internationally. Our studio is driven by a commitment to creative spatial solutions that reflect surrounding nature while remaining deeply rooted in culture, heritage, and site context.',
};

export const DEFAULT_CONTACT_DATA: ContactData = {
  backgroundSrc: CONTACT_SALON_SRC,
  backgroundAlt:
    'Sunlit architectural space designed by RMA Architects opening onto lush greenery',
  heading: 'WORK WITH US',
  email: 'rmaarchitects.bd@gmail.com',
  address: '2 DIT Avenue, Motijheel (C/A), Dhaka, Bangladesh',
  instagramUrl: 'https://www.instagram.com',
  facebookUrl: 'https://www.facebook.com/rma.architects.bd',
  newsletterHeading: 'SUBSCRIBE TO OUR NEWSLETTER',
};

export const DEFAULT_SITE_DATA: PublicSiteData = {
  entranceSlides: HERO_SLIDES,
  homeSlides: HERO_SLIDES,
  categories: DEFAULT_CATEGORIES,
  projects: PORTFOLIO_PROJECTS,
  about: DEFAULT_ABOUT_DATA,
  press: PRESS_ARTICLES,
  contact: DEFAULT_CONTACT_DATA,
};

export const CAREER_OPENINGS: CareerOpening[] = [
  {
    id: 'senior-project-architect',
    role: 'Senior Project Architect',
    studio: 'Dhaka Studio',
    type: 'Full-Time',
    experience: '6+ Years Experience',
    description:
      'Lead residential, commercial, and industrial commissions from schematic concept through construction administration and bespoke millwork detailing.',
  },
  {
    id: 'architectural-designer',
    role: 'Intermediate Architectural Designer',
    studio: 'Dhaka Studio',
    type: 'Full-Time',
    experience: '3–5 Years Experience',
    description:
      'Develop spatial studies, stone and brick material assemblies, physical models, and technical drawing sets.',
  },
  {
    id: 'interior-architecture-lead',
    role: 'Interior & Landscape Architect',
    studio: 'Dhaka Studio',
    type: 'Full-Time',
    experience: '4+ Years Experience',
    description:
      'Direct custom architectural interiors, lighting integration, bespoke furniture detailing, and contextual landscape design.',
  },
];
