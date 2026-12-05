import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  COMPANY_INFO,
  EXPLODED_ROOF_LAYERS,
  HOTSPOTS,
  SCROLL_CHAPTERS,
  SERVICES,
  TESTIMONIALS,
  type HotspotId,
  type ServiceSlug,
} from './data/siteData';
import { getDeviceCapabilities } from './utils/webglSupport';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StaticHouseFallback } from './components/StaticHouseFallback';
import { Navbar } from './components/Navbar';
import { InteractiveControlsBar } from './components/InteractiveControlsBar';
import { ProjectGallerySection } from './components/ProjectGallerySection';
import { GalleryPageView } from './components/GalleryPageView';
import { LocationMapSection } from './components/LocationMapSection';
import { RoofingChatbot } from './components/RoofingChatbot';
import { ServicePageView } from './components/ServicePageView';
import { QuoteSection } from './components/QuoteSection';

const SceneExperience = lazy(
  () => import('./three/components/SceneExperience')
);

type ActiveRoute = 'home' | 'gallery' | ServiceSlug;

function parseRouteFromLocation(): ActiveRoute {
  const path = window.location.pathname;
  if (/^\/gallery\/?$/i.test(path)) {
    return 'gallery';
  }
  const match = path.match(/^\/services\/([a-z0-9-]+)\/?$/i);
  if (match) {
    const slug = match[1] as ServiceSlug;
    if (SERVICES.some((s) => s.slug === slug)) return slug;
  }
  return 'home';
}

export function App() {
  const capabilities = useMemo(() => getDeviceCapabilities(), []);

  const [currentRoute, setCurrentRoute] = useState<ActiveRoute>(() =>
    parseRouteFromLocation()
  );
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>(null);
  const [isExploded, setIsExploded] = useState(false);
  const [activeRoofLayer, setActiveRoofLayer] = useState<string | null>(
    EXPLODED_ROOF_LAYERS[0].id
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const scrollProgressRef = useRef(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [introComplete, setIntroComplete] = useState(
    capabilities.prefersReducedMotion
  );
  const [forceStatic, setForceStatic] = useState(
    !capabilities.hasWebGL || capabilities.isLowPower
  );
  const [preselectedQuoteService, setPreselectedQuoteService] =
    useState('Quality Roofing');
  const [announcement, setAnnouncement] = useState('');

  const showcaseSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Eagerly begin downloading the 3D chunk immediately on mount
    if (capabilities.hasWebGL && !capabilities.isLowPower) {
      void import('./three/components/SceneExperience');
    }
    const onPopState = () => {
      setCurrentRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [capabilities.hasWebGL, capabilities.isLowPower]);

  useEffect(() => {
    if (currentRoute !== 'home') return;
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const el = showcaseSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      const p = scrolled / totalScrollable;
      scrollProgressRef.current = p;

      const nextChapter =
        p < 0.14 ? 0 : p < 0.34 ? 1 : p < 0.54 ? 2 : p < 0.74 ? 3 : 4;
      setActiveChapterIdx((prev) => (prev === nextChapter ? prev : nextChapter));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentRoute]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isExploded) {
          setIsExploded(false);
          setAnnouncement('Returned to full house architectural view.');
        } else if (activeHotspot) {
          setActiveHotspot(null);
          setAnnouncement('Closed hotspot panel and reset view.');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExploded, activeHotspot]);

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
    setSceneReady(false);
    setCurrentRoute('gallery');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  const navigateService = useCallback((slug: ServiceSlug) => {
    const targetUrl = `/services/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setSceneReady(false);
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

  const handleJumpToScrollStage = useCallback((fraction: number) => {
    setActiveHotspot(null);
    setIsExploded(false);
    const el = showcaseSectionRef.current;
    if (!el) return;
    const topOffset = el.getBoundingClientRect().top + window.scrollY;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: topOffset + fraction * totalScrollable,
      behavior: 'smooth',
    });
  }, []);

  const handleSelectHotspot = useCallback((id: HotspotId | null) => {
    setIsExploded(false);
    setActiveHotspot(id);
    if (id) {
      const hs = HOTSPOTS.find((h) => h.id === id);
      if (hs) {
        setAnnouncement(`Camera focused on ${hs.title}. ${hs.description}`);
      }
    } else {
      setAnnouncement('Returned to property overview.');
    }
  }, []);

  const handleToggleExploded = useCallback(() => {
    setActiveHotspot(null);
    setIsExploded((prev) => {
      const next = !prev;
      setAnnouncement(
        next
          ? 'Explore the Roof mode activated. Showing five vertical construction layers.'
          : 'Returned to full house architectural view.'
      );
      return next;
    });
  }, []);

  const handleResetView = useCallback(() => {
    setIsExploded(false);
    setActiveHotspot(null);
    setResetSignal((n) => n + 1);
    setAnnouncement('Reset 3D camera to three-quarter architectural view.');
  }, []);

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

  const handleInspectIn3DFromService = useCallback(
    (hotspotId: HotspotId) => {
      window.history.pushState({}, '', '/');
      setCurrentRoute('home');
      setIsExploded(false);
      setActiveHotspot(hotspotId);
      if (capabilities.hasWebGL && !capabilities.isLowPower) {
        setForceStatic(false);
      }
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    },
    [capabilities.hasWebGL, capabilities.isLowPower]
  );

  const activeChapter = SCROLL_CHAPTERS[activeChapterIdx];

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
        onNavigateService={navigateService}
        onNavigateGallery={navigateGallery}
        onScrollToLocation={() => handleScrollToSection('location-map')}
        onRequestQuote={() => handleRequestQuote()}
      />

      {currentRoute === 'gallery' ? (
        <GalleryPageView
          onBackToHome={navigateHome}
          onInspectIn3D={handleInspectIn3DFromService}
          onOpenServicePage={navigateService}
          onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
        />
      ) : currentRoute !== 'home' ? (
        <ServicePageView
          slug={currentRoute}
          onBackToHome={navigateHome}
          onInspectIn3D={handleInspectIn3DFromService}
          onSelectService={navigateService}
          onOpenGalleryPage={navigateGallery}
          onRequestQuote={(svcTitle) => handleRequestQuote(svcTitle)}
        />
      ) : (
        <main id="main-content">
          {/* =========================================================
              STICKY 3D ARCHITECTURAL SHOWCASE & SCROLL STORYTELLING
             ========================================================= */}
          <section
            ref={showcaseSectionRef}
            aria-label="Interactive 3D Architectural Showcase"
            className="relative h-[340vh] bg-[#18222e] text-white md:h-[420vh]"
          >
            <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#18222e]">
              {!forceStatic && (
                <ErrorBoundary
                  fallback={null}
                >
                  <Suspense fallback={null}>
                    <SceneExperience
                      activeHotspot={activeHotspot}
                      onSelectHotspot={(id) => handleSelectHotspot(id)}
                      isExploded={isExploded}
                      activeRoofLayer={activeRoofLayer}
                      onSelectRoofLayer={setActiveRoofLayer}
                      resetSignal={resetSignal}
                      scrollProgressRef={scrollProgressRef}
                      isMobile={capabilities.isMobile}
                      prefersReducedMotion={capabilities.prefersReducedMotion}
                      recommendedDpr={capabilities.recommendedDpr}
                      onSceneReady={() => setSceneReady(true)}
                      onIntroComplete={() => setIntroComplete(true)}
                      onContextLost={() => {
                        setSceneReady(false);
                        setForceStatic(true);
                      }}
                    />
                  </Suspense>
                </ErrorBoundary>
              )}

              {/* Instant Visual Backdrop: always visible immediately at 0ms until 3D Canvas finishes compiling, or permanently in Lite View */}
              <div
                className={`absolute inset-0 z-10 transition-opacity duration-500 ${
                  forceStatic || !sceneReady
                    ? 'opacity-100'
                    : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!forceStatic && sceneReady}
              >
                <StaticHouseFallback
                  activeHotspot={activeHotspot}
                  onSelectHotspot={(id) => handleSelectHotspot(id)}
                  reason={
                    forceStatic
                      ? 'Lite / static mode'
                      : 'Preparing interactive 3D house'
                  }
                />
              </div>

              {/* Controlled Contrast Scrims (Mobile anchors contrast toward bottom sheet while keeping upper 3D house crystal clear; Desktop keeps left hero contrast) */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#111822]/94 via-[#111822]/65 to-transparent md:inset-y-0 md:right-auto md:h-auto md:w-[54%] md:bg-gradient-to-r md:from-[#111822]/85 md:via-[#111822]/30 md:to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111822]/90 via-[#111822]/45 to-transparent md:h-36"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#111822]/75 to-transparent md:h-20"
                aria-hidden="true"
              />

              {/* HERO BRANDING & HEADLINE (Mobile sits cleanly in lower compact band below 3D house; Desktop stays left hero overlay) */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-[100px] z-20 px-3 transition-all duration-500 sm:px-6 md:top-24 md:bottom-auto lg:px-8 ${
                  activeChapterIdx > 0 || activeHotspot !== null || isExploded
                    ? 'invisible pointer-events-none opacity-0 translate-y-2 md:-translate-y-3 md:translate-y-0'
                    : 'visible opacity-100 translate-y-0'
                }`}
              >
                <div className="mx-auto max-w-7xl">
                  <div className="max-w-lg rounded-xl border border-white/15 bg-[#121a24]/82 p-3 backdrop-blur-md md:rounded-2xl md:border-none md:bg-transparent md:p-0 md:backdrop-blur-none">
                    <p className="inline-flex items-center gap-1.5 rounded-full border border-[#28b0f0]/50 bg-[#14202e]/90 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#5ec7f8] uppercase sm:gap-2 sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.18em]">
                      <ShieldCheck className="h-3 w-3 shrink-0 text-[#28b0f0] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                      <span>Established 1998 | Essex &amp; North London</span>
                    </p>

                    <h1 className="font-display mt-2 text-[25px] leading-[1.06] font-semibold tracking-tight text-white sm:mt-3 sm:text-5xl lg:text-6xl">
                      Built to Protect.{' '}
                      <span className="text-[#5ec7f8] md:block">Crafted to Last.</span>
                    </h1>

                    <p className="mt-1.5 hidden max-w-md text-[11px] leading-snug text-slate-200 min-[400px]:line-clamp-2 sm:mt-4 sm:block sm:text-base sm:leading-relaxed">
                      Expert roofing and building solutions across Essex and
                      North London. Quality workmanship backed by over 25 years
                      of experience.
                    </p>

                    <div className="pointer-events-auto mt-2.5 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                      <button
                        type="button"
                        onClick={() => handleRequestQuote()}
                        className="min-h-[40px] rounded-lg bg-[#28b0f0] px-2.5 py-2 text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow-lg transition-all hover:bg-[#49bef4] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
                      >
                        <span className="sm:hidden">Free Quote</span>
                        <span className="hidden sm:inline">REQUEST A FREE QUOTE</span>
                      </button>
                      <a
                        href="#services-overview"
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById('services-overview')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/35 bg-[#131d29]/85 px-2.5 py-2 text-center text-[10px] font-bold tracking-[0.08em] text-white uppercase backdrop-blur-md transition-colors hover:border-[#28b0f0] hover:text-[#5ec7f8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
                      >
                        <span className="sm:hidden">Our Services</span>
                        <span className="hidden sm:inline">EXPLORE OUR SERVICES</span>
                      </a>
                    </div>

                    {!forceStatic && introComplete && !activeHotspot && !isExploded && (
                      <p className="mt-4 hidden items-center gap-2 text-[11px] font-medium text-slate-200 md:flex">
                        <Compass className="h-3.5 w-3.5 text-[#5ec7f8]" aria-hidden="true" />
                        <span>
                          Drag to orbit · Scroll to tour property · Select any
                          hotspot to inspect
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Interactive Scroll Stage Options Card + Clickable Stage Rail */}
              {activeChapterIdx > 0 && !activeHotspot && !isExploded && (
                <div className="pointer-events-none absolute inset-x-3 bottom-[100px] z-20 sm:inset-x-6 md:top-24 md:bottom-auto lg:left-8 lg:right-8">
                  <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="pointer-events-auto max-w-md rounded-xl border border-[#28b0f0]/40 bg-[#121a24]/92 p-3 shadow-2xl backdrop-blur-xl sm:rounded-2xl sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold tracking-[0.16em] text-[#5ec7f8] uppercase">
                          {activeChapter.eyebrow}
                        </span>
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#28b0f0]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#5ec7f8]">
                          Stage {activeChapterIdx} / 4
                        </span>
                      </div>

                      <h2 className="font-display mt-1 text-xl font-semibold text-white sm:mt-1.5 sm:text-3xl">
                        {activeChapter.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-snug text-slate-200 sm:mt-1.5 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
                        {activeChapter.body}
                      </p>

                      {/* Actionable Options for Current Scroll Stage */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                        {activeChapter.hotspotId && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectHotspot(activeChapter.hotspotId!)
                            }
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#28b0f0] px-3 py-1.5 text-[10px] font-bold tracking-wider text-white uppercase shadow transition-colors hover:bg-[#49bef4] sm:px-3.5 sm:py-2 sm:text-[11px]"
                          >
                            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect Close-Up</span>
                          </button>
                        )}
                        {activeChapter.id === 'roof-detail' && (
                          <button
                            type="button"
                            onClick={handleToggleExploded}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#28b0f0]/60 bg-[#28b0f0]/15 px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#5ec7f8] uppercase transition-colors hover:bg-[#28b0f0] hover:text-white sm:px-3.5 sm:py-2 sm:text-[11px]"
                          >
                            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Explore Roof</span>
                          </button>
                        )}
                        {activeChapter.serviceSlug && (
                          <button
                            type="button"
                            onClick={() =>
                              navigateService(activeChapter.serviceSlug!)
                            }
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/25 bg-white/5 px-2.5 py-1.5 text-[10px] font-semibold text-white transition-colors hover:border-[#28b0f0] hover:text-[#5ec7f8] sm:px-3 sm:py-2 sm:text-[11px]"
                          >
                            <span>{activeChapter.ctaLabel}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Clickable Vertical Scroll Stage Stepper */}
                    <nav
                      aria-label="3D house scroll stages"
                      className="pointer-events-auto hidden flex-col gap-1.5 rounded-xl border border-white/15 bg-[#121a24]/88 p-2 backdrop-blur-xl md:flex"
                    >
                      {SCROLL_CHAPTERS.map((ch, idx) => {
                        const isCurrent = idx === activeChapterIdx;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() =>
                              handleJumpToScrollStage(ch.scrollFraction)
                            }
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-[11px] font-semibold transition-all ${
                              isCurrent
                                ? 'bg-[#28b0f0] text-white shadow'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isCurrent ? 'bg-white' : 'bg-[#5ec7f8]/60'
                              }`}
                            />
                            <span>{ch.stepLabel}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </div>
              )}

              <InteractiveControlsBar
                activeHotspot={activeHotspot}
                onSelectHotspot={handleSelectHotspot}
                isExploded={isExploded}
                onToggleExploded={handleToggleExploded}
                activeRoofLayer={activeRoofLayer}
                onSelectRoofLayer={setActiveRoofLayer}
                onResetView={handleResetView}
                onOpenServicePage={navigateService}
                onRequestQuoteForService={(title) => handleRequestQuote(title)}
                useStaticFallback={forceStatic}
                onToggleFallback={() =>
                  setForceStatic((v) => {
                    if (!v) setSceneReady(false);
                    return !v;
                  })
                }
                canUse3D={capabilities.hasWebGL}
                announcement={announcement}
              />
            </div>
          </section>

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
                  Select any service below to view technical specifications and
                  real project photos, or inspect that exact architectural
                  feature on our 3D house.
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
                        <button
                          type="button"
                          onClick={() => handleInspectIn3DFromService(svc.hotspotId)}
                          className="absolute right-3 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#111923] shadow transition-colors hover:bg-[#28b0f0] hover:text-white"
                        >
                          <Compass className="h-3 w-3" aria-hidden="true" />
                          <span>Inspect 3D</span>
                        </button>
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

                {/* Interactive Roof Cutaway Card */}
                <article className="flex flex-col justify-between rounded-2xl border border-[#28b0f0]/40 bg-gradient-to-br from-[#13202e] to-[#1a2c3e] p-6 text-white shadow-md">
                  <div>
                    <Layers
                      className="h-9 w-9 text-[#5ec7f8]"
                      aria-hidden="true"
                    />
                    <span className="mt-4 inline-block text-[10px] font-bold tracking-[0.18em] text-[#5ec7f8] uppercase">
                      Interactive Cutaway
                    </span>
                    <h3 className="font-display mt-1 text-3xl font-semibold text-white">
                      See Beneath the Slates
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200">
                      Activate our interactive exploded roof view to inspect
                      how slate tiles, treated battens, breathable membrane,
                      rafters, and supporting framework protect your home.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      setIsExploded(true);
                      setActiveHotspot(null);
                    }}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#28b0f0] px-4 py-3 text-xs font-bold tracking-[0.12em] text-white uppercase shadow transition-colors hover:bg-[#49bef4]"
                  >
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>Launch Explore the Roof</span>
                  </button>
                </article>
              </div>
            </div>
          </section>

          {/* =========================================================
              PROJECT PHOTO GALLERY (6 REAL ARCHITECTURAL PHOTOS + LIGHTBOX)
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
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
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
        onInspectHotspot={(id) => handleInspectIn3DFromService(id)}
        onLaunchExploded={() => {
          if (currentRoute !== 'home') {
            window.history.pushState({}, '', '/');
            setCurrentRoute('home');
          }
          setActiveHotspot(null);
          setIsExploded(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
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
