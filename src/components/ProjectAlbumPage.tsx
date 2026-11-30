import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react';
import { PORTFOLIO_PROJECTS, PortfolioProject } from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface ProjectAlbumPageProps {
  project: PortfolioProject;
  projects?: PortfolioProject[];
  onNavigate: (route: AppRoute) => void;
}

export function ProjectAlbumPage({
  project,
  projects = PORTFOLIO_PROJECTS,
  onNavigate,
}: ProjectAlbumPageProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setLightboxIndex(null);
  }, [project.slug]);

  const activeProjects = projects.length > 0 ? projects : PORTFOLIO_PROJECTS;
  const currentProjectIdx = activeProjects.findIndex(
    (p) => p.slug === project.slug
  );
  const nextProject =
    activeProjects[
      ((currentProjectIdx >= 0 ? currentProjectIdx : 0) + 1) %
        activeProjects.length
    ];

  const totalPhotos = project.album.length;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showNextPhoto = useCallback(() => {
    if (totalPhotos === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % totalPhotos
    );
  }, [totalPhotos]);

  const showPrevPhoto = useCallback(() => {
    if (totalPhotos === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + totalPhotos) % totalPhotos
    );
  }, [totalPhotos]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNextPhoto();
      if (e.key === 'ArrowLeft') showPrevPhoto();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, closeLightbox, showNextPhoto, showPrevPhoto]);

  const safeLightboxIndex =
    lightboxIndex !== null && totalPhotos > 0
      ? lightboxIndex % totalPhotos
      : null;

  const leftPhoto =
    safeLightboxIndex !== null ? project.album[safeLightboxIndex] : null;
  const rightPhoto =
    safeLightboxIndex !== null
      ? project.album[(safeLightboxIndex + 1) % totalPhotos]
      : null;

  const thumbWidthPct = totalPhotos > 0 ? 100 / totalPhotos : 100;
  const thumbOffsetPct =
    safeLightboxIndex !== null && totalPhotos > 0
      ? (safeLightboxIndex / totalPhotos) * 100
      : 0;

  return (
    <section
      aria-label={`${project.title} Architectural Album`}
      className="w-full h-full bg-white px-3 sm:px-4 pt-1 pb-2 sm:pb-3"
    >
      <div className="h-full w-full flex flex-col md:flex-row gap-3 sm:gap-4">
        {/* Left Panel (62% width): Vertically scrollable 3-column architectural photo grid */}
        <div className="w-full md:w-[62%] md:h-full md:overflow-y-auto md:pr-1.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
            {project.album.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Inspect ${photo.caption}`}
                className={`group relative block w-full overflow-hidden bg-[#1e1e1c] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#141414] ${
                  photo.rowAspect === 'portrait'
                    ? 'aspect-[4/5]'
                    : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading={index < 9 ? 'eager' : 'lazy'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-black/0 group-hover:bg-black/18 transition-colors duration-200"
                />
                {/* Subtle "+" icon on the bottom-right on hover */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel (38% width): Fixed warm off-white (#F5F3EE) sidebar */}
        <aside className="w-full md:w-[38%] md:h-full bg-[#F5F3EE] flex flex-col justify-between px-8 sm:px-10 lg:px-12 pt-16 pb-8 sm:pt-20 sm:pb-10 md:pt-12 md:pb-8 overflow-y-auto">
          {/* Top spacer so divider sits cleanly near the middle */}
          <div className="hidden md:block flex-1 min-h-12" aria-hidden="true" />

          <div className="w-full">
            <div
              aria-hidden="true"
              className="w-full h-px bg-[#1f1f1f]/75 mb-4"
            />

            <h1 className="font-editorial font-normal uppercase text-[#1c1c1c] text-2xl sm:text-[28px] lg:text-[31px] tracking-[0.14em] leading-tight">
              {project.title}
            </h1>

            <p className="mt-4 text-[12.5px] sm:text-[13px] leading-[1.72] text-[#2b2b2b] font-normal">
              {project.overview}
            </p>

            <dl className="mt-6 space-y-1 text-[12px] leading-[1.65] text-[#2b2b2b]">
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-[#2b2b2b]">Photographer:</dt>
                <dd>{project.photographer}</dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-[#2b2b2b]">Published:</dt>
                <dd>
                  <a
                    href="/press"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/press');
                    }}
                    className="underline underline-offset-2 hover:opacity-70 transition-opacity"
                  >
                    {project.published}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-[#2b2b2b]">Lead Architect:</dt>
                <dd>{project.leadArchitect}</dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-[#2b2b2b]">Structural Engineer:</dt>
                <dd>{project.structuralEngineer}</dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-[#2b2b2b]">Contractor:</dt>
                <dd>{project.contractor}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-10 md:mt-auto pt-8 flex items-center justify-between">
            <a
              href={`/projects/${nextProject.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/projects/${nextProject.slug}` as AppRoute);
              }}
              aria-label={`Next project: ${nextProject.title}`}
              className="font-editorial text-[13px] uppercase tracking-[0.16em] text-[#1c1c1c] hover:underline underline-offset-4 transition-opacity cursor-pointer"
            >
              NEXT
            </a>
          </div>
        </aside>
      </div>

      {/* Full-Screen Split Photo Lightbox (sits cleanly between fixed white header & footer) */}
      {leftPhoto && rightPhoto && safeLightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} split photograph viewer`}
          className="fixed inset-x-0 top-12 sm:top-[52px] bottom-9 sm:bottom-10 z-30 bg-white flex flex-col px-1 sm:px-2 pt-0.5 pb-1"
        >
          {/* Two side-by-side architectural photos separated by a thin white center gap */}
          <div className="relative flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-1 sm:gap-1.5">
            {/* Left Photo */}
            <div className="relative h-full w-full overflow-hidden bg-[#1a1a18]">
              <img
                key={leftPhoto.id}
                src={leftPhoto.src}
                alt={leftPhoto.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-opacity duration-300"
              />
            </div>

            {/* Right Photo */}
            <div className="relative hidden md:block h-full w-full overflow-hidden bg-[#1a1a18]">
              <img
                key={rightPhoto.id}
                src={rightPhoto.src}
                alt={rightPhoto.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-opacity duration-300"
              />
            </div>

            {/* Top-right Close ("✕") Button */}
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close split photo viewer"
              className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 items-center justify-center text-white/90 hover:text-white transition-colors drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] cursor-pointer focus-visible:outline-1 focus-visible:outline-white"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            {/* Bottom-right Left/Right Navigation Arrows */}
            <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-1">
              <button
                type="button"
                onClick={showPrevPhoto}
                aria-label="Previous project photograph"
                className="flex h-10 w-10 items-center justify-center text-white/75 hover:text-white transition-colors drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] cursor-pointer focus-visible:outline-1 focus-visible:outline-white"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={showNextPhoto}
                aria-label="Next project photograph"
                className="flex h-10 w-10 items-center justify-center text-white/90 hover:text-white transition-colors drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] cursor-pointer focus-visible:outline-1 focus-visible:outline-white"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Minimal Horizontal Progress Scrollbar along the bottom edge */}
          <div className="pt-1.5 pb-0.5 px-1">
            <div
              role="slider"
              tabIndex={0}
              aria-label="Project photograph progress"
              aria-valuemin={1}
              aria-valuemax={totalPhotos}
              aria-valuenow={safeLightboxIndex + 1}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(
                  0,
                  Math.min(0.999, (e.clientX - rect.left) / rect.width)
                );
                setLightboxIndex(Math.floor(ratio * totalPhotos));
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') showNextPhoto();
                if (e.key === 'ArrowLeft') showPrevPhoto();
              }}
              className="relative h-[5px] w-full bg-[#f0efec] rounded-full cursor-pointer overflow-hidden"
            >
              <div
                style={{
                  width: `${thumbWidthPct}%`,
                  left: `${thumbOffsetPct}%`,
                }}
                className="absolute top-0 bottom-0 rounded-full bg-[#a8a59f] transition-all duration-300 ease-out"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
