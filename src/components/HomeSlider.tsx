import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ArchitecturalSlide,
  HOME_SLIDER_IMAGES,
} from '../data/architectureData';

interface HomeSliderProps {
  slides?: ArchitecturalSlide[];
}

const SLIDE_INTERVAL_MS = 6500;

export function HomeSlider({ slides = HOME_SLIDER_IMAGES }: HomeSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  const activeSlides = slides.length > 0 ? slides : HOME_SLIDER_IMAGES;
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
    <section
      aria-label="Featured architectural photography"
      className="relative h-full w-full overflow-hidden bg-[#1a1a18] select-none"
    >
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
                  isActive ? 'scale-100' : 'scale-[1.025]'
                }`}
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#2a2d28] via-[#1c1d1b] to-[#121210]" />
            )}
          </div>
        );
      })}

      {/* Left / Right Slider Click Arrows */}
      <button
        type="button"
        onClick={goToPrev}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Previous architectural photograph"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center text-white/75 hover:text-white focus-visible:text-white focus-visible:outline-1 focus-visible:outline-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] transition-colors duration-200 cursor-pointer"
      >
        <ChevronLeft className="h-7 w-7" strokeWidth={1.25} />
      </button>

      <button
        type="button"
        onClick={goToNext}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Next architectural photograph"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center text-white/75 hover:text-white focus-visible:text-white focus-visible:outline-1 focus-visible:outline-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] transition-colors duration-200 cursor-pointer"
      >
        <ChevronRight className="h-7 w-7" strokeWidth={1.25} />
      </button>
    </section>
  );
}
