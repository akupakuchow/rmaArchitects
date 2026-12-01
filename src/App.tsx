/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AppRoute, EntranceLanding } from './components/EntranceLanding';
import { HomeSlider } from './components/HomeSlider';
import { ProjectAlbumPage } from './components/ProjectAlbumPage';
import { ProjectsPage } from './components/ProjectsPage';
import { SelectedPressPage } from './components/SelectedPressPage';
import { SiteLayout } from './components/SiteLayout';
import { SubPages } from './components/SubPages';
import { WorkWithUsPage } from './components/WorkWithUsPage';
import {
  DEFAULT_SITE_DATA,
  PortfolioProject,
  PublicSiteData,
} from './data/architectureData';

const STATIC_ROUTES: readonly AppRoute[] = [
  '/',
  '/home',
  '/about',
  '/projects',
  '/press',
  '/contact',
  '/careers',
  '/terms',
  '/admin',
];

function normalizeRoute(
  pathname: string,
  projects: PortfolioProject[]
): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/firm') {
    return '/home';
  }
  if (cleaned === '/portfolio') {
    return '/projects';
  }
  if (cleaned === '/work-with-us') {
    return '/contact';
  }
  if (cleaned.startsWith('/projects/')) {
    const slug = cleaned.slice('/projects/'.length);
    const exists = projects.some((p) => p.slug === slug);
    return exists ? (`/projects/${slug}` as AppRoute) : '/projects';
  }
  return STATIC_ROUTES.includes(cleaned as AppRoute)
    ? (cleaned as AppRoute)
    : '/';
}

export default function App() {
  const [siteData, setSiteData] = useState<PublicSiteData>(DEFAULT_SITE_DATA);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname, DEFAULT_SITE_DATA.projects)
  );

  const refreshSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<PublicSiteData>;
      setSiteData((prev) => {
        const next: PublicSiteData = {
          entranceSlides: Array.isArray(data.entranceSlides)
            ? data.entranceSlides
            : prev.entranceSlides,
          homeSlides: Array.isArray(data.homeSlides)
            ? data.homeSlides
            : prev.homeSlides,
          categories: Array.isArray(data.categories)
            ? data.categories
            : prev.categories,
          projects: Array.isArray(data.projects) ? data.projects : prev.projects,
          about: data.about ? data.about : prev.about,
          press: Array.isArray(data.press) ? data.press : prev.press,
          contact: data.contact ? data.contact : prev.contact,
        };
        setRoute(normalizeRoute(window.location.pathname, next.projects));
        return next;
      });
    } catch {
      // Keep default/cached data if offline
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname, siteData.projects));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [siteData.projects]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      const normalized = normalizeRoute(nextRoute, siteData.projects);
      if (window.location.pathname !== normalized) {
        window.history.pushState({}, '', normalized);
      }
      setRoute(normalized);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [siteData.projects]
  );

  if (route === '/admin') {
    return (
      <AdminDashboard
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onNavigate={navigate}
        onSiteDataUpdated={refreshSiteData}
      />
    );
  }

  if (route === '/') {
    return (
      <EntranceLanding
        onNavigate={navigate}
        slides={siteData.entranceSlides}
      />
    );
  }

  if (route === '/home') {
    return (
      <SiteLayout currentRoute="/home" onNavigate={navigate} fullBleedViewport>
        <HomeSlider slides={siteData.homeSlides} />
      </SiteLayout>
    );
  }

  if (route === '/about') {
    return (
      <SiteLayout currentRoute="/about" onNavigate={navigate} splitViewport>
        <AboutPage about={siteData.about} />
      </SiteLayout>
    );
  }

  if (route === '/projects') {
    return (
      <SiteLayout currentRoute="/projects" onNavigate={navigate} splitViewport>
        <ProjectsPage
          onNavigate={navigate}
          projects={siteData.projects}
          categories={siteData.categories}
        />
      </SiteLayout>
    );
  }

  if (route.startsWith('/projects/')) {
    const slug = route.slice('/projects/'.length);
    const project = siteData.projects.find((p) => p.slug === slug);
    if (project) {
      return (
        <SiteLayout currentRoute={route} onNavigate={navigate} splitViewport>
          <ProjectAlbumPage
            project={project}
            projects={siteData.projects}
            onNavigate={navigate}
          />
        </SiteLayout>
      );
    }
  }

  if (route === '/press') {
    return (
      <SiteLayout currentRoute="/press" onNavigate={navigate}>
        <SelectedPressPage articles={siteData.press} />
      </SiteLayout>
    );
  }

  if (route === '/contact') {
    return (
      <SiteLayout currentRoute="/contact" onNavigate={navigate} splitViewport>
        <WorkWithUsPage onNavigate={navigate} contact={siteData.contact} />
      </SiteLayout>
    );
  }

  return (
    <SiteLayout
      currentRoute={route as Exclude<AppRoute, '/'>}
      onNavigate={navigate}
    >
      <SubPages
        route={
          route as Exclude<
            AppRoute,
            | '/'
            | '/home'
            | '/about'
            | '/projects'
            | `/projects/${string}`
            | '/press'
            | '/contact'
            | '/work-with-us'
            | '/admin'
          >
        }
      />
    </SiteLayout>
  );
}
