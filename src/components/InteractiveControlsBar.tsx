import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Layers,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  EXPLODED_ROOF_LAYERS,
  HOTSPOTS,
  type HotspotId,
  type ServiceSlug,
} from '../data/siteData';

interface InteractiveControlsBarProps {
  activeHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId | null) => void;
  isExploded: boolean;
  onToggleExploded: () => void;
  activeRoofLayer: string | null;
  onSelectRoofLayer: (layerId: string) => void;
  onResetView: () => void;
  onOpenServicePage: (slug: ServiceSlug) => void;
  onRequestQuoteForService: (serviceTitle: string) => void;
  useStaticFallback: boolean;
  onToggleFallback: () => void;
  canUse3D: boolean;
  announcement: string;
}

export function InteractiveControlsBar({
  activeHotspot,
  onSelectHotspot,
  isExploded,
  onToggleExploded,
  activeRoofLayer,
  onSelectRoofLayer,
  onResetView,
  onOpenServicePage,
  onRequestQuoteForService,
  useStaticFallback,
  onToggleFallback,
  canUse3D,
  announcement,
}: InteractiveControlsBarProps) {
  const selectedHotspot = HOTSPOTS.find((h) => h.id === activeHotspot) ?? null;
  const selectedLayer =
    EXPLODED_ROOF_LAYERS.find((l) => l.id === activeRoofLayer) ??
    EXPLODED_ROOF_LAYERS[0];

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Unified Bottom Stack: Info/Cutaway Card sits strictly ABOVE the Control Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col gap-2.5 px-3 pb-3 sm:px-6 sm:pb-5">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-end gap-2.5">
          {/* Active Hotspot Detail Card (Clean Bright Architectural Card) */}
          {selectedHotspot && !isExploded && (
            <aside
              aria-label={`${selectedHotspot.title} details`}
              className="pointer-events-auto max-h-[calc(100vh-225px)] w-full overflow-y-auto rounded-xl border border-[#28b0f0]/40 bg-white/96 p-4 text-[#16202b] shadow-2xl backdrop-blur-xl sm:w-[375px] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block text-[10px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
                    {selectedHotspot.badge}
                  </span>
                  <h3 className="font-display mt-0.5 text-2xl font-semibold text-[#111923]">
                    {selectedHotspot.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectHotspot(null)}
                  aria-label={`Close ${selectedHotspot.title} details`}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {selectedHotspot.description}
              </p>

              <ul className="mt-3 space-y-1.5 border-t border-slate-200 pt-3">
                {selectedHotspot.highlights.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-slate-600"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#28b0f0]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onRequestQuoteForService(selectedHotspot.title)}
                  className="w-full rounded-lg bg-[#28b0f0] px-4 py-2.5 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-sm transition-colors hover:bg-[#1a96d1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111923]"
                >
                  {selectedHotspot.ctaLabel}
                </button>
                <a
                  href={`/services/${selectedHotspot.serviceSlug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenServicePage(selectedHotspot.serviceSlug);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#16202b] transition-colors hover:border-[#28b0f0] hover:text-[#117eb5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                >
                  <span>{selectedHotspot.serviceLinkLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </aside>
          )}

          {/* Exploded Roof Exploration Mode Panel */}
          {isExploded && (
            <aside
              aria-label="Roof construction layers breakdown"
              className="pointer-events-auto max-h-[calc(100vh-225px)] w-full overflow-y-auto rounded-xl border border-[#28b0f0]/40 bg-white/96 p-4 text-[#16202b] shadow-2xl backdrop-blur-xl sm:w-[390px] sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
                    Technical Roof Cutaway
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-[#111923]">
                    Roof Construction Layers
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onToggleExploded}
                  className="shrink-0 rounded-lg border border-[#28b0f0] bg-[#28b0f0]/10 px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#117eb5] uppercase transition-colors hover:bg-[#28b0f0] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                >
                  Return to Full House
                </button>
              </div>

              <div className="mt-3 space-y-1.5" role="list" aria-label="Roof layers">
                {EXPLODED_ROOF_LAYERS.map((layer) => {
                  const isSelected = selectedLayer.id === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => onSelectRoofLayer(layer.id)}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                        isSelected
                          ? 'border-[#28b0f0] bg-[#28b0f0]/10 text-[#111923]'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{
                          backgroundColor: isSelected ? '#28b0f0' : '#475569',
                        }}
                      >
                        {layer.order}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{layer.name}</span>
                          <span className="text-[10px] text-slate-500">
                            {layer.subtitle}
                          </span>
                        </div>
                        {isSelected && (
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                            {layer.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-[11px] leading-snug text-slate-600">
                <strong className="font-semibold text-slate-900">Note:</strong>{' '}
                Illustrative educational visualisation only. It does not claim to
                represent the exact construction specification of every P. Moore
                Roofing installation.
              </p>
            </aside>
          )}

          {/* Bottom Interactive Dock (reserves bottom-right clearance for the floating Chatbot launcher) */}
          <div className="flex w-full flex-col items-stretch justify-between gap-2 pr-14 sm:pr-32 lg:flex-row lg:items-center">
            {/* Hotspot Quick-Select Toolbar */}
            <div
              className="pointer-events-auto no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl border border-white/20 bg-[#121a24]/92 p-1.5 shadow-xl backdrop-blur-xl"
              role="toolbar"
              aria-label="Inspect property architectural features"
            >
              {HOTSPOTS.map((hs, idx) => {
                const active = !isExploded && activeHotspot === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => onSelectHotspot(active ? null : hs.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] xl:px-3 ${
                      active
                        ? 'bg-[#28b0f0] text-white shadow'
                        : 'text-slate-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      className={`mr-1.5 ${
                        active ? 'text-white/90' : 'text-[#5ec7f8]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    {hs.title}
                  </button>
                );
              })}
            </div>

            {/* Primary 3D Mode Controls */}
            <div className="pointer-events-auto flex shrink-0 flex-wrap items-center justify-start gap-2 sm:justify-end">
              {!useStaticFallback && (
                <button
                  type="button"
                  onClick={onToggleExploded}
                  aria-pressed={isExploded}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold tracking-wider uppercase shadow-xl backdrop-blur-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                    isExploded
                      ? 'border-[#28b0f0] bg-[#28b0f0] text-white'
                      : 'border-[#28b0f0]/75 bg-[#121a24]/92 text-white hover:bg-[#28b0f0]'
                  }`}
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isExploded ? 'Return to Full House' : 'Explore the Roof'}
                  </span>
                </button>
              )}

              {!useStaticFallback && (
                <button
                  type="button"
                  onClick={onResetView}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-[#121a24]/92 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-xl transition-colors hover:border-[#28b0f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                  aria-label="Reset 3D camera view"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#5ec7f8]" aria-hidden="true" />
                  <span>Reset View</span>
                </button>
              )}

              {canUse3D && (
                <button
                  type="button"
                  onClick={onToggleFallback}
                  aria-pressed={useStaticFallback}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-[#121a24]/90 px-3 py-2 text-[11px] font-medium text-slate-200 shadow-xl backdrop-blur-xl transition-colors hover:border-[#28b0f0] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                  title={
                    useStaticFallback
                      ? 'Switch to interactive 3D house'
                      : 'Switch to lightweight static architectural view'
                  }
                >
                  <Eye className="h-3.5 w-3.5 text-[#5ec7f8]" aria-hidden="true" />
                  <span>{useStaticFallback ? 'Enable 3D' : 'Lite View'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
