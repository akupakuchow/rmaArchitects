import { ReactNode, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute } from './EntranceLanding';

interface SiteLayoutProps {
  currentRoute: Exclude<AppRoute, '/'>;
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
  fullBleedViewport?: boolean;
  splitViewport?: boolean;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'ABOUT', route: '/about' },
  { label: 'PROJECTS', route: '/projects' },
  { label: 'SELECTED PRESS', route: '/press' },
  { label: 'WORK WITH US', route: '/contact' },
];

export function SiteLayout({
  currentRoute,
  onNavigate,
  children,
  fullBleedViewport = false,
  splitViewport = false,
}: SiteLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <div
      className={
        fullBleedViewport
          ? 'h-screen w-full overflow-hidden bg-white text-[#141414]'
          : splitViewport
          ? 'min-h-screen md:h-screen w-full md:overflow-hidden bg-white text-[#141414] flex flex-col'
          : 'min-h-screen w-full bg-white text-[#141414] flex flex-col'
      }
    >
      {/* Fixed Crisp Pure White Top Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 h-12 sm:h-[52px] bg-[#FFFFFF] border-b border-black/8 px-5 sm:px-8 flex items-center justify-between">
        {/* Far Left: Brand Wordmark */}
        <a
          href={currentRoute === '/home' ? '/' : '/home'}
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick(currentRoute === '/home' ? '/' : '/home');
          }}
          className="font-display text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.34em] text-[#141414] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-1 focus-visible:outline-[#141414]"
        >
          RMA ARCHITECTS
        </a>

        {/* Exact Center Desktop Navigation */}
        <nav
          aria-label="Main site navigation"
          className="hidden md:flex items-center gap-4 lg:gap-6 md:absolute md:left-1/2 md:-translate-x-1/2"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === '/projects' && currentRoute.startsWith('/projects/'));
            return (
              <div key={item.route} className="flex items-center gap-4 lg:gap-6">
                <a
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.route);
                  }}
                  className={`whitespace-nowrap shrink-0 text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-[#141414] ${
                    isActive
                      ? 'text-[#141414] underline underline-offset-4'
                      : 'text-[#262626] hover:text-black hover:underline hover:underline-offset-4'
                  }`}
                >
                  {item.label}
                </a>
                {idx < NAV_ITEMS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="text-[11px] text-[#141414]/35 select-none"
                  >
                    |
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Balance Spacer (Desktop) / Minimal Mobile Menu Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden flex h-10 w-10 items-center justify-center text-[#141414] hover:opacity-70 transition-opacity cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <span className="hidden md:block w-8" aria-hidden="true" />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-12 z-30 bg-white border-b border-black/10 px-6 py-5 md:hidden shadow-sm">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <a
              href="/home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/home');
              }}
              className={`py-1.5 text-[11px] uppercase tracking-[0.2em] ${
                currentRoute === '/home' ? 'font-semibold text-black' : 'text-[#333333]'
              }`}
            >
              HOME
            </a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`py-1.5 text-[11px] uppercase tracking-[0.2em] ${
                  currentRoute === item.route
                    ? 'font-semibold text-black'
                    : 'text-[#333333]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      {fullBleedViewport ? (
        <main className="fixed inset-x-0 top-12 sm:top-[52px] bottom-9 sm:bottom-10 overflow-hidden bg-[#141414]">
          {children}
        </main>
      ) : splitViewport ? (
        <main className="flex-1 pt-12 sm:pt-[52px] pb-9 sm:pb-10 md:fixed md:inset-x-0 md:top-[52px] md:bottom-10 md:pt-0 md:pb-0 md:overflow-hidden bg-white text-[#141414]">
          {children}
        </main>
      ) : (
        <main className="flex-1 pt-12 sm:pt-[52px] pb-9 sm:pb-10 bg-white text-[#141414]">
          {children}
        </main>
      )}

      {/* Fixed Crisp Pure White Bottom Footer Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 h-9 sm:h-10 bg-[#FFFFFF] border-t border-black/8 px-5 sm:px-8 flex items-center justify-between gap-4 text-[10px] sm:text-[11px] font-normal tracking-[0.02em] text-[#3a3a3a]">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <a
            href="/careers"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/careers');
            }}
            className="hover:text-black transition-colors focus-visible:outline-1 focus-visible:outline-[#141414]"
          >
            Careers
          </a>
          <span aria-hidden="true" className="text-black/30">
            |
          </span>
          <a
            href="/terms"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/terms');
            }}
            className="hover:text-black transition-colors focus-visible:outline-1 focus-visible:outline-[#141414]"
          >
            Terms of Service
          </a>
        </div>

        <p className="whitespace-nowrap text-[#3a3a3a] truncate">
          © All Rights Reserved 2026. RMA Architects
        </p>
      </footer>
    </div>
  );
}
