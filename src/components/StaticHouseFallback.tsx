import { HOTSPOTS, type HotspotId } from '../data/siteData';

interface StaticHouseFallbackProps {
  activeHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId) => void;
  reason?: string;
}

export function StaticHouseFallback({
  activeHotspot,
  onSelectHotspot,
  reason,
}: StaticHouseFallbackProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#18222e]"
      role="region"
      aria-label="Architectural view of residential property showcasing P. Moore Roofing Ltd services"
    >
      <img
        src="/images/house-fallback.webp"
        alt="Modern British detached home with dark natural slate pitched roof, brick chimney stack, anthracite fascias, gutters, and contemporary flat-roof extension"
        className="h-full w-full object-cover object-center opacity-95 brightness-110"
        loading="eager"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111822]/85 via-[#111822]/30 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111822]/80 via-transparent to-[#111822]/40"
        aria-hidden="true"
      />

      {/* Interactive Static Hotspot Markers */}
      <div className="absolute inset-0 hidden md:block">
        {HOTSPOTS.map((hs, idx) => {
          const isActive = activeHotspot === hs.id;
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => onSelectHotspot(hs.id)}
              style={{ left: hs.fallbackPos.left, top: hs.fallbackPos.top }}
              aria-label={`Inspect ${hs.title}: ${hs.description}`}
              aria-pressed={isActive}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                isActive
                  ? 'border-[#28b0f0] bg-[#14202e]/95 text-white'
                  : 'border-white/30 bg-[#141d28]/88 text-[#eef4fa] hover:border-[#28b0f0]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isActive ? 'bg-[#28b0f0]' : 'bg-white'
                }`}
              />
              <span>
                <span className="mr-1 text-[#5ec7f8]">0{idx + 1}</span>
                {hs.title}
              </span>
            </button>
          );
        })}
      </div>

      {reason && (
        <div className="sr-only" aria-live="polite">
          Static architectural presentation active: {reason}
        </div>
      )}
    </div>
  );
}
