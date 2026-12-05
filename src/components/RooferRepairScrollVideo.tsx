import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Pause,
  Play,
  ShieldCheck,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';

interface VideoChapter {
  id: string;
  order: string;
  title: string;
  shortLabel: string;
  caption: string;
  startFrac: number;
  endFrac: number;
  focusFrac: number;
}

const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'overview',
    order: '01',
    title: 'British Period Property Overview',
    shortLabel: 'Overview',
    caption:
      'Aerial approach to a classic red-brick residential home with pitched Welsh slate roof and triple brick chimneys.',
    startFrac: 0.0,
    endFrac: 0.22,
    focusFrac: 0.06,
  },
  {
    id: 'slate-fitting',
    order: '02',
    title: 'Roofer Fitting Natural Slate',
    shortLabel: 'Fitting',
    caption:
      'Qualified craftsman in full harness positioning and fixing natural dark slate courses over graded timber battens.',
    startFrac: 0.22,
    endFrac: 0.45,
    focusFrac: 0.31,
  },
  {
    id: 'restoration',
    order: '03',
    title: 'Aged vs. Restored Roof Surface',
    shortLabel: 'Restore',
    caption:
      'Side-by-side transformation from weathered, mossy slates to clean, freshly dressed natural slate and ridge work.',
    startFrac: 0.45,
    endFrac: 0.67,
    focusFrac: 0.56,
  },
  {
    id: 'leadwork',
    order: '04',
    title: 'Stepped Leadwork & Roofline',
    shortLabel: 'Lead',
    caption:
      'Close-up craftsmanship on stepped Code 4/5 chimney lead flashing, tight slate courses, and black eaves guttering.',
    startFrac: 0.67,
    endFrac: 0.88,
    focusFrac: 0.77,
  },
  {
    id: 'complete',
    order: '05',
    title: 'Weatherproof Roof Sign-Off',
    shortLabel: 'Done',
    caption:
      'Complete architectural finish built to protect homes across Essex and North London for decades.',
    startFrac: 0.88,
    endFrac: 1.0,
    focusFrac: 0.94,
  },
];

interface RooferRepairScrollVideoProps {
  onRequestQuote: (serviceTitle?: string) => void;
  onExploreServices: () => void;
  jumpStageSignal?: { index: number; nonce: number } | null;
}

function getChapterIndexForProgress(p: number): number {
  for (let i = 0; i < VIDEO_CHAPTERS.length; i++) {
    if (p <= VIDEO_CHAPTERS[i].endFrac) return i;
  }
  return VIDEO_CHAPTERS.length - 1;
}

export function RooferRepairScrollVideo({
  onRequestQuote,
  onExploreServices,
  jumpStageSignal,
}: RooferRepairScrollVideoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const isPlayingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [duration, setDuration] = useState(8);
  const [uiProgress, setUiProgress] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  const syncUi = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    const idx = getChapterIndexForProgress(clamped);
    setUiProgress((prev) => (Math.abs(prev - clamped) > 0.004 ? clamped : prev));
    setActiveChapterIdx((prev) => (prev === idx ? prev : idx));
  }, []);

  // Jump cleanly to a requested video chapter when triggered from service cards, gallery, or chatbot
  useEffect(() => {
    if (!jumpStageSignal) return;
    const clampedIdx = Math.max(
      0,
      Math.min(VIDEO_CHAPTERS.length - 1, jumpStageSignal.index)
    );
    const focusFrac = VIDEO_CHAPTERS[clampedIdx].focusFrac;
    targetProgressRef.current = focusFrac;
    smoothedProgressRef.current = focusFrac;

    const vid = videoRef.current;
    if (vid && vid.duration) {
      vid.currentTime = Math.min(vid.duration - 0.04, focusFrac * vid.duration);
      void vid.play().catch(() => {});
    }

    const id = window.requestAnimationFrame(() => {
      isPlayingRef.current = Boolean(vid && !vid.paused);
      setIsPlaying(Boolean(vid && !vid.paused));
      syncUi(focusFrac);
    });
    return () => window.cancelAnimationFrame(id);
  }, [jumpStageSignal, syncUi]);

  // Map scroll position within the compact showcase section directly to video progress
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      const p = scrolled / totalScrollable;

      if (scrolled > 6) {
        if (isPlayingRef.current) {
          isPlayingRef.current = false;
          setIsPlaying(false);
          videoRef.current?.pause();
        }
        targetProgressRef.current = p;
        syncUi(p);
      } else if (!isPlayingRef.current) {
        targetProgressRef.current = 0;
        syncUi(0);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [syncUi]);

  // Smooth non-blocking RAF seek loop: never stacks seeks while video is decoding
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const vid = videoRef.current;
      if (vid && vid.readyState >= 2 && Number.isFinite(vid.duration) && vid.duration > 0) {
        const dur = vid.duration;
        if (isPlayingRef.current && !vid.paused) {
          const p = Math.min(1, vid.currentTime / dur);
          targetProgressRef.current = p;
          smoothedProgressRef.current = p;
          syncUi(p);
        } else {
          const target = targetProgressRef.current;
          const next =
            smoothedProgressRef.current +
            (target - smoothedProgressRef.current) * 0.28;
          smoothedProgressRef.current = next;

          const desiredTime = Math.min(dur - 0.03, Math.max(0, next * dur));
          if (!vid.seeking && Math.abs(vid.currentTime - desiredTime) > 0.04) {
            vid.currentTime = desiredTime;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [syncUi]);

  const handleTogglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;

    if (vid.paused) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      void vid.play().catch(() => {
        isPlayingRef.current = false;
        setIsPlaying(false);
      });
    } else {
      vid.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const vid = videoRef.current;
    const nextMuted = !isMuted;
    if (vid) vid.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleScrub = (nextVal: number) => {
    const vid = videoRef.current;
    if (vid && !vid.paused) {
      vid.pause();
    }
    isPlayingRef.current = false;
    setIsPlaying(false);
    targetProgressRef.current = nextVal;
    smoothedProgressRef.current = nextVal;
    if (vid && vid.readyState >= 2 && vid.duration > 0 && !vid.seeking) {
      vid.currentTime = Math.min(vid.duration - 0.03, nextVal * vid.duration);
    }
    syncUi(nextVal);
  };

  const handleSelectChapter = (idx: number) => {
    const focusFrac = VIDEO_CHAPTERS[idx].focusFrac;
    handleScrub(focusFrac);
  };

  const activeChapter = VIDEO_CHAPTERS[activeChapterIdx];
  const currentSec = (uiProgress * duration).toFixed(1).padStart(4, '0');
  const totalSec = duration.toFixed(1).padStart(4, '0');

  return (
    <section
      ref={sectionRef}
      id="repair-showcase"
      aria-label="Roofer Repair Scroll Video Showcase"
      className="relative h-[185vh] bg-[#111822] text-white sm:h-[205vh]"
    >
      <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] items-center pt-2.5 pb-14 sm:top-16 sm:min-h-[calc(100vh-4rem)] sm:py-8">
        <div className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-3.5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
            {/* RIGHT ON DESKTOP, TOP ON MOBILE: Real Scroll-Scrubbed MP4 Roofer Video */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a1017] shadow-2xl">
                <div className="relative aspect-video w-full overflow-hidden bg-[#0a1017]">
                  <video
                    ref={videoRef}
                    src="/videos/roofer-repair.mp4"
                    poster="/images/gallery/gallery-slate-roof.webp"
                    preload="auto"
                    muted={isMuted}
                    loop
                    playsInline
                    disablePictureInPicture
                    onLoadedMetadata={(e) => {
                      const dur = e.currentTarget.duration;
                      if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                    }}
                    onLoadedData={() => setVideoReady(true)}
                    className={`h-full w-full object-cover transition-opacity duration-300 ${
                      videoReady ? 'opacity-100' : 'opacity-95'
                    }`}
                  />

                  {/* Subtle Contrast Vignette */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090f17]/82 via-transparent to-[#090f17]/35"
                    aria-hidden="true"
                  />

                  {/* Top Video HUD Badges */}
                  <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 sm:top-4 sm:right-4 sm:left-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#111822]/85 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:px-3">
                      <span className="h-2 w-2 rounded-full bg-[#28b0f0]" />
                      <span>
                        Roofing Showcase · {activeChapter.order} / 0{VIDEO_CHAPTERS.length}
                      </span>
                    </span>
                    <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#111822]/80 px-2.5 py-1 text-[10px] font-medium text-slate-200 backdrop-blur-md sm:inline-flex">
                      <ArrowDown className="h-3 w-3 text-[#5ec7f8]" aria-hidden="true" />
                      <span>Scroll or Play Video</span>
                    </span>
                  </div>

                  {/* Active Stage Caption Inside Video */}
                  <div className="absolute right-2.5 bottom-2.5 left-2.5 sm:right-4 sm:bottom-4 sm:left-4">
                    <div className="rounded-xl border border-white/12 bg-[#111822]/80 px-3 py-2 backdrop-blur-md sm:px-3.5 sm:py-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#5ec7f8]">
                        <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{activeChapter.title}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-200 sm:text-xs">
                        {activeChapter.caption}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Video Transport Controls & 5 Chapter Buttons */}
                <div className="border-t border-white/10 bg-[#121a24] px-3 py-2.5 sm:px-4 sm:py-3">
                  <div className="flex items-center gap-2 sm:gap-3">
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
                        aria-label="Scrub roof repair video timeline"
                        className="h-2 w-full cursor-pointer accent-[#28b0f0]"
                      />
                      <div className="flex items-center justify-between text-[10px] font-medium text-slate-400">
                        <span className="truncate">{activeChapter.title}</span>
                        <span className="shrink-0 pl-2 tabular-nums text-slate-300">
                          00:{currentSec} / 00:{totalSec}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#28b0f0] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-[#5ec7f8]" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* 5 Non-Truncated Stage Buttons */}
                  <div className="mt-2.5 grid grid-cols-5 gap-1">
                    {VIDEO_CHAPTERS.map((ch, idx) => {
                      const active = idx === activeChapterIdx;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handleSelectChapter(idx)}
                          aria-pressed={active}
                          className={`min-h-[34px] rounded-md px-1 py-1 text-center text-[10px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                            active
                              ? 'bg-[#28b0f0] text-white shadow'
                              : 'bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white'
                          }`}
                        >
                          <span className="block text-[9px] opacity-80">{ch.order}</span>
                          <span className="block truncate">{ch.shortLabel}</span>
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
                  Scroll smoothly to watch our roofers strip, fit natural Welsh
                  slate, and finish chimney leadwork—or press play above.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
