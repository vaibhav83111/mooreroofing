import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { COMPANY_INFO, SERVICES, type ServiceSlug } from '../data/siteData';

interface NavbarProps {
  currentPage: 'home' | 'gallery' | 'about' | ServiceSlug;
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onNavigateService: (slug: ServiceSlug) => void;
  onNavigateGallery: () => void;
  onScrollToLocation: () => void;
  onRequestQuote: () => void;
}

export function Navbar({
  currentPage,
  onNavigateHome,
  onNavigateAbout,
  onNavigateService,
  onNavigateGallery,
  onScrollToLocation,
  onRequestQuote,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/15 bg-[#111822]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:gap-5 lg:px-8">
        {/* Brand Identity */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="group flex min-w-0 shrink items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] sm:gap-3 lg:shrink-0"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#28b0f0]/60 bg-[#172230] text-[#28b0f0] transition-colors group-hover:bg-[#28b0f0] group-hover:text-white sm:h-9 sm:w-9">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 sm:h-5 sm:w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              aria-hidden="true"
            >
              <path d="M3 11L12 4l9 7" />
              <path d="M5 10v9h14v-9" />
              <path d="M9 19v-5h6v5" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="block whitespace-nowrap text-[11px] font-bold tracking-[0.05em] text-white uppercase sm:text-sm sm:tracking-[0.14em]">
              P. Moore Roofing Ltd
            </span>
            <span className="block whitespace-nowrap text-[9px] tracking-[0.06em] text-[#5ec7f8] uppercase sm:text-[10px] sm:tracking-[0.16em]">
              Est. 1998 · Essex
              <span className="hidden sm:inline"> &amp; N. London</span>
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-3.5 xl:gap-5 lg:flex">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className={`whitespace-nowrap text-[11px] font-semibold tracking-wider uppercase transition-colors ${
              currentPage === 'home'
                ? 'text-[#28b0f0]'
                : 'text-[#e2e8f0] hover:text-[#5ec7f8]'
            }`}
          >
            Home
          </a>
          {[
            { slug: SERVICES[0].slug, label: 'Roofing' },
            { slug: SERVICES[1].slug, label: 'Flat Roofs' },
            { slug: SERVICES[2].slug, label: 'Roofline' },
            { slug: SERVICES[3].slug, label: 'Repairs' },
          ].map((item) => (
            <a
              key={item.slug}
              href={`/services/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateService(item.slug);
              }}
              className={`whitespace-nowrap text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                currentPage === item.slug
                  ? 'text-[#28b0f0]'
                  : 'text-[#e2e8f0] hover:text-[#5ec7f8]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigateGallery();
            }}
            className={`whitespace-nowrap text-[11px] font-semibold tracking-wider uppercase transition-colors ${
              currentPage === 'gallery'
                ? 'text-[#28b0f0]'
                : 'text-[#e2e8f0] hover:text-[#5ec7f8]'
            }`}
          >
            Gallery
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAbout();
            }}
            className={`whitespace-nowrap text-[11px] font-semibold tracking-wider uppercase transition-colors ${
              currentPage === 'about'
                ? 'text-[#28b0f0]'
                : 'text-[#e2e8f0] hover:text-[#5ec7f8]'
            }`}
          >
            About Us
          </a>
          <a
            href="#location-map"
            onClick={(e) => {
              e.preventDefault();
              onScrollToLocation();
            }}
            className="whitespace-nowrap text-[11px] font-semibold tracking-wider text-[#e2e8f0] uppercase transition-colors hover:text-[#5ec7f8]"
          >
            Location
          </a>
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
            className="hidden items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#e2e8f0] hover:text-[#5ec7f8] xl:inline-flex"
            aria-label={`Call P. Moore Roofing Ltd on ${COMPANY_INFO.landline}`}
          >
            <Phone className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
            <span>{COMPANY_INFO.landline}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRequestQuote();
            }}
            className="min-h-[38px] shrink-0 whitespace-nowrap rounded bg-[#28b0f0] px-2.5 py-1.5 text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow-sm transition-all hover:bg-[#49bef4] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:min-h-[40px] sm:px-3.5 sm:py-2 sm:text-[11px] sm:tracking-[0.12em]"
          >
            <span className="sm:hidden">Quote</span>
            <span className="hidden sm:inline">Free Quote</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-white/20 text-white lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#111822]/98 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateHome();
              }}
              className="rounded px-3 py-2.5 text-left text-sm font-medium text-white hover:bg-white/10"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateGallery();
              }}
              className="rounded px-3 py-2.5 text-left text-sm font-medium text-[#5ec7f8] hover:bg-white/10"
            >
              Project Photo Gallery
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateAbout();
              }}
              className="rounded px-3 py-2.5 text-left text-sm font-medium text-[#5ec7f8] hover:bg-white/10"
            >
              About Us &amp; Team
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onScrollToLocation();
              }}
              className="rounded px-3 py-2.5 text-left text-sm font-medium text-[#5ec7f8] hover:bg-white/10"
            >
              Location &amp; Coverage Map
            </button>
            {SERVICES.map((svc) => (
              <button
                key={svc.slug}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateService(svc.slug);
                }}
                className="rounded px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                {svc.title}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
