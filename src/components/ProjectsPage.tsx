import { useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
} from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface ProjectsPageProps {
  onNavigate: (route: AppRoute) => void;
  projects?: PortfolioProject[];
  categories?: string[];
}

export function ProjectsPage({
  onNavigate,
  projects = PORTFOLIO_PROJECTS,
  categories = DEFAULT_CATEGORIES,
}: ProjectsPageProps) {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const filterItems = ['ALL', ...categories];
  const currentFilter = filterItems.includes(activeCategory)
    ? activeCategory
    : 'ALL';

  const filteredProjects =
    currentFilter === 'ALL'
      ? projects
      : projects.filter(
          (project) =>
            String(project.category || '').trim().toUpperCase() === currentFilter
        );

  return (
    <section
      aria-label="Selected Architecture Projects"
      className="w-full h-full bg-white flex flex-col"
    >
      {/* Top-Right Minimal Horizontal Category Filter Bar */}
      <div className="shrink-0 flex justify-start md:justify-end items-center w-full px-4 md:px-6 py-3 bg-white border-b border-[#EFECE6] overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <nav
          aria-label="Filter projects by category"
          className="flex items-center gap-3 sm:gap-4 shrink-0"
        >
          {filterItems.map((category, idx) => {
            const isActive = currentFilter === category;
            return (
              <div
                key={category}
                className="flex items-center gap-3 sm:gap-4 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`shrink-0 font-display uppercase text-[11px] font-medium tracking-[0.2em] pb-0.5 transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-1 focus-visible:outline-[#1C1C1C] ${
                    isActive
                      ? 'border-b border-[#1C1C1C] text-[#1C1C1C]'
                      : 'border-b border-transparent text-neutral-400 hover:text-[#1C1C1C]'
                  }`}
                >
                  {category}
                </button>
                {idx < filterItems.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[10px] text-[#141414]/25 select-none"
                  >
                    |
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Project Columns Grid */}
      <div className="flex-1 min-h-0 px-2 sm:px-3 pt-2 pb-2 sm:pb-3">
        {filteredProjects.length > 0 ? (
          <div className="h-full w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5">
            {filteredProjects.map((project) => {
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
        ) : (
          <div className="h-full min-h-[260px] w-full bg-[#F5F3EE] flex flex-col items-center justify-center px-6 text-center">
            <p className="font-editorial text-2xl uppercase tracking-[0.12em] text-[#1c1c1c]">
              {currentFilter}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[#5c5a55]">
              No architectural albums assigned to this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className="mt-5 border-b border-[#1c1c1c] pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#1c1c1c] hover:opacity-65 cursor-pointer"
            >
              View All Projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
