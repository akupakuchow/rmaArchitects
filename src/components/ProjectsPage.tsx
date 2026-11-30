import { useState } from 'react';
import {
  PORTFOLIO_PROJECTS,
  PortfolioProject,
} from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface ProjectsPageProps {
  onNavigate: (route: AppRoute) => void;
  projects?: PortfolioProject[];
}

export function ProjectsPage({
  onNavigate,
  projects = PORTFOLIO_PROJECTS,
}: ProjectsPageProps) {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-label="Selected Architecture Projects"
      className="w-full h-full bg-white px-2 sm:px-3 pt-1 pb-2 sm:pb-3"
    >
      <div className="h-full w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5">
        {projects.map((project) => {
          const hasError = Boolean(failedIds[project.slug]);

          return (
            <a
              key={project.slug}
              href={`/projects/${project.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/projects/${project.slug}` as AppRoute);
              }}
              className="group relative block w-full aspect-[3/4] md:aspect-auto md:h-full overflow-hidden bg-[#1e1e1c] focus-visible:outline-2 focus-visible:outline-[#141414]"
            >
              {!hasError ? (
                <img
                  src={project.heroSrc}
                  alt={project.heroAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIds((prev) => ({ ...prev, [project.slug]: true }))
                  }
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-b from-[#2b2a27] to-[#141412]" />
              )}

              {/* Subtle dark overlay for crisp serif legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors duration-300"
              />

              {/* Centered White Uppercase Serif Project Title */}
              <div className="absolute inset-0 flex items-center justify-center px-4 text-center">
                <h2 className="font-editorial font-normal uppercase text-white text-[20px] md:text-[18px] lg:text-[23px] xl:text-[27px] tracking-[0.13em] leading-snug text-balance drop-shadow-[0_2px_14px_rgba(0,0,0,0.48)] transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                  {project.title}
                </h2>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
