import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { HOUSE_DIMS } from '../houseConstants';
import type { HouseTextureBundle } from '../useHouseTextures';
import { EXPLODED_ROOF_LAYERS } from '../../data/siteData';

interface ExplodedRoofLayersProps {
  textures: HouseTextureBundle;
  isExploded: boolean;
  activeLayerId: string | null;
  onSelectLayer: (layerId: string) => void;
  isMobile: boolean;
  portalRef: React.RefObject<HTMLDivElement | null>;
}

export function ExplodedRoofLayers({
  textures,
  isExploded,
  activeLayerId,
  onSelectLayer,
  isMobile,
  portalRef,
}: ExplodedRoofLayersProps) {
  const {
    mainWidth,
    mainCenterX,
    wallHeight,
    vergeOverhangX,
    roofPitchRad,
    roofHalfSpanZ,
    roofRise,
    ridgeY,
  } = HOUSE_DIMS;

  const totalRoofWidth = mainWidth + vergeOverhangX * 2;
  const slopeLen = Math.hypot(roofHalfSpanZ, roofRise);

  const progressRef = useRef(0);
  const rootGroupRef = useRef<THREE.Group>(null);
  const layerRefs = useRef<Record<string, THREE.Group | null>>({});

  const materials = useMemo(() => {
    const slate = new THREE.MeshStandardMaterial({
      map: textures.slate.map,
      normalMap: textures.slate.normalMap,
      roughness: 0.65,
      metalness: 0.14,
      color: '#343b47',
    });
    const timber = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      normalMap: textures.timber.normalMap,
      roughness: 0.78,
      color: '#c8965d',
    });
    const underlay = new THREE.MeshStandardMaterial({
      color: '#465262',
      roughness: 0.85,
      metalness: 0.06,
      transparent: true,
      opacity: 0.94,
    });
    const rafter = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      normalMap: textures.timber.normalMap,
      roughness: 0.76,
      color: '#aa7c49',
    });
    const framework = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      roughness: 0.82,
      color: '#88633a',
    });

    return { slate, timber, underlay, rafter, framework };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Smoothly animate vertical layer separation
  useFrame((_, delta) => {
    const target = isExploded ? 1 : 0;
    progressRef.current = THREE.MathUtils.damp(
      progressRef.current,
      target,
      4.5,
      delta
    );

    const p = progressRef.current;
    if (rootGroupRef.current) {
      rootGroupRef.current.visible = isExploded || p > 0.015;
    }
    EXPLODED_ROOF_LAYERS.forEach((layer) => {
      const grp = layerRefs.current[layer.id];
      if (grp) {
        const highlightBoost = activeLayerId === layer.id ? 0.18 : 0;
        grp.position.y = p * (layer.liftOffset + highlightBoost);
      }
    });
  });

  // Precompute rafter positions & batten positions
  const rafterCount = isMobile ? 11 : 15;
  const battenCountPerSlope = isMobile ? 9 : 13;

  const rafterPositionsX = useMemo(() => {
    return Array.from({ length: rafterCount }).map((_, i) => {
      const t = i / (rafterCount - 1);
      return mainCenterX - mainWidth / 2 + 0.15 + t * (mainWidth - 0.3);
    });
  }, [rafterCount, mainCenterX, mainWidth]);

  return (
    <group ref={rootGroupRef} name="ExplodedRoofLayers" visible={false}>
      {/* LAYER 5: Supporting Framework (Wall Plates & Ceiling Joists) */}
      <group
        ref={(el) => {
          layerRefs.current['framework'] = el;
        }}
      >
        {/* Front & Rear Wall Plates */}
        {[3.08, -3.08].map((wz, idx) => (
          <mesh
            key={idx}
            position={[mainCenterX, wallHeight + 0.05, wz]}
            material={materials.framework}
            castShadow
          >
            <boxGeometry args={[mainWidth, 0.1, 0.14]} />
          </mesh>
        ))}
        {/* Ceiling Joists spanning front-to-back */}
        {rafterPositionsX.map((rx, idx) => (
          <mesh
            key={idx}
            position={[rx, wallHeight + 0.12, 0]}
            material={materials.framework}
            castShadow
          >
            <boxGeometry args={[0.06, 0.14, 6.24]} />
          </mesh>
        ))}
      </group>

      {/* LAYER 4: Roof Structure (Rafters, Ridge Board & Purlins) */}
      <group
        ref={(el) => {
          layerRefs.current['structure'] = el;
        }}
      >
        {/* Ridge Beam */}
        <mesh
          position={[mainCenterX, ridgeY - 0.06, 0]}
          material={materials.rafter}
          castShadow
        >
          <boxGeometry args={[totalRoofWidth - 0.12, 0.22, 0.07]} />
        </mesh>

        {/* Purlins */}
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[
              mainCenterX,
              wallHeight + roofRise * 0.48,
              side * roofHalfSpanZ * 0.48,
            ]}
            material={materials.rafter}
            castShadow
          >
            <boxGeometry args={[mainWidth + 0.1, 0.14, 0.11]} />
          </mesh>
        ))}

        {/* Engineered Rafter Pairs */}
        {rafterPositionsX.map((rx, idx) => (
          <group key={idx}>
            {[1, -1].map((side) => (
              <mesh
                key={side}
                position={[
                  rx,
                  wallHeight + roofRise / 2 - 0.05,
                  side * (roofHalfSpanZ / 2),
                ]}
                rotation={[side * roofPitchRad, 0, 0]}
                material={materials.rafter}
                castShadow
              >
                <boxGeometry args={[0.055, 0.15, slopeLen]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* LAYER 3: Breathable Waterproof Underlay Membrane */}
      <group
        ref={(el) => {
          layerRefs.current['underlay'] = el;
        }}
      >
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[
              mainCenterX,
              wallHeight + roofRise / 2 + 0.05,
              side * (roofHalfSpanZ / 2),
            ]}
            rotation={[side * roofPitchRad, 0, 0]}
            material={materials.underlay}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[totalRoofWidth - 0.06, 0.018, slopeLen]} />
          </mesh>
        ))}
      </group>

      {/* LAYER 2: Treated Timber Roof Battens */}
      <group
        ref={(el) => {
          layerRefs.current['battens'] = el;
        }}
      >
        {[1, -1].map((side) => (
          <group key={side}>
            {Array.from({ length: battenCountPerSlope }).map((_, bIdx) => {
              const frac = (bIdx + 0.5) / battenCountPerSlope;
              const distFromRidge = (1 - frac) * slopeLen;
              const z = side * distFromRidge * Math.cos(roofPitchRad);
              const y = ridgeY - distFromRidge * Math.sin(roofPitchRad) + 0.09;
              return (
                <mesh
                  key={bIdx}
                  position={[mainCenterX, y, z]}
                  rotation={[side * roofPitchRad, 0, 0]}
                  material={materials.timber}
                  castShadow
                >
                  <boxGeometry args={[totalRoofWidth - 0.06, 0.032, 0.055]} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* LAYER 1: Outer Slate Roof Tiles & Ridge Capping */}
      <group
        ref={(el) => {
          layerRefs.current['tiles'] = el;
        }}
      >
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[
              mainCenterX,
              wallHeight + roofRise / 2 + 0.14,
              side * (roofHalfSpanZ / 2),
            ]}
            rotation={[side * roofPitchRad, 0, 0]}
            material={materials.slate}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[totalRoofWidth, 0.045, slopeLen + 0.06]} />
          </mesh>
        ))}
        {/* Ridge capping */}
        <mesh
          position={[mainCenterX, ridgeY + 0.22, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.slate}
          castShadow
        >
          <cylinderGeometry args={[0.13, 0.13, totalRoofWidth, 12]} />
        </mesh>
      </group>

      {/* Interactive Layer Callout Badges in 3D Space */}
      {isExploded &&
        !isMobile &&
        EXPLODED_ROOF_LAYERS.map((layer) => {
          const isSelected = activeLayerId === layer.id;
          return (
            <Html
              key={layer.id}
              position={[
                mainCenterX - mainWidth / 2 - 0.55,
                ridgeY + layer.liftOffset - 0.4,
                0.8,
              ]}
              center
              portal={portalRef as React.RefObject<HTMLElement>}
              zIndexRange={[25, 0]}
            >
              <button
                type="button"
                onClick={() => onSelectLayer(layer.id)}
                className={`group pointer-events-auto flex items-center gap-2 rounded-full border px-2.5 py-1 text-left text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                  isSelected
                    ? 'border-[#28b0f0] bg-[#152230]/95 text-white shadow-[0_0_20px_rgba(40,176,240,0.35)]'
                    : 'border-white/25 bg-[#131b26]/88 text-[#e4ecf4] hover:border-[#28b0f0]/75 hover:text-white'
                }`}
              >
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-[#0c141d]"
                  style={{ backgroundColor: isSelected ? '#28b0f0' : '#eef4fa' }}
                >
                  {layer.order}
                </span>
                <span>{layer.name}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
}
