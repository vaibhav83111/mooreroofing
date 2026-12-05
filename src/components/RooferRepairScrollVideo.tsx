import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Pause,
  Play,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

interface RepairStage {
  id: string;
  order: string;
  title: string;
  shortLabel: string;
  caption: string;
  src: string;
  panX: number;
  panY: number;
  zoomFrom: number;
  zoomTo: number;
}

const REPAIR_STAGES: RepairStage[] = [
  {
    id: 'strip-survey',
    order: '01',
    title: 'Roof Strip & Survey',
    shortLabel: 'Survey',
    caption:
      'Roofers inspect slipped tiles, decayed battens, and chimney junctions before stripping compromised sections cleanly.',
    src: '/images/repair/repair-01-strip-survey.webp',
    panX: -0.02,
    panY: -0.01,
    zoomFrom: 1.0,
    zoomTo: 1.07,
  },
  {
    id: 'battens-prep',
    order: '02',
    title: 'Membrane & Treated Battens',
    shortLabel: 'Batten',
    caption:
      'Breathable waterproof underlay and BS 5534 graded treated battens are fixed across straight, measured gauge lines.',
    src: '/images/repair/repair-02-battens-prep.webp',
    panX: 0.02,
    panY: 0.01,
    zoomFrom: 1.02,
    zoomTo: 1.08,
  },
  {
    id: 'slate-dressing',
    order: '03',
    title: 'Natural Slate Grading & Dressing',
    shortLabel: 'Slate',
    caption:
      'Skilled slaters sort, hole, and hand-trim replacement Welsh slate on site to match thickness and course line.',
    src: '/images/repair/repair-03-slate-dressing.webp',
    panX: 0.01,
    panY: -0.02,
    zoomFrom: 1.0,
    zoomTo: 1.06,
  },
  {
    id: 'nailing-slates',
    order: '04',
    title: 'Copper-Nailed Slate Fixing',
    shortLabel: 'Fix',
    caption:
      'New slates are individually positioned and copper-nailed neatly into battens over breathable membrane.',
    src: '/images/repair/repair-04-nailing-slates.webp',
    panX: -0.02,
    panY: 0.02,
    zoomFrom: 1.01,
    zoomTo: 1.08,
  },
  {
    id: 'lead-flashing',
    order: '05',
    title: 'Stepped Code 4/5 Leadwork',
    shortLabel: 'Lead',
    caption:
      'Chimney stacks and valley junctions are waterproofed with freshly dressed stepped lead flashing and mortar pointing.',
    src: '/images/repair/repair-05-lead-flashing.webp',
    panX: 0.02,
    panY: -0.01,
    zoomFrom: 1.0,
    zoomTo: 1.06,
  },
  {
    id: 'completed-roof',
    order: '06',
    title: 'Completed Weatherproof Roof',
    shortLabel: 'Done',
    caption:
      'Ventilated dry-ridge capping fitted, gutters cleared, and roof inspected for decades of Essex & London protection.',
    src: '/images/repair/repair-06-completed-roof.webp',
    panX: 0.0,
    panY: 0.0,
    zoomFrom: 1.02,
    zoomTo: 1.0,
  },
];

const REEL_DURATION_SEC = 15;

interface RooferRepairScrollVideoProps {
  onRequestQuote: (serviceTitle?: string) => void;
  onExploreServices: () => void;
  jumpStageSignal?: { index: number; nonce: number } | null;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  zoom: number,
  panX: number,
  panY: number,
  alpha: number
) {
  if (!img.complete || img.naturalWidth === 0 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasW / canvasH;
  let drawW = canvasW;
  let drawH = canvasH;

  if (imgRatio > canvasRatio) {
    drawH = canvasH * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = canvasW * zoom;
    drawH = drawW / imgRatio;
  }

  const offsetX = (canvasW - drawW) * 0.5 + panX * canvasW;
  const offsetY = (canvasH - drawH) * 0.5 + panY * canvasH;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

export function RooferRepairScrollVideo({
  onRequestQuote,
  onExploreServices,
  jumpStageSignal,
}: RooferRepairScrollVideoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);

  const targetProgressRef = useRef(0);
  const renderedProgressRef = useRef(0);
  const isPlayingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [uiProgress, setUiProgress] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [framesDecoded, setFramesDecoded] = useState(false);

  const syncUiFromProgress = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    const idx = Math.min(
      REPAIR_STAGES.length - 1,
      Math.floor(clamped * REPAIR_STAGES.length)
    );
    setUiProgress((prev) => (Math.abs(prev - clamped) > 0.004 ? clamped : prev));
    setActiveStageIdx((prev) => (prev === idx ? prev : idx));
  }, []);

  // Jump cleanly to a requested stage when triggered from other sections/chatbot
  useEffect(() => {
    if (!jumpStageSignal) return;
    const clampedIdx = Math.max(
      0,
      Math.min(REPAIR_STAGES.length - 1, jumpStageSignal.index)
    );
    const targetP = (clampedIdx + 0.15) / REPAIR_STAGES.length;
    targetProgressRef.current = targetP;
    isPlayingRef.current = true;
    const id = window.requestAnimationFrame(() => {
      setIsPlaying(true);
      syncUiFromProgress(targetP);
    });
    return () => window.cancelAnimationFrame(id);
  }, [jumpStageSignal, syncUiFromProgress]);

  // Preload all 6 roofer repair frames for tear-free canvas scrubbing
  useEffect(() => {
    let mounted = true;
    const imgs: HTMLImageElement[] = REPAIR_STAGES.map((stage) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = stage.src;
      return img;
    });
    loadedImagesRef.current = imgs;

    Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              resolve();
            } else {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }
          })
      )
    ).then(() => {
      if (mounted) setFramesDecoded(true);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Scroll listener maps page scroll progress smoothly to video timeline [0..1]
  useEffect(() => {
    const updateFromScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      const p = scrolled / totalScrollable;

      if (!isPlayingRef.current || scrolled > 8) {
        if (scrolled > 8 && isPlayingRef.current) {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
        targetProgressRef.current = p;
        syncUiFromProgress(p);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateFromScroll);
  }, [syncUiFromProgress]);

  // Smooth 60fps Canvas Compositor (interpolates scroll/play progress + Ken Burns pan + optical cross-dissolve)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const renderLoop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isPlayingRef.current) {
        let next = targetProgressRef.current + dt / REEL_DURATION_SEC;
        if (next >= 1) next = 0;
        targetProgressRef.current = next;
        syncUiFromProgress(next);
      }

      const target = targetProgressRef.current;
      const current = renderedProgressRef.current;
      const smoothed = reducedMotion
        ? target
        : current + (target - current) * Math.min(1, dt * 11);
      renderedProgressRef.current = smoothed;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const imgs = loadedImagesRef.current;

      if (canvas && ctx && imgs.length === REPAIR_STAGES.length) {
        const w = canvas.width;
        const h = canvas.height;
        const segCount = REPAIR_STAGES.length - 1;
        const scaled = smoothed * segCount;
        const idxA = Math.min(segCount - 1, Math.floor(scaled));
        const idxB = Math.min(REPAIR_STAGES.length - 1, idxA + 1);
        const localT = scaled - idxA;

        // Smooth video cross-dissolve across the last 35% of each stage segment
        const dissolve =
          localT < 0.65 ? 0 : (localT - 0.65) / 0.35;
        const smoothDissolve = dissolve * dissolve * (3 - 2 * dissolve);

        const stageA = REPAIR_STAGES[idxA];
        const stageB = REPAIR_STAGES[idxB];

        ctx.clearRect(0, 0, w, h);

        const zoomA = reducedMotion
          ? 1.02
          : stageA.zoomFrom + (stageA.zoomTo - stageA.zoomFrom) * localT;
        const zoomB = reducedMotion
          ? 1.02
          : stageB.zoomFrom + (stageB.zoomTo - stageB.zoomFrom) * smoothDissolve * 0.25;

        drawCoverImage(
          ctx,
          imgs[idxA],
          w,
          h,
          zoomA,
          reducedMotion ? 0 : stageA.panX * localT,
          reducedMotion ? 0 : stageA.panY * localT,
          1
        );

        if (smoothDissolve > 0.002 && idxB !== idxA) {
          drawCoverImage(
            ctx,
            imgs[idxB],
            w,
            h,
            zoomB,
            0,
            0,
            smoothDissolve
          );
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [syncUiFromProgress]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      isPlayingRef.current = next;
      return next;
    });
  };

  const handleScrub = (nextVal: number) => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    targetProgressRef.current = nextVal;
    syncUiFromProgress(nextVal);
  };

  const handleSelectStage = (idx: number) => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    const p =
      REPAIR_STAGES.length > 1
        ? idx / (REPAIR_STAGES.length - 1)
        : 0;
    targetProgressRef.current = p;
    syncUiFromProgress(p);
  };

  const activeStage = REPAIR_STAGES[activeStageIdx];
  const elapsedSec = (uiProgress * REEL_DURATION_SEC).toFixed(1).padStart(4, '0');

  return (
    <section
      ref={sectionRef}
      id="repair-showcase"
      aria-label="Roofer Repair Scroll Video Showcase"
      className="relative h-[195vh] bg-[#111822] text-white sm:h-[215vh]"
    >
      <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] items-center pt-2.5 pb-14 sm:top-16 sm:min-h-[calc(100vh-4rem)] sm:py-8">
        <div className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-3.5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
            {/* RIGHT ON DESKTOP, TOP ON MOBILE: Small Scroll-Scrubbed Roofer Repair Video */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a1017] shadow-2xl">
                {/* Video Stage Header Overlay */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#0a1017]">
                  {/* Zero-flash initial image until all 6 WebP video frames finish decoding */}
                  {!framesDecoded && (
                    <img
                      src={REPAIR_STAGES[0].src}
                      alt="Skilled P. Moore Roofing slater repairing roof tiles and lead flashing"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <canvas
                    ref={canvasRef}
                    width={1280}
                    height={720}
                    aria-label={`Scroll video stage ${activeStage.order}: ${activeStage.title}`}
                    className={`h-full w-full object-cover transition-opacity duration-300 ${
                      framesDecoded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {/* Subtle Architectural Gradient Vignette */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090f17]/88 via-transparent to-[#090f17]/40"
                    aria-hidden="true"
                  />

                  {/* Live Video Badge */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 sm:top-4 sm:left-4 sm:right-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#111822]/85 px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-white uppercase backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-[#28b0f0]" />
                      <span>
                        Roof Repair Reel · {activeStage.order} / 0{REPAIR_STAGES.length}
                      </span>
                    </span>
                    <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#111822]/80 px-2.5 py-1 text-[10px] font-medium text-slate-200 backdrop-blur-md sm:inline-flex">
                      <ArrowDown className="h-3 w-3 text-[#5ec7f8]" aria-hidden="true" />
                      <span>Scroll or Scrub Video</span>
                    </span>
                  </div>

                  {/* Active Stage Caption Inside Video */}
                  <div className="absolute right-3 bottom-3 left-3 sm:right-4 sm:bottom-4 sm:left-4">
                    <div className="rounded-xl border border-white/12 bg-[#111822]/82 px-3.5 py-2.5 backdrop-blur-md">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#5ec7f8]">
                        <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{activeStage.title}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-200 sm:text-xs">
                        {activeStage.caption}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Integrated Video Transport Scrubber & Step Chapters */}
                <div className="border-t border-white/10 bg-[#121a24] px-3 py-2.5 sm:px-4 sm:py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause roof repair video' : 'Play roof repair video'}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#28b0f0] text-white shadow transition-colors hover:bg-[#49bef4] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.002}
                        value={uiProgress}
                        onChange={(e) => handleScrub(parseFloat(e.target.value))}
                        aria-label="Scrub through roofer repair video stages"
                        className="h-2 w-full cursor-pointer accent-[#28b0f0]"
                      />
                      <div className="flex items-center justify-between text-[10px] font-medium text-slate-400">
                        <span>{activeStage.title}</span>
                        <span className="tabular-nums text-slate-300">
                          00:{elapsedSec} / 00:{REEL_DURATION_SEC}.0
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick 6-Stage Repair Selector */}
                  <div className="mt-2.5 grid grid-cols-6 gap-1">
                    {REPAIR_STAGES.map((st, idx) => {
                      const active = idx === activeStageIdx;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleSelectStage(idx)}
                          aria-pressed={active}
                          className={`min-h-[34px] rounded-md px-1 py-1 text-center text-[10px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                            active
                              ? 'bg-[#28b0f0] text-white shadow'
                              : 'bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white'
                          }`}
                        >
                          <span className="block text-[9px] opacity-80">{st.order}</span>
                          <span className="block truncate">{st.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* LEFT ON DESKTOP, BOTTOM ON MOBILE: Hero Text & Lead-Gen CTAs */}
            <div className="order-2 lg:order-1 lg:col-span-5">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#28b0f0]/50 bg-[#14202e] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#5ec7f8] uppercase">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#28b0f0]" aria-hidden="true" />
                <span>Established 1998 | Essex &amp; North London</span>
              </p>

              <h1 className="font-display mt-2 text-[28px] leading-[1.06] font-semibold tracking-tight text-white sm:mt-3 sm:text-5xl lg:text-[54px]">
                Built to Protect.
                <br />
                <span className="text-[#5ec7f8]">Crafted to Last.</span>
              </h1>

              <p className="mt-2 max-w-md text-xs leading-snug text-slate-300 sm:mt-4 sm:text-base sm:leading-relaxed">
                Expert roofing and building solutions across Essex and North
                London. Quality workmanship backed by over 25 years of hands-on
                experience.
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={() => onRequestQuote('Quality Roofing')}
                  className="min-h-[42px] rounded-lg bg-[#28b0f0] px-3 py-2.5 text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow-lg transition-all hover:bg-[#49bef4] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:min-h-[44px] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.12em]"
                >
                  <span className="sm:hidden">Free Quote</span>
                  <span className="hidden sm:inline">REQUEST A FREE QUOTE</span>
                </button>
                <button
                  type="button"
                  onClick={onExploreServices}
                  className="min-h-[42px] rounded-lg border border-white/30 bg-[#131d29] px-3 py-2.5 text-[10px] font-bold tracking-[0.08em] text-white uppercase transition-colors hover:border-[#28b0f0] hover:text-[#5ec7f8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] sm:min-h-[44px] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.12em]"
                >
                  <span className="sm:hidden">Our Services</span>
                  <span className="hidden sm:inline">EXPLORE OUR SERVICES</span>
                </button>
              </div>

              <div className="mt-5 hidden items-center gap-3 border-t border-white/10 pt-4 text-xs text-slate-400 lg:flex">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#28b0f0]/40 bg-[#172230] text-[#5ec7f8]">
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>
                  Scroll smoothly to scrub through our step-by-step slate &amp;
                  leadwork repair reel, then continue into our services &amp; gallery.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
