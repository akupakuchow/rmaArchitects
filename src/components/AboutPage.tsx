import { useState } from 'react';
import { PRINCIPALS_PORTRAIT_SRC } from '../data/architectureData';

export function AboutPage() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      aria-label="About RMA Architects"
      className="w-full h-full bg-white px-3 sm:px-4 pt-1 pb-3 sm:pb-4"
    >
      <div className="h-full w-full flex flex-col md:flex-row gap-3 sm:gap-4">
        {/* Left Column (40% width): Full-bleed vertical black-and-white portrait */}
        <div className="w-full md:w-[40%] md:h-full shrink-0 overflow-hidden bg-[#1a1a1a]">
          {!imageError ? (
            <img
              src={PRINCIPALS_PORTRAIT_SRC}
              alt="Rafia Mariam Ahmed, Principal Architect of RMA Architects"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full aspect-[3/4] md:aspect-auto md:h-full object-cover object-top grayscale contrast-[1.04]"
            />
          ) : (
            <div className="w-full aspect-[3/4] md:aspect-auto md:h-full bg-gradient-to-b from-[#2a2a2a] to-[#121212] flex items-end p-8">
              <p className="font-editorial text-xl text-white/80 tracking-wide">
                Rafia Mariam Ahmed · Principal Architect
              </p>
            </div>
          )}
        </div>

        {/* Right Column (60% width): Warm Alabaster (#F5F3EE) Editorial Panel */}
        <div className="w-full md:w-[60%] md:h-full bg-[#F5F3EE] flex flex-col justify-between px-8 sm:px-12 lg:px-16 pt-20 pb-12 sm:pt-28 sm:pb-16 md:pt-12 md:pb-14 lg:pb-16 overflow-y-auto">
          {/* Generous empty whitespace at the top */}
          <div className="hidden md:block flex-1 min-h-14" aria-hidden="true" />

          <div className="w-full">
            {/* Thin horizontal divider line */}
            <div
              aria-hidden="true"
              className="w-full h-px bg-[#1f1f1f]/75 mb-4 sm:mb-5"
            />

            <h1 className="font-editorial font-normal uppercase text-[#1c1c1c] text-2xl sm:text-[28px] lg:text-[31px] tracking-[0.14em] leading-tight">
              ABOUT THE FIRM
            </h1>

            <div className="mt-6 space-y-6 max-w-[66ch]">
              {/* 1. Principal Architect Section */}
              <div className="space-y-2">
                <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1c1c1c]">
                  RAFIA MARIAM AHMED
                </h2>
                <p className="text-[13px] sm:text-[13.5px] leading-[1.75] text-[#2b2b2b] font-normal">
                  Rafia Mariam Ahmed earned her Bachelor of Architecture (B.Arch.) from
                  BRAC University in 2007 and founded RMA Architects in 2013. Continuing
                  her architectural scholarship, she completed her Master of Architecture
                  (M.Arch.) at BUET (Bangladesh University of Engineering &amp;
                  Technology) in 2019.
                </p>
              </div>

              {/* 2. Practice Ideology Section */}
              <div className="space-y-2">
                <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1c1c1c]">
                  PRACTICE IDEOLOGY
                </h2>
                <p className="text-[13px] sm:text-[13.5px] leading-[1.75] text-[#2b2b2b] font-normal">
                  RMA Architects began its journey in 2012, delivering architecture,
                  interior design, and landscaping projects both locally and
                  internationally. Our studio is driven by a commitment to creative
                  spatial solutions that reflect surrounding nature while remaining
                  deeply rooted in culture, heritage, and site context.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
