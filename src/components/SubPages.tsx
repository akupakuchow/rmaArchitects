import { useState } from 'react';
import { CAREER_OPENINGS } from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface SubPagesProps {
  route: Exclude<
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
  >;
}

export function SubPages({ route }: SubPagesProps) {
  const [appliedRole, setAppliedRole] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-14 sm:py-20 text-[#141414]">

      {route === '/careers' && (
        <section className="space-y-12 max-w-4xl">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6b6b6b]">
              Practice Opportunities
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-[#141414] text-balance">
              Careers at RMA Architects
            </h1>
            <p className="text-sm leading-relaxed text-[#4a4a4a] max-w-2xl">
              We welcome inquiries from architects, spatial designers, and interior
              architects committed to rigorous craft and architectural longevity.
            </p>
          </div>

          <div className="divide-y divide-black/10 border-t border-b border-black/10">
            {CAREER_OPENINGS.map((opening) => (
              <div
                key={opening.id}
                className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2 text-xs text-[#6b6b6b]">
                    <span>{opening.studio}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opening.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opening.experience}</span>
                  </div>
                  <h2 className="font-editorial text-2xl text-[#141414]">
                    {opening.role}
                  </h2>
                  <p className="text-sm text-[#4a4a4a] leading-relaxed">
                    {opening.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAppliedRole(opening.role)}
                  className="self-start sm:self-center border border-[#141414]/30 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#141414] hover:bg-[#141414] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {appliedRole === opening.role ? 'Inquiry Noted' : 'Submit Portfolio'}
                </button>
              </div>
            ))}
          </div>

          {appliedRole && (
            <p className="text-xs text-[#4a4a4a]">
              Portfolio inquiry noted for{' '}
              <span className="font-medium text-[#141414]">{appliedRole}</span>. Direct
              submissions may also be addressed to{' '}
              <a
                href="mailto:rmaarchitects.bd@gmail.com"
                className="underline underline-offset-2 text-[#141414]"
              >
                rmaarchitects.bd@gmail.com
              </a>{' '}
              · 2 DIT Avenue, Motijheel (C/A), Dhaka, Bangladesh.
            </p>
          )}
        </section>
      )}

      {route === '/terms' && (
        <section className="space-y-10 max-w-3xl">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6b6b6b]">
              Legal Notice
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-[#141414]">
              Terms of Service
            </h1>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-[#444444] border-t border-black/10 pt-8">
            <p>
              All architectural drawings, photographs, monographs, and written materials
              presented on this digital archive remain the exclusive intellectual
              property of RMA Architects.
            </p>
            <p>
              Materials displayed herein are provided for informational and editorial
              review only and may not be reproduced, distributed, or republished without
              prior written consent from RMA Architects.
            </p>
            <p className="text-[#6b6b6b] text-xs">
              Effective 2026 · RMA Architects
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
