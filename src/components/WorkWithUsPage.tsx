import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CONTACT_SALON_SRC } from '../data/architectureData';
import type { AppRoute } from './EntranceLanding';

interface WorkWithUsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function WorkWithUsPage({ onNavigate }: WorkWithUsPageProps) {
  const [imageError, setImageError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [modalOpen]);

  const handleInquirySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInquirySubmitted(true);
  };

  const handleNewsletterSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <section
      aria-label="Work With RMA Architects"
      className="w-full h-full bg-white px-3 sm:px-4 pt-1 pb-2 sm:pb-3"
    >
      <div className="h-full w-full flex flex-col md:flex-row gap-3 sm:gap-4">
        {/* Left Column (58% width): Full-bleed architectural interior photograph */}
        <div className="w-full md:w-[58%] md:h-full shrink-0 overflow-hidden bg-[#222220]">
          {!imageError ? (
            <img
              src={CONTACT_SALON_SRC}
              alt="Sunlit conservatory salon designed by RMA Architects opening onto a private garden"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full aspect-[4/3] md:aspect-auto md:h-full object-cover object-center"
            />
          ) : (
            <div className="w-full aspect-[4/3] md:aspect-auto md:h-full bg-gradient-to-br from-[#2d2c28] to-[#171715]" />
          )}
        </div>

        {/* Right Column (42% width): Warm Off-White (#F5F3EE) Panel */}
        <div className="w-full md:w-[42%] md:h-full bg-[#F5F3EE] flex flex-col justify-between px-8 sm:px-10 lg:px-12 pt-20 pb-10 sm:pt-28 sm:pb-12 md:pt-12 md:pb-8 overflow-y-auto">
          {/* Generous whitespace at the top */}
          <div className="hidden md:block flex-1 min-h-16" aria-hidden="true" />

          <div className="w-full">
            {/* Thin horizontal divider line */}
            <div
              aria-hidden="true"
              className="w-full h-px bg-[#1f1f1f]/75 mb-4 sm:mb-5"
            />

            <h1 className="font-editorial font-normal uppercase text-[#1c1c1c] text-2xl sm:text-[28px] lg:text-[31px] tracking-[0.14em] leading-tight">
              WORK WITH US
            </h1>

            <div className="mt-4 space-y-3.5 text-[12.5px] sm:text-[13px] leading-[1.7] text-[#2b2b2b] font-normal">
              <p>
                Fill out our{' '}
                <button
                  type="button"
                  onClick={() => {
                    setInquirySubmitted(false);
                    setModalOpen(true);
                  }}
                  className="underline underline-offset-3 text-[#1c1c1c] hover:opacity-65 transition-opacity cursor-pointer"
                >
                  design inquiry form
                </button>{' '}
                to share more about your project. For all other questions or requests,
                please reach out to{' '}
                <a
                  href="mailto:rmaarchitects.bd@gmail.com"
                  className="hover:underline underline-offset-3 text-[#1c1c1c]"
                >
                  rmaarchitects.bd@gmail.com
                </a>
                .
              </p>

              <p>
                View our{' '}
                <a
                  href="/careers"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/careers');
                  }}
                  className="underline underline-offset-3 text-[#1c1c1c] hover:opacity-65 transition-opacity"
                >
                  careers page
                </a>{' '}
                to learn about any open positions.
              </p>

              <p className="pt-0.5 text-[12px] text-[#444444]">
                2 DIT Avenue, Motijheel (C/A), Dhaka, Bangladesh
              </p>
            </div>

            {/* Minimal Instagram & Facebook Icons */}
            <div className="mt-8 flex items-center gap-4 text-[#1c1c1c]">
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="RMA Architects on Instagram"
                className="flex h-7 w-7 items-center justify-center hover:opacity-60 transition-opacity focus-visible:outline-1 focus-visible:outline-[#1c1c1c]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[17px] w-[17px]"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/rma.architects.bd"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="RMA Architects on Facebook"
                className="flex h-7 w-7 items-center justify-center hover:opacity-60 transition-opacity focus-visible:outline-1 focus-visible:outline-[#1c1c1c]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-[15px] w-[15px]"
                  aria-hidden="true"
                >
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
            </div>

            {/* SUBSCRIBE TO OUR NEWSLETTER Section */}
            <div className="mt-8 pt-2">
              <h2 className="font-editorial text-[12px] sm:text-[13px] font-normal uppercase tracking-[0.12em] text-[#1c1c1c]">
                SUBSCRIBE TO OUR NEWSLETTER
              </h2>

              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-3 flex items-center justify-between gap-4 border-b border-[#1c1c1c]/30 pb-2"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterSubscribed) setNewsletterSubscribed(false);
                  }}
                  placeholder="Email"
                  className="w-full bg-transparent text-[12px] sm:text-[12.5px] text-[#1c1c1c] placeholder:text-[#444444] focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-[12px] sm:text-[12.5px] font-normal text-[#1c1c1c] hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Up
                </button>
              </form>

              {newsletterSubscribed && (
                <p className="mt-2.5 text-[11.5px] text-[#2b2b2b]">
                  Subscribed. Seasonal monographs and studio updates will be delivered to
                  your inbox.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Design Inquiry Form Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="RMA Architects Design Inquiry Form"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-xl bg-[#F5F3EE] text-[#1c1c1c] p-7 sm:p-10 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close design inquiry form"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center text-[#1c1c1c]/65 hover:text-[#1c1c1c] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#5c5a55]">
              New Commission Dossier
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl uppercase tracking-[0.12em] text-[#1c1c1c]">
              Design Inquiry Form
            </h2>
            <div className="my-5 h-px w-full bg-[#1f1f1f]/25" />

            {!inquirySubmitted ? (
              <form onSubmit={handleInquirySubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                      Full Name
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="Claire Beaumont"
                      className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                      Email Address
                    </span>
                    <input
                      required
                      type="email"
                      placeholder="claire@domain.com"
                      className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                      Project Location
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="Dhaka / London / New York"
                      className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                      Commission Type
                    </span>
                    <select className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none">
                      <option>Private Residence</option>
                      <option>Penthouse / Interior Architecture</option>
                      <option>Cultural or Hospitality Pavilion</option>
                      <option>Historic Architectural Restoration</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#4a4a4a]">
                    Project Scope & Timeline
                  </span>
                  <textarea
                    required
                    rows={3}
                    placeholder="Share approximate site area, target schedule, and architectural vision..."
                    className="w-full border-b border-[#1c1c1c]/35 bg-transparent py-2 text-sm text-[#1c1c1c] focus:border-[#1c1c1c] focus:outline-none resize-none"
                  />
                </label>

                <div className="pt-2 flex items-center justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="text-xs uppercase tracking-[0.16em] text-[#555555] hover:text-[#1c1c1c] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="border border-[#1c1c1c] bg-[#1c1c1c] px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-white hover:bg-transparent hover:text-[#1c1c1c] transition-colors cursor-pointer"
                  >
                    Submit Inquiry
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 py-2">
                <p className="font-editorial text-2xl text-[#1c1c1c]">
                  Inquiry Received
                </p>
                <p className="text-sm leading-relaxed text-[#3a3a3a]">
                  Thank you for sharing your commission details with RMA Architects. Our
                  managing partners review new project inquiries weekly and will respond
                  directly.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-[#1c1c1c] px-6 py-2 text-[11px] uppercase tracking-[0.18em] text-[#1c1c1c] hover:bg-[#1c1c1c] hover:text-white transition-colors cursor-pointer"
                >
                  Return to Page
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
