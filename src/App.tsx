/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AppRoute, EntranceLanding } from './components/EntranceLanding';
import { HomeSlider } from './components/HomeSlider';
import { ProjectAlbumPage } from './components/ProjectAlbumPage';
import { ProjectsPage } from './components/ProjectsPage';
import { SelectedPressPage } from './components/SelectedPressPage';
import { SiteLayout } from './components/SiteLayout';
import { SubPages } from './components/SubPages';
import { WorkWithUsPage } from './components/WorkWithUsPage';
import { PORTFOLIO_PROJECTS } from './data/architectureData';

const STATIC_ROUTES: readonly AppRoute[] = [
  '/',
  '/home',
  '/about',
  '/projects',
  '/press',
  '/contact',
  '/careers',
  '/terms',
];

function normalizeRoute(pathname: string): AppRoute {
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
    const exists = PORTFOLIO_PROJECTS.some((p) => p.slug === slug);
    return exists ? (`/projects/${slug}` as AppRoute) : '/projects';
  }
  return STATIC_ROUTES.includes(cleaned as AppRoute)
    ? (cleaned as AppRoute)
    : '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const normalized = normalizeRoute(nextRoute);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  if (route === '/') {
    return <EntranceLanding onNavigate={navigate} />;
  }

  if (route === '/home') {
    return (
      <SiteLayout currentRoute="/home" onNavigate={navigate} fullBleedViewport>
        <HomeSlider />
      </SiteLayout>
    );
  }

  if (route === '/about') {
    return (
      <SiteLayout currentRoute="/about" onNavigate={navigate} splitViewport>
        <AboutPage />
      </SiteLayout>
    );
  }

  if (route === '/projects') {
    return (
      <SiteLayout currentRoute="/projects" onNavigate={navigate} splitViewport>
        <ProjectsPage onNavigate={navigate} />
      </SiteLayout>
    );
  }

  if (route.startsWith('/projects/')) {
    const slug = route.slice('/projects/'.length);
    const project = PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
    if (project) {
      return (
        <SiteLayout currentRoute={route} onNavigate={navigate} splitViewport>
          <ProjectAlbumPage project={project} onNavigate={navigate} />
        </SiteLayout>
      );
    }
  }

  if (route === '/press') {
    return (
      <SiteLayout currentRoute="/press" onNavigate={navigate}>
        <SelectedPressPage onNavigate={navigate} />
      </SiteLayout>
    );
  }

  if (route === '/contact') {
    return (
      <SiteLayout currentRoute="/contact" onNavigate={navigate} splitViewport>
        <WorkWithUsPage onNavigate={navigate} />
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
          >
        }
      />
    </SiteLayout>
  );
}
