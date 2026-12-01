import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AboutData,
  ArchitecturalSlide,
  ContactData,
  FullSiteData,
  PortfolioAlbumPhoto,
  PortfolioProject,
  PressArticle,
} from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

type AdminTab =
  | 'sliders'
  | 'projects'
  | 'about'
  | 'press'
  | 'contact'
  | 'inquiries';

interface AdminDashboardProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onNavigate: (route: AppRoute) => void;
  onSiteDataUpdated: () => Promise<void> | void;
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function AdminDashboard({
  adminToken,
  onSetAdminToken,
  onNavigate,
  onSiteDataUpdated,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    requiresSetup: boolean;
  }>({ loading: true, requiresSetup: false });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('sliders');
  const [dashboard, setDashboard] = useState<FullSiteData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Slider state
  const [sliderGroup, setSliderGroup] = useState<'entrance' | 'home'>('entrance');
  const [entranceSlides, setEntranceSlides] = useState<ArchitecturalSlide[]>([]);
  const [homeSlides, setHomeSlides] = useState<ArchitecturalSlide[]>([]);
  const [savingSliders, setSavingSliders] = useState(false);

  // Projects & Categories state
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [projectDraft, setProjectDraft] = useState<PortfolioProject | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectCategory, setNewProjectCategory] = useState('');
  const [newProjectLocation, setNewProjectLocation] = useState('Dhaka, Bangladesh');
  const [newProjectYear, setNewProjectYear] = useState('2026');
  const [newProjectOverview, setNewProjectOverview] = useState('');
  const [newProjectCoverSrc, setNewProjectCoverSrc] = useState('');
  const [newProjectGallery, setNewProjectGallery] = useState<PortfolioAlbumPhoto[]>([]);

  // About state
  const [aboutDraft, setAboutDraft] = useState<AboutData | null>(null);
  const [savingAbout, setSavingAbout] = useState(false);

  // Press state
  const [pressList, setPressList] = useState<PressArticle[]>([]);
  const [newPressPub, setNewPressPub] = useState('');
  const [newPressTitle, setNewPressTitle] = useState('');
  const [newPressUrl, setNewPressUrl] = useState('');
  const [editingPressId, setEditingPressId] = useState<string | null>(null);
  const [editPressDraft, setEditPressDraft] = useState<PressArticle | null>(null);

  // Contact state
  const [contactDraft, setContactDraft] = useState<ContactData | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        onSetAdminToken(null);
      }
      return res;
    },
    [adminToken, onSetAdminToken]
  );

  const uploadFiles = useCallback(
    async (files: FileList | File[]): Promise<string[]> => {
      const formData = new FormData();
      const arr = Array.from(files);
      if (arr.length === 1) {
        formData.append('file', arr[0]);
      } else {
        arr.forEach((f) => formData.append('files', f));
      }
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }
      return (data.files || []).map((f: { url: string }) => f.url);
    },
    [authFetch]
  );

  const loadDashboard = useCallback(async () => {
    if (!adminToken) return;
    setLoadingDashboard(true);
    try {
      const res = await authFetch('/api/admin/dashboard');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load dashboard.');
      }
      setDashboard(data);
      setEntranceSlides(data.entranceSlides || []);
      setHomeSlides(data.homeSlides || []);
      const cats: string[] = Array.isArray(data.categories) ? data.categories : [];
      setCategories(cats);
      setNewProjectCategory((prev) => prev || cats[0] || '');
      setAboutDraft(data.about || null);
      setPressList(data.press || []);
      setContactDraft(data.contact || null);

      const projects: PortfolioProject[] = data.projects || [];
      setSelectedSlug((prev) => {
        const match = projects.find((p) => p.slug === prev);
        const chosen = match || projects[0] || null;
        setProjectDraft(chosen ? { ...chosen, album: [...chosen.album] } : null);
        return chosen ? chosen.slug : '';
      });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoadingDashboard(false);
    }
  }, [adminToken, authFetch, notify]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          requiresSetup: Boolean(data?.requiresSetup),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, requiresSetup: false });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (adminToken) {
      loadDashboard();
    }
  }, [adminToken, loadDashboard]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authStatus.requiresSetup && passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.requiresSetup
        ? '/api/admin/setup'
        : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthStatus({ loading: false, requiresSetup: false });
      onSetAdminToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // --- SLIDERS HANDLERS ---
  const activeSlides = sliderGroup === 'entrance' ? entranceSlides : homeSlides;
  const setActiveSlides =
    sliderGroup === 'entrance' ? setEntranceSlides : setHomeSlides;

  const handleUploadSlides = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    try {
      const urls = await uploadFiles(e.target.files);
      const added: ArchitecturalSlide[] = urls.map((url, idx) => ({
        id: `${sliderGroup}-${Date.now()}-${idx}`,
        src: url,
        alt: `RMA Architects featured view`,
        title: 'Architectural Commission',
        location: 'Dhaka, Bangladesh',
        year: '2026',
        materials: '',
        summary: '',
      }));
      const next = [...activeSlides, ...added];
      setActiveSlides(next);
      const res = await authFetch('/api/admin/sliders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          sliderGroup === 'entrance'
            ? { entranceSlides: next }
            : { homeSlides: next }
        ),
      });
      if (!res.ok) throw new Error('Failed to save uploaded slide.');
      await onSiteDataUpdated();
      notify('success', `Added ${added.length} image(s) to ${sliderGroup} slider.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeSlides.length) return;
    const copy = [...activeSlides];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setActiveSlides(copy);
  };

  const removeSlide = (id: string) => {
    if (activeSlides.length <= 1) {
      notify('error', 'Each slider must contain at least one image.');
      return;
    }
    setActiveSlides(activeSlides.filter((s) => s.id !== id));
  };

  const saveSliders = async () => {
    setSavingSliders(true);
    try {
      const res = await authFetch('/api/admin/sliders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entranceSlides, homeSlides }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save sliders.');
      setEntranceSlides(data.entranceSlides);
      setHomeSlides(data.homeSlides);
      await onSiteDataUpdated();
      notify('success', 'Hero sliders saved and published.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save sliders.');
    } finally {
      setSavingSliders(false);
    }
  };

  // --- PROJECT HANDLERS ---
  const handleSelectProject = (slug: string) => {
    setCreatingProject(false);
    setConfirmDeleteSlug(null);
    setSelectedSlug(slug);
    const found = (dashboard?.projects || []).find((p) => p.slug === slug);
    setProjectDraft(found ? { ...found, album: [...found.album] } : null);
  };

  const handleReplaceProjectCover = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !projectDraft) return;
    try {
      const [url] = await uploadFiles([e.target.files[0]]);
      setProjectDraft({ ...projectDraft, heroSrc: url });
      notify('success', 'Cover uploaded. Click "Save Album" to publish.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadProjectGallery = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !projectDraft) return;
    try {
      const urls = await uploadFiles(e.target.files);
      const startNum = projectDraft.album.length;
      const newPhotos: PortfolioAlbumPhoto[] = urls.map((url, idx) => ({
        id: `${projectDraft.slug}-${Date.now()}-${idx}`,
        src: url,
        alt: `${projectDraft.title} — architectural view ${startNum + idx + 1}`,
        caption: `${projectDraft.title} · Plate ${String(startNum + idx + 1).padStart(
          2,
          '0'
        )}`,
        rowAspect: Math.floor((startNum + idx) / 3) % 2 === 1 ? 'portrait' : 'landscape',
      }));
      const updatedProject: PortfolioProject = {
        ...projectDraft,
        album: [...projectDraft.album, ...newPhotos],
      };
      setProjectDraft(updatedProject);
      const res = await authFetch(`/api/admin/projects/${projectDraft.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProject),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save gallery images.');
      setDashboard((prev) => (prev ? { ...prev, projects: data.projects } : prev));
      setProjectDraft(data.project);
      await onSiteDataUpdated();
      notify('success', `Uploaded ${urls.length} gallery photo(s) to ${projectDraft.title}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectDraft) return;
    setSavingProject(true);
    try {
      const res = await authFetch(`/api/admin/projects/${projectDraft.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectDraft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save project.');
      setDashboard((prev) => (prev ? { ...prev, projects: data.projects } : prev));
      setProjectDraft(data.project);
      await onSiteDataUpdated();
      notify('success', `${data.project.title} updated.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim() || !newProjectCoverSrc) {
      notify('error', 'Project title and cover image are required.');
      return;
    }
    setSavingProject(true);
    try {
      const res = await authFetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newProjectTitle,
          category: newProjectCategory || categories[0] || '',
          location: newProjectLocation,
          year: newProjectYear,
          overview: newProjectOverview,
          heroSrc: newProjectCoverSrc,
          album: newProjectGallery,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to create project.');
      setDashboard((prev) => (prev ? { ...prev, projects: data.projects } : prev));
      setCreatingProject(false);
      setNewProjectTitle('');
      setNewProjectCategory(categories[0] || '');
      setNewProjectOverview('');
      setNewProjectCoverSrc('');
      setNewProjectGallery([]);
      setSelectedSlug(data.project.slug);
      setProjectDraft(data.project);
      await onSiteDataUpdated();
      notify('success', `Created album "${data.project.title}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (slug: string) => {
    try {
      const res = await authFetch(`/api/admin/projects/${slug}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete project.');
      const nextProjects: PortfolioProject[] = data.projects || [];
      setDashboard((prev) => (prev ? { ...prev, projects: nextProjects } : prev));
      setConfirmDeleteSlug(null);
      const nextFirst = nextProjects[0] || null;
      setSelectedSlug(nextFirst ? nextFirst.slug : '');
      setProjectDraft(nextFirst ? { ...nextFirst } : null);
      await onSiteDataUpdated();
      notify('success', 'Project album removed.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    const formatted = newCategoryName.trim().toUpperCase();
    if (!formatted) return;
    setAddingCategory(true);
    try {
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formatted }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to add category.');
      setCategories(data.categories);
      setDashboard((prev) => (prev ? { ...prev, categories: data.categories } : prev));
      setNewCategoryName('');
      await onSiteDataUpdated();
      notify('success', `Category "${data.category}" added.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to add category.');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (name: string) => {
    try {
      const res = await authFetch(
        `/api/admin/categories/${encodeURIComponent(name)}`,
        { method: 'DELETE' }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete category.');
      setCategories(data.categories);
      setDashboard((prev) => (prev ? { ...prev, categories: data.categories } : prev));
      await onSiteDataUpdated();
      notify('success', `Category "${name}" removed.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  // --- ABOUT HANDLERS ---
  const handleUploadPortrait = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !aboutDraft) return;
    try {
      const [url] = await uploadFiles([e.target.files[0]]);
      setAboutDraft({ ...aboutDraft, portraitSrc: url });
      notify('success', 'Portrait uploaded. Click "Save About Page" to publish.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveAbout = async (e: FormEvent) => {
    e.preventDefault();
    if (!aboutDraft) return;
    setSavingAbout(true);
    try {
      const res = await authFetch('/api/admin/about', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aboutDraft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save About page.');
      setAboutDraft(data.about);
      await onSiteDataUpdated();
      notify('success', 'About page saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save About page.');
    } finally {
      setSavingAbout(false);
    }
  };

  // --- PRESS HANDLERS ---
  const handleAddPress = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/press', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publication: newPressPub,
          title: newPressTitle,
          url: newPressUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to add press item.');
      setPressList(data.press);
      setNewPressPub('');
      setNewPressTitle('');
      setNewPressUrl('');
      await onSiteDataUpdated();
      notify('success', 'Press entry added.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to add press item.');
    }
  };

  const handleUpdatePress = async () => {
    if (!editPressDraft) return;
    try {
      const res = await authFetch(`/api/admin/press/${editPressDraft.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editPressDraft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update press item.');
      setPressList(data.press);
      setEditingPressId(null);
      setEditPressDraft(null);
      await onSiteDataUpdated();
      notify('success', 'Press entry updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeletePress = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/press/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to remove press entry.');
      setPressList(data.press);
      await onSiteDataUpdated();
      notify('success', 'Press entry deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- CONTACT HANDLERS ---
  const handleUploadContactImage = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !contactDraft) return;
    try {
      const [url] = await uploadFiles([e.target.files[0]]);
      setContactDraft({ ...contactDraft, backgroundSrc: url });
      notify('success', 'Image uploaded. Click "Save Contact Page" to publish.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveContact = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactDraft) return;
    setSavingContact(true);
    try {
      const res = await authFetch('/api/admin/contact', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactDraft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save Contact details.');
      setContactDraft(data.contact);
      await onSiteDataUpdated();
      notify('success', 'Contact details updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingContact(false);
    }
  };

  // --- INQUIRIES & NEWSLETTER ---
  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setDashboard((prev) => (prev ? { ...prev, inquiries: data.inquiries } : prev));
      notify('success', 'Inquiry deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/newsletter/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setDashboard((prev) =>
        prev ? { ...prev, newsletterSubscribers: data.newsletterSubscribers } : prev
      );
      notify('success', 'Subscriber removed.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExportNewsletterCsv = () => {
    const subs = dashboard?.newsletterSubscribers || [];
    const header = ['Email', 'Subscribed Date'];
    const rows = subs.map((s) => [
      escapeCsvCell(s.email),
      escapeCsvCell(new Date(s.subscribedAt).toISOString()),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rma-newsletter-subscribers.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // --- AUTH GATE ---
  if (!adminToken) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] text-[#1c1c1c] flex flex-col justify-between px-6 py-10">
        <div className="flex items-center justify-between max-w-4xl w-full mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-display text-xs uppercase tracking-[0.34em] text-[#1c1c1c] hover:opacity-65 cursor-pointer"
          >
            RMA ARCHITECTS
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/home')}
            className="text-[11px] uppercase tracking-[0.18em] text-[#4a4a4a] hover:text-[#1c1c1c] cursor-pointer"
          >
            View Studio Site
          </button>
        </div>

        <div className="w-full max-w-md mx-auto bg-white border border-black/10 p-8 sm:p-10 shadow-sm">
          <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#66635c]">
            Studio Content Management
          </p>
          <h1 className="mt-2 font-editorial text-3xl uppercase tracking-[0.12em] text-[#1c1c1c]">
            {authStatus.requiresSetup ? 'Initialize Passcode' : 'Admin Access'}
          </h1>
          <div className="my-5 h-px bg-[#1c1c1c]/20" />

          {authStatus.loading ? (
            <p className="text-xs uppercase tracking-[0.16em] text-[#66635c]">
              Checking studio credentials...
            </p>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {authStatus.requiresSetup && (
                <p className="text-xs leading-relaxed text-[#4a4a4a]">
                  Create a studio passcode to protect your CMS, or configure{' '}
                  <code className="bg-[#F5F3EE] px-1 py-0.5 text-[11px]">
                    ADMIN_PASSCODE
                  </code>{' '}
                  in your server environment variables.
                </p>
              )}

              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                  {authStatus.requiresSetup ? 'New Studio Passcode' : 'Studio Passcode'}
                </span>
                <input
                  required
                  type="password"
                  minLength={authStatus.requiresSetup ? 6 : 1}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                />
              </label>

              {authStatus.requiresSetup && (
                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                    Confirm Passcode
                  </span>
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                  />
                </label>
              )}

              {authError && <p className="text-xs text-[#8a2c2c]">{authError}</p>}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full border border-[#1c1c1c] bg-[#1c1c1c] py-3 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : authStatus.requiresSetup
                  ? 'Set Passcode & Enter'
                  : 'Enter Dashboard'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-[#66635c]">
          © 2026 RMA Architects · Protected Studio Portal
        </p>
      </main>
    );
  }

  const inquiriesCount = dashboard?.inquiries?.length || 0;
  const subscribersCount = dashboard?.newsletterSubscribers?.length || 0;

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#1c1c1c] flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-black/10 px-6 sm:px-10 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <span className="font-display text-xs font-semibold uppercase tracking-[0.32em] text-[#141414] whitespace-nowrap">
            RMA ARCHITECTS
          </span>
          <span className="hidden sm:inline-block text-black/25">|</span>
          <span className="hidden sm:inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#5c5a55] whitespace-nowrap">
            Studio Archive Dashboard
          </span>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/home')}
            className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#2b2b2b] hover:text-black cursor-pointer"
          >
            <span>View Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => onSetAdminToken(null)}
            className="inline-flex items-center gap-1.5 border border-[#1c1c1c]/25 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] text-[#1c1c1c] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Editorial Tab Navigation */}
      <div className="bg-white border-b border-black/8 px-6 sm:px-10">
        <nav
          aria-label="Admin sections"
          className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'sliders', label: 'Hero Sliders' },
              { id: 'projects', label: 'Projects / Albums' },
              { id: 'about', label: 'About Page' },
              { id: 'press', label: 'Selected Press' },
              { id: 'contact', label: 'Work With Us' },
              {
                id: 'inquiries',
                label: `Inquiries & Newsletter (${inquiriesCount + subscribersCount})`,
              },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3.5 text-[11px] uppercase tracking-[0.18em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1c1c1c] text-[#1c1c1c] font-semibold'
                    : 'border-transparent text-[#5c5a55] hover:text-[#1c1c1c]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Status Toast */}
      {statusMessage && (
        <div
          role="status"
          className={`mx-auto mt-4 max-w-7xl w-[calc(100%-3rem)] px-5 py-3 text-xs tracking-wide border ${
            statusMessage.type === 'success'
              ? 'bg-white border-[#1c1c1c]/25 text-[#1c1c1c]'
              : 'bg-[#fff5f5] border-[#8a2c2c]/30 text-[#8a2c2c]'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 py-8 sm:py-10">
        {loadingDashboard && !dashboard ? (
          <p className="text-xs uppercase tracking-[0.18em] text-[#5c5a55]">
            Loading studio archive...
          </p>
        ) : (
          <>
            {/* TAB 1: HERO SLIDERS */}
            {activeTab === 'sliders' && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/15 pb-5">
                  <div>
                    <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                      Hero Sliders
                    </h1>
                    <p className="mt-1 text-xs text-[#4a4a4a]">
                      Upload, reorder, or remove imagery for the Entrance Landing (`/`)
                      and Main Home (`/home`) sliders.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 border border-[#1c1c1c] bg-white px-4 py-2 text-[11px] uppercase tracking-[0.18em] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer">
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Upload Slide(s)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleUploadSlides}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={saveSliders}
                      disabled={savingSliders}
                      className="border border-[#1c1c1c] bg-[#1c1c1c] px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {savingSliders ? 'Saving...' : 'Save Slider Order'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSliderGroup('entrance')}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] border cursor-pointer ${
                      sliderGroup === 'entrance'
                        ? 'bg-[#1c1c1c] text-white border-[#1c1c1c]'
                        : 'bg-white text-[#2b2b2b] border-black/15'
                    }`}
                  >
                    Entrance Slider ({entranceSlides.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSliderGroup('home')}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] border cursor-pointer ${
                      sliderGroup === 'home'
                        ? 'bg-[#1c1c1c] text-white border-[#1c1c1c]'
                        : 'bg-white text-[#2b2b2b] border-black/15'
                    }`}
                  >
                    Home Slider ({homeSlides.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {activeSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="bg-white border border-black/10 overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[16/10] bg-[#1a1a18]">
                        <img
                          src={slide.src}
                          alt={slide.alt}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 bg-black/70 text-white px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
                          Slide {idx + 1}
                        </span>
                      </div>

                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => {
                              const next = [...activeSlides];
                              next[idx] = { ...slide, title: e.target.value };
                              setActiveSlides(next);
                            }}
                            placeholder="Slide Title"
                            className="w-full border-b border-black/15 py-1 text-xs font-medium text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={slide.alt}
                            onChange={(e) => {
                              const next = [...activeSlides];
                              next[idx] = { ...slide, alt: e.target.value };
                              setActiveSlides(next);
                            }}
                            placeholder="Accessible image description"
                            className="w-full border-b border-black/10 py-1 text-[11px] text-[#555555] focus:border-[#1c1c1c] focus:outline-none"
                          />
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-black/8">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move slide up"
                              className="p-1.5 text-[#333] hover:bg-[#F5F3EE] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, 1)}
                              disabled={idx === activeSlides.length - 1}
                              aria-label="Move slide down"
                              className="p-1.5 text-[#333] hover:bg-[#F5F3EE] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeSlide(slide.id)}
                            aria-label="Delete slide"
                            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#8a2c2c] hover:opacity-75 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB 2: PROJECTS / ALBUMS */}
            {activeTab === 'projects' && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/15 pb-5">
                  <div>
                    <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                      Projects &amp; Albums
                    </h1>
                    <p className="mt-1 text-xs text-[#4a4a4a]">
                      Create architectural albums, edit credits &amp; descriptions, and
                      manage multi-photo galleries.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCreatingProject((prev) => !prev)}
                    className="inline-flex items-center gap-2 border border-[#1c1c1c] bg-[#1c1c1c] px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#1c1c1c] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{creatingProject ? 'Cancel New Album' : 'New Album'}</span>
                  </button>
                </div>

                {/* Manage Categories Bar */}
                <div className="bg-white border border-black/10 p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1c1c1c]">
                        Manage Categories
                      </h2>
                      <p className="mt-0.5 text-[11px] text-[#5c5a55]">
                        Add uppercase filter tabs or remove categories not assigned to any album.
                      </p>
                    </div>

                    <form
                      onSubmit={handleAddCategory}
                      className="flex items-center gap-2.5 w-full md:w-auto"
                    >
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) =>
                          setNewCategoryName(e.target.value.toUpperCase())
                        }
                        placeholder="NEW CATEGORY (E.G. CULTURAL)"
                        className="flex-1 md:w-64 border-b border-black/25 bg-transparent py-1.5 text-xs uppercase tracking-[0.14em] text-[#1c1c1c] placeholder:text-[#8a867e] focus:border-[#1c1c1c] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={addingCategory || !newCategoryName.trim()}
                        className="border border-[#1c1c1c] bg-[#1c1c1c] px-4 py-1.5 text-[10.5px] uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {addingCategory ? 'Adding...' : 'Add Category'}
                      </button>
                    </form>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {categories.map((cat) => {
                      const usageCount = (dashboard?.projects || []).filter(
                        (p) => String(p.category || '').toUpperCase() === cat
                      ).length;
                      return (
                        <div
                          key={cat}
                          className="inline-flex items-center gap-2 border border-black/15 bg-[#F5F3EE] px-3 py-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#1c1c1c]"
                        >
                          <span>{cat}</span>
                          <span className="text-[#66635c]">({usageCount})</span>
                          {usageCount === 0 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              aria-label={`Delete unused category ${cat}`}
                              title="Delete unused category"
                              className="ml-0.5 text-[#8a2c2c] hover:opacity-70 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {creatingProject ? (
                  <form
                    onSubmit={handleCreateProject}
                    className="bg-white border border-black/10 p-6 sm:p-8 space-y-5 max-w-3xl"
                  >
                    <h2 className="font-editorial text-2xl uppercase tracking-[0.12em]">
                      Create New Project Album
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Project Title
                        </span>
                        <input
                          required
                          type="text"
                          value={newProjectTitle}
                          onChange={(e) => setNewProjectTitle(e.target.value)}
                          placeholder="e.g., TERRACOTTA RESIDENCE"
                          className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Year
                        </span>
                        <input
                          type="text"
                          value={newProjectYear}
                          onChange={(e) => setNewProjectYear(e.target.value)}
                          className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1">
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Category
                        </span>
                        <select
                          value={newProjectCategory}
                          onChange={(e) => setNewProjectCategory(e.target.value)}
                          className="w-full border-b border-black/25 bg-transparent py-1.5 text-sm uppercase tracking-[0.1em] focus:border-black focus:outline-none"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Location
                        </span>
                        <input
                          type="text"
                          value={newProjectLocation}
                          onChange={(e) => setNewProjectLocation(e.target.value)}
                          className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#555]">
                        Architectural Overview
                      </span>
                      <textarea
                        rows={3}
                        value={newProjectOverview}
                        onChange={(e) => setNewProjectOverview(e.target.value)}
                        placeholder="Concise editorial project narrative..."
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                      <div className="space-y-2">
                        <span className="block text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Cover Photograph (Required)
                        </span>
                        <label className="inline-flex items-center gap-2 border border-black/30 px-4 py-2 text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F5F3EE]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {newProjectCoverSrc ? 'Change Cover' : 'Upload Cover'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              if (!e.target.files?.length) return;
                              try {
                                const [url] = await uploadFiles([e.target.files[0]]);
                                setNewProjectCoverSrc(url);
                              } catch (err) {
                                notify(
                                  'error',
                                  err instanceof Error ? err.message : 'Upload failed.'
                                );
                              }
                            }}
                            className="sr-only"
                          />
                        </label>
                        {newProjectCoverSrc && (
                          <img
                            src={newProjectCoverSrc}
                            alt="Cover preview"
                            className="h-28 w-44 object-cover border border-black/10"
                          />
                        )}
                      </div>

                      <div className="space-y-2">
                        <span className="block text-[11px] uppercase tracking-[0.16em] text-[#555]">
                          Initial Gallery Photos ({newProjectGallery.length})
                        </span>
                        <label className="inline-flex items-center gap-2 border border-black/30 px-4 py-2 text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F5F3EE]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Multiple Photos</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={async (e) => {
                              if (!e.target.files?.length) return;
                              try {
                                const urls = await uploadFiles(e.target.files);
                                const added: PortfolioAlbumPhoto[] = urls.map(
                                  (url, idx) => ({
                                    id: `new-${Date.now()}-${idx}`,
                                    src: url,
                                    alt: `${newProjectTitle || 'Project'} view`,
                                    caption: `Plate ${String(
                                      newProjectGallery.length + idx + 1
                                    ).padStart(2, '0')}`,
                                    rowAspect: 'landscape',
                                  })
                                );
                                setNewProjectGallery((prev) => [...prev, ...added]);
                              } catch (err) {
                                notify(
                                  'error',
                                  err instanceof Error ? err.message : 'Upload failed.'
                                );
                              }
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-end gap-3">
                      <button
                        type="submit"
                        disabled={savingProject}
                        className="border border-[#1c1c1c] bg-[#1c1c1c] px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-white hover:bg-transparent hover:text-[#1c1c1c] transition-colors cursor-pointer"
                      >
                        {savingProject ? 'Creating...' : 'Create Project Album'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Album Selector */}
                    <div className="lg:col-span-4 space-y-2.5">
                      {(dashboard?.projects || []).map((proj) => {
                        const isSelected = proj.slug === selectedSlug;
                        return (
                          <button
                            key={proj.slug}
                            type="button"
                            onClick={() => handleSelectProject(proj.slug)}
                            className={`w-full text-left flex items-center gap-3.5 p-3 border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-white border-[#1c1c1c]'
                                : 'bg-white/60 border-black/10 hover:bg-white'
                            }`}
                          >
                            <img
                              src={proj.heroSrc}
                              alt={proj.title}
                              className="h-14 w-14 shrink-0 object-cover bg-[#1e1e1c]"
                            />
                            <div className="min-w-0">
                              <p className="font-editorial text-sm uppercase tracking-[0.1em] truncate">
                                {proj.title}
                              </p>
                              <p className="text-[11px] text-[#5c5a55]">
                                {proj.category || 'UNCATEGORIZED'} · {proj.album.length} photos
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Selected Album Editor */}
                    {projectDraft && (
                      <div className="lg:col-span-8 bg-white border border-black/10 p-6 sm:p-8 space-y-8">
                        <form onSubmit={handleSaveProject} className="space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.2em] text-[#66635c]">
                                Editing Album: /projects/{projectDraft.slug}
                              </p>
                              <h2 className="font-editorial text-2xl uppercase tracking-[0.12em]">
                                {projectDraft.title}
                              </h2>
                            </div>

                            <div className="flex items-center gap-2">
                              {confirmDeleteSlug === projectDraft.slug ? (
                                <div className="flex items-center gap-2 bg-[#fff5f5] border border-[#8a2c2c]/30 px-3 py-1.5">
                                  <span className="text-[11px] text-[#8a2c2c]">
                                    Delete album?
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProject(projectDraft.slug)}
                                    className="text-[11px] font-semibold uppercase text-[#8a2c2c] underline cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteSlug(null)}
                                    className="text-[11px] text-[#444] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSlug(projectDraft.slug)}
                                  className="border border-[#8a2c2c]/30 px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#8a2c2c] hover:bg-[#fff5f5] cursor-pointer"
                                >
                                  Delete Album
                                </button>
                              )}

                              <button
                                type="submit"
                                disabled={savingProject}
                                className="border border-[#1c1c1c] bg-[#1c1c1c] px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-50 transition-colors cursor-pointer"
                              >
                                {savingProject ? 'Saving...' : 'Save Album'}
                              </button>
                            </div>
                          </div>

                          {/* Cover + Basic Fields */}
                          <div className="flex flex-col sm:flex-row gap-5">
                            <div className="w-full sm:w-44 shrink-0 space-y-2">
                              <img
                                src={projectDraft.heroSrc}
                                alt={projectDraft.title}
                                className="w-full aspect-[3/4] object-cover bg-[#1e1e1c]"
                              />
                              <label className="block text-center border border-black/25 py-1.5 text-[10.5px] uppercase tracking-[0.16em] hover:bg-[#F5F3EE] cursor-pointer">
                                Replace Cover
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleReplaceProjectCover}
                                  className="sr-only"
                                />
                              </label>
                            </div>

                            <div className="flex-1 space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <label className="block space-y-1">
                                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                                    Title
                                  </span>
                                  <input
                                    required
                                    type="text"
                                    value={projectDraft.title}
                                    onChange={(e) =>
                                      setProjectDraft({
                                        ...projectDraft,
                                        title: e.target.value,
                                      })
                                    }
                                    className="w-full border-b border-black/25 py-1 text-sm focus:border-black focus:outline-none"
                                  />
                                </label>
                                <label className="block space-y-1">
                                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                                    Category
                                  </span>
                                  <select
                                    value={projectDraft.category || ''}
                                    onChange={(e) =>
                                      setProjectDraft({
                                        ...projectDraft,
                                        category: e.target.value,
                                      })
                                    }
                                    className="w-full border-b border-black/25 bg-transparent py-1 text-sm uppercase tracking-[0.08em] focus:border-black focus:outline-none"
                                  >
                                    {projectDraft.category &&
                                      !categories.includes(projectDraft.category) && (
                                        <option value={projectDraft.category}>
                                          {projectDraft.category}
                                        </option>
                                      )}
                                    {categories.map((cat) => (
                                      <option key={cat} value={cat}>
                                        {cat}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                                <label className="block space-y-1">
                                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                                    Location
                                  </span>
                                  <input
                                    type="text"
                                    value={projectDraft.location}
                                    onChange={(e) =>
                                      setProjectDraft({
                                        ...projectDraft,
                                        location: e.target.value,
                                      })
                                    }
                                    className="w-full border-b border-black/25 py-1 text-sm focus:border-black focus:outline-none"
                                  />
                                </label>
                              </div>

                              <label className="block space-y-1">
                                <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                                  Project Description
                                </span>
                                <textarea
                                  rows={4}
                                  value={projectDraft.overview}
                                  onChange={(e) =>
                                    setProjectDraft({
                                      ...projectDraft,
                                      overview: e.target.value,
                                    })
                                  }
                                  className="w-full border-b border-black/25 py-1 text-sm leading-relaxed focus:border-black focus:outline-none"
                                />
                              </label>
                            </div>
                          </div>

                          {/* Credits Metadata */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                            {(
                              [
                                ['photographer', 'Photographer'],
                                ['published', 'Published'],
                                ['leadArchitect', 'Lead Architect'],
                                ['structuralEngineer', 'Structural Engineer'],
                                ['contractor', 'Contractor'],
                                ['year', 'Year'],
                              ] as [keyof PortfolioProject, string][]
                            ).map(([field, label]) => (
                              <label key={field} className="block space-y-1">
                                <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                                  {label}
                                </span>
                                <input
                                  type="text"
                                  value={String(projectDraft[field] || '')}
                                  onChange={(e) =>
                                    setProjectDraft({
                                      ...projectDraft,
                                      [field]: e.target.value,
                                    })
                                  }
                                  className="w-full border-b border-black/20 py-1 text-xs focus:border-black focus:outline-none"
                                />
                              </label>
                            ))}
                          </div>
                        </form>

                        {/* Gallery Management */}
                        <div className="border-t border-black/10 pt-6 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-editorial text-xl uppercase tracking-[0.12em]">
                                Album Gallery ({projectDraft.album.length} Photos)
                              </h3>
                              <p className="text-[11px] text-[#5c5a55]">
                                Upload multiple photos at once or remove individual shots.
                              </p>
                            </div>

                            <label className="inline-flex items-center gap-2 border border-[#1c1c1c] px-4 py-2 text-[11px] uppercase tracking-[0.16em] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer">
                              <Upload className="h-3.5 w-3.5" />
                              <span>Upload Gallery Photos</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleUploadProjectGallery}
                                className="sr-only"
                              />
                            </label>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                            {projectDraft.album.map((photo, idx) => (
                              <div
                                key={photo.id}
                                className="group relative aspect-[4/3] bg-[#1e1e1c] overflow-hidden border border-black/10"
                              >
                                <img
                                  src={photo.src}
                                  alt={photo.alt}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-black/65 text-white px-2 py-1 flex items-center justify-between text-[10px]">
                                  <span>#{idx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextAlbum = projectDraft.album.filter(
                                        (p) => p.id !== photo.id
                                      );
                                      setProjectDraft({
                                        ...projectDraft,
                                        album: nextAlbum,
                                      });
                                    }}
                                    aria-label={`Delete photo ${idx + 1}`}
                                    className="text-white/85 hover:text-red-300 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* TAB 3: ABOUT PAGE */}
            {activeTab === 'about' && aboutDraft && (
              <section className="space-y-6 max-w-5xl">
                <div className="border-b border-black/15 pb-5">
                  <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                    About Page
                  </h1>
                  <p className="mt-1 text-xs text-[#4a4a4a]">
                    Update Rafia Mariam Ahmed&apos;s portrait and editorial studio
                    statements.
                  </p>
                </div>

                <form
                  onSubmit={handleSaveAbout}
                  className="bg-white border border-black/10 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8"
                >
                  <div className="md:col-span-4 space-y-3">
                    <div className="aspect-[3/4] bg-[#1a1a1a] overflow-hidden">
                      <img
                        src={aboutDraft.portraitSrc}
                        alt={aboutDraft.portraitAlt}
                        className="h-full w-full object-cover object-top grayscale"
                      />
                    </div>
                    <label className="flex items-center justify-center gap-2 border border-[#1c1c1c] py-2 text-[11px] uppercase tracking-[0.16em] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload New Portrait</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadPortrait}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-8 space-y-5">
                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Main Heading
                      </span>
                      <input
                        required
                        type="text"
                        value={aboutDraft.heading}
                        onChange={(e) =>
                          setAboutDraft({ ...aboutDraft, heading: e.target.value })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Principal Subheading
                      </span>
                      <input
                        required
                        type="text"
                        value={aboutDraft.principalHeading}
                        onChange={(e) =>
                          setAboutDraft({
                            ...aboutDraft,
                            principalHeading: e.target.value,
                          })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Principal Biography
                      </span>
                      <textarea
                        required
                        rows={4}
                        value={aboutDraft.principalBio}
                        onChange={(e) =>
                          setAboutDraft({
                            ...aboutDraft,
                            principalBio: e.target.value,
                          })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm leading-relaxed focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Ideology Subheading
                      </span>
                      <input
                        required
                        type="text"
                        value={aboutDraft.ideologyHeading}
                        onChange={(e) =>
                          setAboutDraft({
                            ...aboutDraft,
                            ideologyHeading: e.target.value,
                          })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Practice Ideology Text
                      </span>
                      <textarea
                        required
                        rows={4}
                        value={aboutDraft.ideologyText}
                        onChange={(e) =>
                          setAboutDraft({
                            ...aboutDraft,
                            ideologyText: e.target.value,
                          })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm leading-relaxed focus:border-black focus:outline-none"
                      />
                    </label>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingAbout}
                        className="border border-[#1c1c1c] bg-[#1c1c1c] px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {savingAbout ? 'Saving...' : 'Save About Page'}
                      </button>
                    </div>
                  </div>
                </form>
              </section>
            )}

            {/* TAB 4: SELECTED PRESS */}
            {activeTab === 'press' && (
              <section className="space-y-6 max-w-5xl">
                <div className="border-b border-black/15 pb-5">
                  <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                    Selected Press ({pressList.length})
                  </h1>
                  <p className="mt-1 text-xs text-[#4a4a4a]">
                    Add, edit, or remove external editorial features and publications.
                  </p>
                </div>

                {/* Add New Press Entry */}
                <form
                  onSubmit={handleAddPress}
                  className="bg-white border border-black/10 p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                >
                  <label className="md:col-span-3 block space-y-1">
                    <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                      Publication Name
                    </span>
                    <input
                      required
                      type="text"
                      value={newPressPub}
                      onChange={(e) => setNewPressPub(e.target.value)}
                      placeholder="ARCHIDIARIES"
                      className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                    />
                  </label>
                  <label className="md:col-span-4 block space-y-1">
                    <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                      Article Headline
                    </span>
                    <input
                      required
                      type="text"
                      value={newPressTitle}
                      onChange={(e) => setNewPressTitle(e.target.value)}
                      placeholder="Article headline"
                      className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                    />
                  </label>
                  <label className="md:col-span-3 block space-y-1">
                    <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                      External URL
                    </span>
                    <input
                      required
                      type="url"
                      value={newPressUrl}
                      onChange={(e) => setNewPressUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                    />
                  </label>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="w-full border border-[#1c1c1c] bg-[#1c1c1c] py-2 text-[11px] uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#1c1c1c] transition-colors cursor-pointer"
                    >
                      Add Press
                    </button>
                  </div>
                </form>

                {/* Existing Press List */}
                <div className="bg-white border border-black/10 divide-y divide-black/10">
                  {pressList.map((item) => {
                    const isEditing = editingPressId === item.id && editPressDraft;
                    return (
                      <div key={item.id} className="p-5">
                        {isEditing ? (
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                            <input
                              type="text"
                              value={editPressDraft.publication}
                              onChange={(e) =>
                                setEditPressDraft({
                                  ...editPressDraft,
                                  publication: e.target.value,
                                })
                              }
                              className="md:col-span-3 border-b border-black/30 py-1 text-sm focus:outline-none"
                            />
                            <input
                              type="text"
                              value={editPressDraft.title}
                              onChange={(e) =>
                                setEditPressDraft({
                                  ...editPressDraft,
                                  title: e.target.value,
                                })
                              }
                              className="md:col-span-4 border-b border-black/30 py-1 text-sm focus:outline-none"
                            />
                            <input
                              type="url"
                              value={editPressDraft.url}
                              onChange={(e) =>
                                setEditPressDraft({
                                  ...editPressDraft,
                                  url: e.target.value,
                                })
                              }
                              className="md:col-span-3 border-b border-black/30 py-1 text-sm focus:outline-none"
                            />
                            <div className="md:col-span-2 flex items-center gap-2 justify-end">
                              <button
                                type="button"
                                onClick={handleUpdatePress}
                                className="border border-[#1c1c1c] bg-[#1c1c1c] px-3 py-1 text-[10.5px] uppercase tracking-[0.16em] text-white cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPressId(null);
                                  setEditPressDraft(null);
                                }}
                                className="text-[11px] text-[#555] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <p className="font-editorial text-lg uppercase tracking-[0.08em]">
                                {item.publication}
                              </p>
                              <p className="text-sm text-[#2b2b2b]">{item.title}</p>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#5c5a55] hover:underline break-all"
                              >
                                {item.url}
                              </a>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPressId(item.id);
                                  setEditPressDraft({ ...item });
                                }}
                                className="text-[11px] uppercase tracking-[0.16em] text-[#1c1c1c] hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePress(item.id)}
                                className="text-[11px] uppercase tracking-[0.16em] text-[#8a2c2c] hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* TAB 5: WORK WITH US / CONTACT */}
            {activeTab === 'contact' && contactDraft && (
              <section className="space-y-6 max-w-5xl">
                <div className="border-b border-black/15 pb-5">
                  <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                    Work With Us / Contact
                  </h1>
                  <p className="mt-1 text-xs text-[#4a4a4a]">
                    Edit studio contact coordinates, social links, and featured interior
                    photograph.
                  </p>
                </div>

                <form
                  onSubmit={handleSaveContact}
                  className="bg-white border border-black/10 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8"
                >
                  <div className="md:col-span-5 space-y-3">
                    <div className="aspect-[4/3] bg-[#222220] overflow-hidden">
                      <img
                        src={contactDraft.backgroundSrc}
                        alt={contactDraft.backgroundAlt}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <label className="flex items-center justify-center gap-2 border border-[#1c1c1c] py-2 text-[11px] uppercase tracking-[0.16em] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Background Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadContactImage}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Page Heading
                      </span>
                      <input
                        required
                        type="text"
                        value={contactDraft.heading}
                        onChange={(e) =>
                          setContactDraft({ ...contactDraft, heading: e.target.value })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Studio Email
                      </span>
                      <input
                        required
                        type="email"
                        value={contactDraft.email}
                        onChange={(e) =>
                          setContactDraft({ ...contactDraft, email: e.target.value })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Studio Address
                      </span>
                      <input
                        required
                        type="text"
                        value={contactDraft.address}
                        onChange={(e) =>
                          setContactDraft({ ...contactDraft, address: e.target.value })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1">
                        <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                          Instagram URL
                        </span>
                        <input
                          type="url"
                          value={contactDraft.instagramUrl}
                          onChange={(e) =>
                            setContactDraft({
                              ...contactDraft,
                              instagramUrl: e.target.value,
                            })
                          }
                          className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                          Facebook URL
                        </span>
                        <input
                          type="url"
                          value={contactDraft.facebookUrl}
                          onChange={(e) =>
                            setContactDraft({
                              ...contactDraft,
                              facebookUrl: e.target.value,
                            })
                          }
                          className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#555]">
                        Newsletter Section Heading
                      </span>
                      <input
                        type="text"
                        value={contactDraft.newsletterHeading}
                        onChange={(e) =>
                          setContactDraft({
                            ...contactDraft,
                            newsletterHeading: e.target.value,
                          })
                        }
                        className="w-full border-b border-black/25 py-1.5 text-sm focus:border-black focus:outline-none"
                      />
                    </label>

                    <div className="pt-3 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingContact}
                        className="border border-[#1c1c1c] bg-[#1c1c1c] px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-white hover:bg-transparent hover:text-[#1c1c1c] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {savingContact ? 'Saving...' : 'Save Contact Page'}
                      </button>
                    </div>
                  </div>
                </form>
              </section>
            )}

            {/* TAB 6: INQUIRIES & NEWSLETTER */}
            {activeTab === 'inquiries' && (
              <section className="space-y-10">
                {/* Client Design Inquiries */}
                <div className="space-y-4">
                  <div className="border-b border-black/15 pb-4">
                    <h1 className="font-editorial text-3xl uppercase tracking-[0.12em]">
                      Client Design Inquiries ({inquiriesCount})
                    </h1>
                    <p className="mt-1 text-xs text-[#4a4a4a]">
                      Commission inquiries submitted via the Work With Us modal.
                    </p>
                  </div>

                  {inquiriesCount === 0 ? (
                    <div className="bg-white border border-black/10 p-8 text-center text-xs uppercase tracking-[0.16em] text-[#66635c]">
                      No client design inquiries received yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(dashboard?.inquiries || []).map((inq) => (
                        <div
                          key={inq.id}
                          className="bg-white border border-black/10 p-5 sm:p-6 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h2 className="font-editorial text-xl text-[#1c1c1c]">
                                {inq.name}
                              </h2>
                              <p className="text-xs text-[#555]">
                                {inq.email}
                                {inq.phone ? ` · ${inq.phone}` : ''} ·{' '}
                                {new Date(inq.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#8a2c2c] hover:underline cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#2b2b2b] bg-[#F5F3EE] px-4 py-2.5">
                            <span>
                              <strong>Type:</strong> {inq.projectType}
                            </span>
                            <span>
                              <strong>Location:</strong> {inq.location}
                            </span>
                            {inq.budget && (
                              <span>
                                <strong>Budget:</strong> {inq.budget}
                              </span>
                            )}
                          </div>

                          <p className="text-sm leading-relaxed text-[#2b2b2b] whitespace-pre-line">
                            {inq.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Newsletter Subscribers */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-4">
                    <div>
                      <h2 className="font-editorial text-2xl uppercase tracking-[0.12em]">
                        Newsletter Subscribers ({subscribersCount})
                      </h2>
                      <p className="mt-1 text-xs text-[#4a4a4a]">
                        Subscribers collected from the Work With Us footer form.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportNewsletterCsv}
                      disabled={subscribersCount === 0}
                      className="inline-flex items-center gap-2 border border-[#1c1c1c] bg-white px-4 py-2 text-[11px] uppercase tracking-[0.16em] hover:bg-[#1c1c1c] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>

                  {subscribersCount === 0 ? (
                    <div className="bg-white border border-black/10 p-8 text-center text-xs uppercase tracking-[0.16em] text-[#66635c]">
                      No newsletter subscribers yet.
                    </div>
                  ) : (
                    <div className="bg-white border border-black/10 divide-y divide-black/10">
                      {(dashboard?.newsletterSubscribers || []).map((sub) => (
                        <div
                          key={sub.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-sm text-[#1c1c1c]">{sub.email}</p>
                            <p className="text-[11px] text-[#66635c]">
                              Subscribed {new Date(sub.subscribedAt).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubscriber(sub.id)}
                            aria-label={`Remove ${sub.email}`}
                            className="text-[11px] uppercase tracking-[0.14em] text-[#8a2c2c] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
