import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  COMPANY_INFO,
  SERVICES,
  TESTIMONIALS,
  type HotspotId,
  type ServiceSlug,
} from './data/siteData';
import { Navbar } from './components/Navbar';
import { RooferRepairScrollVideo } from './components/RooferRepairScrollVideo';
import { ProjectGallerySection } from './components/ProjectGallerySection';
import { GalleryPageView } from './components/GalleryPageView';
import { AboutPageView } from './components/AboutPageView';
import { LocationMapSection } from './components/LocationMapSection';
import { RoofingChatbot } from './components/RoofingChatbot';
import { ServicePageView } from './components/ServicePageView';
import { QuoteSection } from './components/QuoteSection';

type ActiveRoute = 'home' | 'gallery' | 'about' | ServiceSlug;

const HOTSPOT_TO_REPAIR_STAGE: Record<HotspotId, number> = {
  'roof-tiles': 1, // Roofer Fitting Natural Slate
  'flat-roof': 2, // Aged vs. Restored Roof Surface
  'fascias-gutters': 3, // Stepped Leadwork & Roofline
  'chimney-repairs': 3, // Stepped Leadwork & Roofline
  extensions: 0, // Property Overview
};

function parseRouteFromLocation(): ActiveRoute {
  const path = window.location.pathname;
  if (/^\/gallery\/?$/i.test(path)) {
    return 'gallery';
  }
  if (/^\/about\/?$/i.test(path)) {
    return 'about';
  }
  const match = path.match(/^\/services\/([a-z0-9-]+)\/?$/i);
  if (match) {
    const slug = match[1] as ServiceSlug;
    if (SERVICES.some((s) => s.slug === slug)) return slug;
  }
  return 'home';
}

export function App() {
  const [currentRoute, setCurrentRoute] = useState<ActiveRoute>(() =>
    parseRouteFromLocation()
  );
  const [preselectedQuoteService, setPreselectedQuoteService] =
    useState('Quality Roofing');
  const [jumpStageSignal, setJumpStageSignal] = useState<{
    index: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateHome = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setCurrentRoute('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateGallery = useCallback(() => {
    if (window.location.pathname !== '/gallery') {
      window.history.pushState({}, '', '/gallery');
    }
    setCurrentRoute('gallery');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  const navigateAbout = useCallback(() => {
    if (window.location.pathname !== '/about') {
      window.history.pushState({}, '', '/about');
    }
    setCurrentRoute('about');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  const navigateService = useCallback((slug: ServiceSlug) => {
    const targetUrl = `/services/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setCurrentRoute(slug);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  const handleScrollToSection = useCallback(
    (sectionId: string) => {
      if (currentRoute !== 'home') {
        window.history.pushState({}, '', '/');
        setCurrentRoute('home');
        setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 90);
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [currentRoute]
  );

  const handleRequestQuote = useCallback(
    (serviceTitle?: string) => {
      if (serviceTitle) {
        setPreselectedQuoteService(serviceTitle);
      }
      if (currentRoute !== 'home') {
        window.history.pushState({}, '', '/');
        setCurrentRoute('home');
        setTimeout(() => {
          document
            .getElementById('quote-section')
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document
          .getElementById('quote-section')
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [currentRoute]
  );

  const handleJumpToRepairStage = useCallback(
    (hotspotId?: HotspotId) => {
      const idx = hotspotId ? HOTSPOT_TO_REPAIR_STAGE[hotspotId] : 0;
      if (currentRoute !== 'home') {
        window.history.pushState({}, '', '/');
        setCurrentRoute('home');
      }
      setJumpStageSignal((prev) => ({
        index: idx,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },
    [currentRoute]
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#18212c]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded focus:bg-[#28b0f0] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar
        currentPage={currentRoute}
        onNavigateHome={navigateHome}
        onNavigateAbout={navigateAbout}
        onNavigateService={navigateService}
        onNavigateGallery={navigateGallery}
        onScrollToLocation={() => handleScrollToSection('location-map')}
        onRequestQuote={() => handleRequestQuote()}
      />

      {currentRoute === 'gallery' ? (
        <GalleryPageView
          onBackToHome={navigateHome}
          onInspectIn3D={handleJumpToRepairStage}
          onOpenServicePage={navigateService}
          onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
        />
      ) : currentRoute === 'about' ? (
        <AboutPageView
          onBackToHome={navigateHome}
          onOpenGalleryPage={navigateGallery}
          onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
        />
      ) : currentRoute !== 'home' ? (
        <ServicePageView
          slug={currentRoute}
          onBackToHome={navigateHome}
          onInspectIn3D={handleJumpToRepairStage}
          onSelectService={navigateService}
          onOpenGalleryPage={navigateGallery}
          onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
        />
      ) : (
        <main id="main-content" className="pt-14 sm:pt-16">
          {/* =========================================================
              COMPACT SCROLL-BASED ROOFER REPAIR VIDEO HERO
             ========================================================= */}
          <RooferRepairScrollVideo
            onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
            onExploreServices={() => handleScrollToSection('services-overview')}
            jumpStageSignal={jumpStageSignal}
          />

          {/* =========================================================
              COMPLETE SERVICES OVERVIEW (BRIGHT WHITE / SLATE PALETTE)
             ========================================================= */}
          <section
            id="services-overview"
            className="border-t border-slate-200 bg-[#f4f7fb] py-20 sm:py-24"
            aria-labelledby="services-heading"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
                    Comprehensive Craftsmanship
                  </span>
                  <h2
                    id="services-heading"
                    className="font-display mt-3 text-4xl font-semibold text-[#111923] sm:text-5xl"
                  >
                    Roofing &amp; Building Services
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-slate-600">
                  Select any service below to view technical specifications,
                  written guarantees, and completed project photographs across
                  Essex &amp; North London.
                </p>
              </div>

              <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {SERVICES.map((svc, idx) => (
                  <article
                    key={svc.slug}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#28b0f0]/60 hover:shadow-lg"
                  >
                    <div>
                      <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                        <img
                          src={svc.image}
                          alt={svc.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-4 text-[11px] font-bold tracking-[0.16em] text-white uppercase">
                          0{idx + 1} · {svc.title}
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="font-display text-2xl font-semibold text-[#111923]">
                          {svc.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#117eb5]">
                          {svc.tagline}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                          {svc.summary}
                        </p>

                        <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                          {svc.specifications.slice(0, 3).map((spec, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start gap-2 text-xs text-slate-600"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#28b0f0]"
                                aria-hidden="true"
                              />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
                      <a
                        href={`/services/${svc.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateService(svc.slug);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#111923] uppercase transition-colors group-hover:text-[#117eb5]"
                      >
                        <span>View Service Page</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRequestQuote(svc.title)}
                        className="text-xs font-bold text-[#117eb5] hover:text-[#28b0f0] hover:underline"
                      >
                        Get Quote
                      </button>
                    </div>
                  </article>
                ))}

                {/* Free Site Survey & Quotation Card */}
                <article className="flex flex-col justify-between rounded-2xl border border-[#28b0f0]/40 bg-gradient-to-br from-[#13202e] to-[#1a2c3e] p-6 text-white shadow-md">
                  <div>
                    <ShieldCheck
                      className="h-9 w-9 text-[#5ec7f8]"
                      aria-hidden="true"
                    />
                    <span className="mt-4 inline-block text-[10px] font-bold tracking-[0.18em] text-[#5ec7f8] uppercase">
                      Established 1998
                    </span>
                    <h3 className="font-display mt-1 text-3xl font-semibold text-white">
                      Free Roof Survey &amp; Quote
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200">
                      Honest physical roof inspections, clear photographic
                      findings, and fixed itemised quotations across Essex and
                      North London with no obligation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRequestQuote('Quality Roofing')}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#28b0f0] px-4 py-3 text-xs font-bold tracking-[0.12em] text-white uppercase shadow transition-colors hover:bg-[#49bef4]"
                  >
                    <span>Request Free Quote</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              </div>
            </div>
          </section>

          {/* =========================================================
              PROJECT PHOTO GALLERY (12 REAL ARCHITECTURAL PHOTOS + LIGHTBOX)
             ========================================================= */}
          <ProjectGallerySection
            onOpenServicePage={navigateService}
            onOpenGalleryPage={navigateGallery}
            onRequestQuote={(title) => handleRequestQuote(title)}
          />

          {/* =========================================================
              WHY HOMEOWNERS CHOOSE P. MOORE ROOFING LTD + ACCREDITATIONS
             ========================================================= */}
          <section
            className="border-t border-slate-200 bg-[#edf3f9] py-20"
            aria-labelledby="trust-heading"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-10 lg:grid-cols-3">
                <div>
                  <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
                    Established 1998
                  </span>
                  <h2
                    id="trust-heading"
                    className="font-display mt-3 text-4xl font-semibold text-[#111923]"
                  >
                    Reputation Built Roof by Roof
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Established in 1998 as a dedicated roofing contractor and
                    expanded into full residential building, extensions, loft
                    conversions and renovations across Essex and North London.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {COMPANY_INFO.accreditations.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-md border border-[#28b0f0]/35 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#117eb5]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={navigateAbout}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#28b0f0]/50 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#117eb5] uppercase shadow-sm transition-colors hover:bg-[#28b0f0] hover:text-white"
                  >
                    <span>Meet {COMPANY_INFO.founder} &amp; Our Team</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-5 lg:col-span-2">
                  {/* Compact Founder Spotlight Card on Front Page */}
                  <article className="flex flex-col gap-4 rounded-2xl border border-[#28b0f0]/30 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                    <img
                      src="/images/about/founder-perry-moore.webp"
                      alt="Perry Moore, Founder of P. Moore Roofing Ltd"
                      loading="lazy"
                      className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 object-cover object-top shadow-xs sm:h-28 sm:w-28"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold tracking-[0.16em] text-[#117eb5] uppercase">
                            Founder &amp; Managing Director
                          </span>
                          <h3 className="font-display text-2xl font-semibold text-[#111923]">
                            {COMPANY_INFO.founder}
                          </h3>
                        </div>
                        <a
                          href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f8fafd] px-3 py-1 text-xs font-bold text-[#117eb5] transition-colors hover:border-[#28b0f0]"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{COMPANY_INFO.landline}</span>
                        </a>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        Founded {COMPANY_INFO.name} in {COMPANY_INFO.established}.
                        Personally oversees roof surveys, natural slate &amp;
                        leadwork specifications, and honest fixed quotations
                        across {COMPANY_INFO.area}.
                      </p>
                      <button
                        type="button"
                        onClick={navigateAbout}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#117eb5] transition-colors hover:text-[#28b0f0] hover:underline"
                      >
                        <span>Read {COMPANY_INFO.founder}&rsquo;s story &amp; meet the team</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>

                  <div className="grid gap-5 sm:grid-cols-2">
                  {[
                    {
                      icon: Award,
                      title: '25+ Years Experience',
                      text: 'Established in 1998 with decades of hands-on knowledge across period slate roofs, modern extensions, and leadwork.',
                    },
                    {
                      icon: ShieldCheck,
                      title: 'Insured, Guaranteed & Registered',
                      text: 'Full public liability insurance, written guarantees, and Velux, Gas Safe & NIC registered trade professionals.',
                    },
                    {
                      icon: Sparkles,
                      title: 'Tidy, Respectful Sites',
                      text: 'Every property is left clean, weatherproofed daily, and protected from start to final gutter clean-down.',
                    },
                    {
                      icon: CheckCircle2,
                      title: 'Honest No-Obligation Quotes',
                      text: 'Transparent fixed quotations following a thorough physical inspection—supported by verifiable past client references.',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <Icon
                          className="h-6 w-6 text-[#28b0f0]"
                          aria-hidden="true"
                        />
                        <h3 className="mt-3 text-sm font-bold text-[#111923]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {item.text}
                        </p>
                      </div>
                    );
                  })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================
              CLIENT TESTIMONIALS (FROM P. MOORE ROOFING LTD CLIENTS)
             ========================================================= */}
          <section
            className="border-t border-slate-200 bg-white py-20"
            aria-labelledby="testimonials-heading"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
                Customer Quotes
              </span>
              <h2
                id="testimonials-heading"
                className="font-display mt-3 text-4xl font-semibold text-[#111923]"
              >
                Trusted Across Essex &amp; North London
              </h2>

              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {TESTIMONIALS.map((t, i) => (
                  <blockquote
                    key={i}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f8fafd] p-6 shadow-sm"
                  >
                    <p className="text-sm leading-relaxed text-slate-700">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <footer className="mt-5 border-t border-slate-200 pt-4">
                      <div className="text-sm font-bold text-[#111923]">
                        {t.author}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#117eb5]">
                        {t.location} · {t.service}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* =========================================================
              INTERACTIVE LOCATION & SERVICE COVERAGE MAP
             ========================================================= */}
          <LocationMapSection
            onRequestQuoteForArea={() => handleRequestQuote('Quality Roofing')}
          />

          {/* =========================================================
              FREE QUOTE & CONTACT FORM
             ========================================================= */}
          <QuoteSection
            selectedService={preselectedQuoteService}
            onSelectService={setPreselectedQuoteService}
          />
        </main>
      )}

      {/* =========================================================
          P. MOORE ROOFING ASSISTANT CHATBOT
         ========================================================= */}
      <RoofingChatbot
        onInspectHotspot={(id) => handleJumpToRepairStage(id)}
        onLaunchExploded={() => handleJumpToRepairStage()}
        onOpenServicePage={navigateService}
        onRequestQuote={(title) => handleRequestQuote(title)}
        onScrollToMap={() => handleScrollToSection('location-map')}
      />

      {/* =========================================================
          FOOTER
         ========================================================= */}
      <footer className="border-t border-white/10 bg-[#111822] pt-12 pb-24 text-white sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <div className="text-sm font-bold tracking-[0.14em] text-white uppercase">
              P. Moore Roofing Ltd
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Established {COMPANY_INFO.established} · {COMPANY_INFO.address} ·{' '}
              {COMPANY_INFO.landline}
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-slate-300">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateAbout();
              }}
              className="font-semibold text-[#5ec7f8] hover:underline"
            >
              About Us
            </a>
            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                navigateGallery();
              }}
              className="font-semibold text-[#5ec7f8] hover:underline"
            >
              Project Gallery
            </a>
            {SERVICES.map((svc) => (
              <a
                key={svc.slug}
                href={`/services/${svc.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateService(svc.slug);
                }}
                className="hover:text-[#5ec7f8]"
              >
                {svc.title}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
