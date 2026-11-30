import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRESS_ARTICLES, PressArticle } from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface SelectedPressPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function SelectedPressPage({ onNavigate }: SelectedPressPageProps) {
  const [activeArticle, setActiveArticle] = useState<PressArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeArticle]);

  return (
    <section
      aria-label="Selected Press"
      className="min-h-[calc(100vh-52px-40px)] w-full bg-[#F5F3EE] text-[#1c1c1c] px-5 sm:px-8 pt-14 sm:pt-16 pb-20"
    >
      <div className="w-full mx-auto">
        {/* Thin horizontal divider line stretching across the top below the header */}
        <div
          aria-hidden="true"
          className="w-full h-px bg-[#1f1f1f]/75 mb-10 sm:mb-12"
        />

        {/* Spacious 3-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 lg:gap-x-16 xl:gap-x-20 gap-y-12 sm:gap-y-14">
          {PRESS_ARTICLES.map((article) => (
            <article key={article.id} className="group">
              <button
                type="button"
                onClick={() => setActiveArticle(article)}
                className="block w-full text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1c1c1c]"
              >
                <h2 className="font-editorial font-normal uppercase text-[#1c1c1c] text-[22px] sm:text-[25px] lg:text-[27px] tracking-[0.09em] leading-[1.16] group-hover:opacity-65 transition-opacity duration-200">
                  {article.publication}
                </h2>
                <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.58] text-[#2b2b2b] font-normal max-w-[36ch] group-hover:text-black transition-colors">
                  {article.title}
                </p>
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Editorial Press Excerpt Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative w-full max-w-xl bg-[#F5F3EE] text-[#1c1c1c] p-8 sm:p-10 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label="Close press excerpt"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center text-[#1c1c1c]/65 hover:text-[#1c1c1c] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <p className="text-[11px] uppercase tracking-[0.2em] text-[#5c5a55]">
              {activeArticle.issue} · {activeArticle.date}
            </p>
            <h3 className="mt-2 font-editorial text-2xl sm:text-3xl uppercase tracking-[0.1em] text-[#1c1c1c]">
              {activeArticle.publication}
            </h3>
            <div className="my-5 h-px w-full bg-[#1f1f1f]/25" />
            <p className="font-editorial text-xl text-[#1c1c1c] leading-snug">
              {activeArticle.title}
            </p>
            <p className="mt-4 text-[13.5px] leading-[1.7] text-[#333333]">
              {activeArticle.excerpt}
            </p>

            {activeArticle.relatedSlug && (
              <div className="mt-7 pt-5 border-t border-black/10">
                <a
                  href={`/projects/${activeArticle.relatedSlug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const slug = activeArticle.relatedSlug;
                    setActiveArticle(null);
                    onNavigate(`/projects/${slug}` as AppRoute);
                  }}
                  className="font-editorial text-xs uppercase tracking-[0.18em] text-[#1c1c1c] underline underline-offset-4 hover:opacity-70 transition-opacity"
                >
                  View Featured Project Album
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
