import { PRESS_ARTICLES, PressArticle } from '../data/architectureData';

interface SelectedPressPageProps {
  articles?: PressArticle[];
}

export function SelectedPressPage({
  articles = PRESS_ARTICLES,
}: SelectedPressPageProps) {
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
          {articles.map((article) => (
            <article key={article.id}>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-left hover:opacity-60 transition-opacity duration-200 focus-visible:outline-1 focus-visible:outline-[#1c1c1c]"
              >
                <h2 className="font-editorial font-normal uppercase text-[#1c1c1c] text-[22px] sm:text-[25px] lg:text-[27px] tracking-[0.09em] leading-[1.16]">
                  {article.publication}
                </h2>
                <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.58] text-[#2b2b2b] font-normal max-w-[36ch]">
                  {article.title}
                </p>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
