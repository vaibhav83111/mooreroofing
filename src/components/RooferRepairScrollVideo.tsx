import { useEffect, useRef } from 'react';
import { ArrowDown, ShieldCheck } from 'lucide-react';

interface RooferRepairScrollVideoProps {
  onRequestQuote: (serviceTitle?: string) => void;
  onExploreServices: () => void;
  jumpStageSignal?: { index: number; nonce: number } | null;
}

export function RooferRepairScrollVideo({
  onRequestQuote,
  onExploreServices,
}: RooferRepairScrollVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
      vid.pause();
      return;
    }

    vid.muted = true;
    void vid.play().catch(() => {
      // Autoplay fallback gracefully handled by poster image
    });
  }, []);

  return (
    <section
      id="repair-showcase"
      aria-label="P. Moore Roofing Hero"
      className="relative flex min-h-[540px] h-[78vh] max-h-[820px] items-center overflow-hidden bg-[#0e151d] text-white sm:min-h-[600px] sm:h-[85vh]"
    >
      {/* Seamless Full-Bleed Ambient Background Video (No Player Chrome or Controls) */}
      <video
        ref={videoRef}
        src="/videos/roofer-repair.mp4"
        poster="/images/gallery/gallery-slate-roof.webp"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Controlled Architectural Gradient Scrims for Clear Text Contrast */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d141d]/90 via-[#0d141d]/55 to-[#0d141d]/35 md:bg-gradient-to-r md:from-[#0d141d]/88 md:via-[#0d141d]/52 md:to-[#0d141d]/18"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0d141d]/75 to-transparent"
        aria-hidden="true"
      />

      {/* Clean Foreground Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#28b0f0]/50 bg-[#121c28]/80 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#5ec7f8] uppercase backdrop-blur-md">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[#28b0f0]"
              aria-hidden="true"
            />
            <span>Established 1998 | Essex &amp; North London</span>
          </p>

          <h1 className="font-display mt-3.5 text-4xl leading-[1.04] font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
            Built to Protect.
            <br />
            <span className="text-[#5ec7f8]">Crafted to Last.</span>
          </h1>

          <p className="mt-3.5 max-w-md text-sm leading-relaxed text-slate-100 sm:mt-4 sm:text-base">
            Expert roofing and building solutions across Essex and North London.
            Quality workmanship backed by over 25 years of hands-on experience.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3.5">
            <button
              type="button"
              onClick={() => onRequestQuote('Quality Roofing')}
              className="min-h-[44px] rounded-lg bg-[#28b0f0] px-3.5 py-3 text-[11px] font-bold tracking-[0.1em] text-white uppercase shadow-lg transition-all hover:bg-[#49bef4] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-6 sm:text-xs sm:tracking-[0.13em]"
            >
              <span className="sm:hidden">Free Quote</span>
              <span className="hidden sm:inline">REQUEST A FREE QUOTE</span>
            </button>
            <button
              type="button"
              onClick={onExploreServices}
              className="min-h-[44px] rounded-lg border border-white/35 bg-[#121c28]/70 px-3.5 py-3 text-[11px] font-bold tracking-[0.1em] text-white uppercase backdrop-blur-md transition-colors hover:border-[#28b0f0] hover:text-[#5ec7f8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] sm:px-6 sm:text-xs sm:tracking-[0.13em]"
            >
              <span className="sm:hidden">Our Services</span>
              <span className="hidden sm:inline">EXPLORE OUR SERVICES</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Down Affordance */}
      <button
        type="button"
        onClick={onExploreServices}
        aria-label="Scroll to roofing and building services"
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#111822]/70 px-3.5 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-[#28b0f0] hover:text-white sm:inline-flex"
      >
        <ArrowDown className="h-3.5 w-3.5 text-[#5ec7f8]" aria-hidden="true" />
        <span>Explore Services</span>
      </button>
    </section>
  );
}
