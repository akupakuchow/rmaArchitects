import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ARCHITECTURAL_SLIDES,
  ArchitecturalSlide,
} from '../data/architectureData';

export type AppRoute =
  | '/'
  | '/home'
  | '/about'
  | '/projects'
  | `/projects/${string}`
  | '/press'
  | '/contact'
  | '/work-with-us'
  | '/careers'
  | '/terms'
  | '/admin';

interface EntranceLandingProps {
  onNavigate: (route: AppRoute) => void;
  slides?: ArchitecturalSlide[];
}

const SLIDE_INTERVAL_MS = 6500;

export function EntranceLanding({
  onNavigate,
  slides = ARCHITECTURAL_SLIDES,
}: EntranceLandingProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  const activeSlides = slides.length > 0 ? slides : ARCHITECTURAL_SLIDES;
  const totalSlides = activeSlides.length;
  const safeIndex = totalSlides > 0 ? currentIndex % totalSlides : 0;

  const goToNext = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion || totalSlides <= 1) {
      return;
    }

    const timer = window.setInterval(goToNext, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [goToNext, isPaused, totalSlides]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        goToNext();
      } else if (event.key === 'ArrowLeft') {
        goToPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev]);

  return (
    <main
      className="relative h-screen w-full overflow-hidden bg-[#0a0a0a] text-white select-none"
      aria-label="RMA Architects Entrance"
    >
      {/* Full-screen dark moody architectural background slider */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#16171a] via-[#1c1917] to-[#080809]">
        {activeSlides.map((slide, index) => {
          const isActive = index === safeIndex;
          const hasError = Boolean(failedSlides[slide.id]);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {!hasError ? (
                <img
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className={`h-full w-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                    isActive ? 'scale-100' : 'scale-[1.03]'
                  }`}
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#1b1c1f] via-[#141312] to-[#09090b]" />
              )}
            </div>
          );
        })}

        {/* Measured contrast scrims preserving moody depth & crisp text legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/28 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/55 pointer-events-none"
        />
      </div>

      {/* Subtle Left / Right Slider Controls */}
      <button
        type="button"
        onClick={goToPrev}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Previous architectural project"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center text-white/45 hover:text-white focus-visible:text-white focus-visible:outline-1 focus-visible:outline-white/70 transition-colors duration-200 cursor-pointer"
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={1.25} />
      </button>

      <button
        type="button"
        onClick={goToNext}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Next architectural project"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center text-white/45 hover:text-white focus-visible:text-white focus-visible:outline-1 focus-visible:outline-white/70 transition-colors duration-200 cursor-pointer"
      >
        <ChevronRight className="h-6 w-6" strokeWidth={1.25} />
      </button>

      {/* Centered Brand Wordmark & Primary Navigation */}
      <section className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display font-semibold uppercase text-white text-[clamp(1.55rem,4.1vw,3.35rem)] tracking-[0.34em] sm:tracking-[0.42em] pl-[0.34em] sm:pl-[0.42em] leading-tight text-balance drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
          RMA ARCHITECTS
        </h1>

        <nav
          aria-label="Primary navigation"
          className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-2 text-[10px] sm:text-[11.5px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.24em] text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]"
        >
          <a
            href="/home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/home');
            }}
            className="whitespace-nowrap shrink-0 py-1 text-white/90 hover:text-white transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:bottom-0.5 after:w-full after:h-px after:bg-white after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-1 focus-visible:outline-white"
          >
            THE ARCHITECTURE FIRM
          </a>

          <span aria-hidden="true" className="text-white/60 font-normal select-none">
            |
          </span>

          <a
            href="/projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/projects');
            }}
            className="whitespace-nowrap shrink-0 py-1 text-white/90 hover:text-white transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:bottom-0.5 after:w-full after:h-px after:bg-white after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-1 focus-visible:outline-white"
          >
            PORTFOLIO
          </a>

          <span aria-hidden="true" className="text-white/60 font-normal select-none">
            |
          </span>

          <a
            href="/press"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/press');
            }}
            className="whitespace-nowrap shrink-0 py-1 text-white/90 hover:text-white transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:bottom-0.5 after:w-full after:h-px after:bg-white after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-1 focus-visible:outline-white"
          >
            SELECTED PRESS
          </a>
        </nav>
      </section>

      {/* Bottom Corner Micro-Footer */}
      <footer className="absolute bottom-5 sm:bottom-6 left-5 sm:left-8 right-5 sm:right-8 z-20 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-2 text-[10px] sm:text-[11px] font-normal tracking-[0.03em] text-white/75">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <a
            href="/careers"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/careers');
            }}
            className="hover:text-white transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-white"
          >
            Careers
          </a>
          <span aria-hidden="true" className="text-white/50">
            |
          </span>
          <a
            href="/terms"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/terms');
            }}
            className="hover:text-white transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-white"
          >
            Terms of Service
          </a>
        </div>

        <p className="whitespace-nowrap text-white/75">
          © All Rights Reserved 2026. RMA Architects
        </p>
      </footer>
    </main>
  );
}
