import { memo, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import type { HotspotId } from '../../data/siteData';
import { useHouseTextures } from '../useHouseTextures';
import { useArchitecturalDetailsGLB } from '../useArchitecturalDetailsGLB';
import { EnvironmentLighting } from './EnvironmentLighting';
import { HouseWallsAndGlazing } from './HouseWallsAndGlazing';
import { PitchedSlateRoof } from './PitchedSlateRoof';
import { ExplodedRoofLayers } from './ExplodedRoofLayers';
import { FlatRoofExtension } from './FlatRoofExtension';
import { ChimneyAndFlashing } from './ChimneyAndFlashing';
import { FasciasAndGutters } from './FasciasAndGutters';
import { LandscapingAndGround } from './LandscapingAndGround';
import { CameraRig } from './CameraRig';
import { Hotspots3D } from './Hotspots3D';

const MemoEnvironmentLighting = memo(EnvironmentLighting);
const MemoHouseWallsAndGlazing = memo(HouseWallsAndGlazing);
const MemoPitchedSlateRoof = memo(PitchedSlateRoof);
const MemoExplodedRoofLayers = memo(ExplodedRoofLayers);
const MemoFlatRoofExtension = memo(FlatRoofExtension);
const MemoChimneyAndFlashing = memo(ChimneyAndFlashing);
const MemoFasciasAndGutters = memo(FasciasAndGutters);
const MemoLandscapingAndGround = memo(LandscapingAndGround);
const MemoHotspots3D = memo(Hotspots3D);

export interface SceneExperienceProps {
  activeHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId) => void;
  isExploded: boolean;
  activeRoofLayer: string | null;
  onSelectRoofLayer: (layerId: string) => void;
  resetSignal: number;
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  recommendedDpr: [number, number];
  onSceneReady: () => void;
  onIntroComplete: () => void;
  onUserInteract?: () => void;
  onContextLost: () => void;
}

function HouseAssembly({
  activeHotspot,
  onSelectHotspot,
  isExploded,
  activeRoofLayer,
  onSelectRoofLayer,
  resetSignal,
  scrollProgressRef,
  isMobile,
  prefersReducedMotion,
  onSceneReady,
  onIntroComplete,
  onUserInteract,
  portalRef,
}: Omit<SceneExperienceProps, 'recommendedDpr' | 'onContextLost'> & {
  portalRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { gl, scene, camera } = useThree();
  const textures = useHouseTextures(isMobile);
  const glbDetails = useArchitecturalDetailsGLB();
  const revealProgressRef = useRef(prefersReducedMotion ? 1 : 0.45);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context disposed during fast unmount
      }
      onSceneReady();
    });
    return () => window.cancelAnimationFrame(id);
  }, [gl, scene, camera, onSceneReady]);

  return (
    <>
      <MemoEnvironmentLighting
        revealProgressRef={revealProgressRef}
        isMobile={isMobile}
      />

      <CameraRig
        activeHotspot={activeHotspot}
        isExploded={isExploded}
        resetSignal={resetSignal}
        scrollProgressRef={scrollProgressRef}
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        revealProgressRef={revealProgressRef}
        onIntroComplete={onIntroComplete}
        onUserInteract={onUserInteract}
      />

      <group name="BritishPropertyScene">
        <MemoHouseWallsAndGlazing textures={textures} glbDetails={glbDetails} />

        <MemoPitchedSlateRoof
          textures={textures}
          isMobile={isMobile}
          visible={!isExploded}
        />
        <MemoExplodedRoofLayers
          textures={textures}
          isExploded={isExploded}
          activeLayerId={activeRoofLayer}
          onSelectLayer={onSelectRoofLayer}
          isMobile={isMobile}
          portalRef={portalRef}
        />

        <MemoFlatRoofExtension textures={textures} />
        <MemoChimneyAndFlashing textures={textures} glbDetails={glbDetails} />
        <MemoFasciasAndGutters />
        <MemoLandscapingAndGround textures={textures} glbDetails={glbDetails} />
      </group>

      <MemoHotspots3D
        activeHotspot={activeHotspot}
        onSelectHotspot={onSelectHotspot}
        visible={!isExploded}
        isMobile={isMobile}
        portalRef={portalRef}
      />
    </>
  );
}

export default function SceneExperience(props: SceneExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const htmlPortalRef = useRef<HTMLDivElement>(null);
  const isUnmountingRef = useRef(false);
  const [dpr, setDpr] = useState<[number, number]>(props.recommendedDpr);
  const [isVisible, setIsVisible] = useState(true);
  const [tabActive, setTabActive] = useState(true);

  useEffect(() => {
    isUnmountingRef.current = false;
    return () => {
      isUnmountingRef.current = true;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(el);

    const onVisibilityChange = () => {
      setTabActive(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const shouldRenderLoop = isVisible && tabActive;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none"
      aria-label="Interactive 3D architectural model of a British residential home showcasing P. Moore Roofing Ltd pitched slate roofing, flat roof extension, fascias, gutters, and chimney leadwork"
    >
      <div
        ref={htmlPortalRef}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      />
      <Canvas
        shadows
        dpr={dpr}
        frameloop={shouldRenderLoop ? 'always' : 'never'}
        camera={{
          fov: props.isMobile ? 52 : 38,
          near: 0.2,
          far: 120,
          position: props.isMobile ? [-7.0, 7.2, 35.0] : [-10.8, 5.6, 17.8],
        }}
        gl={{
          antialias: !props.isMobile,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              if (!isUnmountingRef.current) {
                props.onContextLost();
              }
            },
            false
          );
        }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr([0.85, 1])}
          onIncline={() => setDpr(props.recommendedDpr)}
        />
        <AdaptiveDpr pixelated />
        <Suspense fallback={null}>
          <HouseAssembly
            activeHotspot={props.activeHotspot}
            onSelectHotspot={props.onSelectHotspot}
            isExploded={props.isExploded}
            activeRoofLayer={props.activeRoofLayer}
            onSelectRoofLayer={props.onSelectRoofLayer}
            resetSignal={props.resetSignal}
            scrollProgressRef={props.scrollProgressRef}
            isMobile={props.isMobile}
            prefersReducedMotion={props.prefersReducedMotion}
            onSceneReady={props.onSceneReady}
            onIntroComplete={props.onIntroComplete}
            onUserInteract={props.onUserInteract}
            portalRef={htmlPortalRef}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
