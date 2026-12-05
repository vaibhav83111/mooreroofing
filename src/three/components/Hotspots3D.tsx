import type React from 'react';
import { Html } from '@react-three/drei';
import { HOTSPOTS, type HotspotId } from '../../data/siteData';

interface Hotspots3DProps {
  activeHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId) => void;
  visible: boolean;
  isMobile: boolean;
  portalRef: React.RefObject<HTMLDivElement | null>;
}

export function Hotspots3D({
  activeHotspot,
  onSelectHotspot,
  visible,
  isMobile,
  portalRef,
}: Hotspots3DProps) {
  if (!visible) return null;

  return (
    <group name="ArchitecturalHotspots">
      {HOTSPOTS.map((hs, index) => {
        const isActive = activeHotspot === hs.id;
        // Hide other pins while inspecting a specific hotspot to keep the detail view clean
        if (activeHotspot && !isActive) return null;

        return (
          <Html
            key={hs.id}
            position={hs.position}
            center
            portal={portalRef as React.RefObject<HTMLElement>}
            zIndexRange={[20, 0]}
          >
            <button
              type="button"
              onClick={() => onSelectHotspot(hs.id)}
              aria-label={`Inspect ${hs.title}: ${hs.description}`}
              aria-pressed={isActive}
              className={`group pointer-events-auto relative flex items-center justify-center rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                isMobile ? 'min-h-[44px] min-w-[44px] p-1.5' : ''
              }`}
            >
              <span
                className={`flex items-center gap-1.5 rounded-full border backdrop-blur-md transition-all duration-300 ${
                  isMobile ? 'h-8 w-8 justify-center p-0' : 'px-2.5 py-1'
                } ${
                  isActive
                    ? 'scale-105 border-[#28b0f0] bg-[#14202e]/95 text-white shadow-[0_8px_28px_rgba(40,176,240,0.35)]'
                    : 'border-white/30 bg-[#141d28]/88 text-[#eef4fa] hover:border-[#28b0f0] hover:bg-[#192636]/95'
                }`}
              >
                {!isMobile && (
                  <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                    {!isActive && (
                      <span className="hotspot-pulse absolute inset-0 rounded-full border border-[#28b0f0]" />
                    )}
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        isActive
                          ? 'bg-[#28b0f0]'
                          : 'bg-white group-hover:bg-[#28b0f0]'
                      }`}
                    />
                  </span>
                )}

                <span className="text-[11px] font-semibold tracking-wide whitespace-nowrap">
                  <span className={isMobile ? 'text-[#5ec7f8]' : 'mr-1 text-[#5ec7f8]'}>
                    0{index + 1}
                  </span>
                  {!isMobile && hs.title}
                </span>
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
