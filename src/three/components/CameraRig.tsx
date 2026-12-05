import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { HOTSPOTS, type HotspotId } from '../../data/siteData';

export interface CameraRigProps {
  activeHotspot: HotspotId | null;
  isExploded: boolean;
  resetSignal: number;
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  revealProgressRef: React.MutableRefObject<number>;
  onIntroComplete: () => void;
  onUserInteract?: () => void;
}

const HERO_DESKTOP = {
  pos: [-11.4, 6.2, 19.8] as [number, number, number],
  target: [-4.4, 3.85, 0.4] as [number, number, number],
};

const HERO_MOBILE = {
  pos: [-7.0, 7.2, 35.0] as [number, number, number],
  target: [-1.5, 0.95, 0.4] as [number, number, number],
};

const EXPLODED_DESKTOP = {
  pos: [-9.8, 11.2, 13.8] as [number, number, number],
  target: [0.3, 5.8, 0.2] as [number, number, number],
};

const EXPLODED_MOBILE = {
  pos: [-11.2, 12.2, 23.2] as [number, number, number],
  target: [0.1, 3.6, 0.2] as [number, number, number],
};

function interpolateScrollPose(t: number, isMobile: boolean) {
  const hero = isMobile ? HERO_MOBILE : HERO_DESKTOP;
  // Stage 1: Upper Hipped Slate Roof & Skylights
  const stageRoof = isMobile
    ? { pos: [-4.2, 9.2, 11.4], target: [0.1, 4.7, 1.2] }
    : { pos: [-3.4, 8.4, 7.6], target: [0.0, 6.1, 1.2] };
  // Stage 2: Left External Chimney Stack & Leadwork
  const stageChimney = isMobile
    ? { pos: [-9.8, 8.8, 9.2], target: [-3.6, 5.6, 0.05] }
    : { pos: [-8.4, 8.4, 5.4], target: [-3.6, 6.8, 0.05] };
  // Stage 3: Fascias, Soffits & Gutters
  const stageRoofline = isMobile
    ? { pos: [-2.8, 5.4, 12.8], target: [-0.8, 3.6, 3.3] }
    : { pos: [-2.6, 5.2, 8.8], target: [-0.8, 4.7, 3.3] };
  // Stage 4: Left Flat Roof Extension & Bi-Fold Kitchen Interior
  const stageExtension = isMobile
    ? { pos: [-9.8, 3.8, 12.6], target: [-5.2, 0.9, 1.2] }
    : { pos: [-9.0, 3.6, 8.6], target: [-5.2, 1.8, 1.2] };
  // Stage 5: Wider elevated exit view
  const wideProperty = isMobile
    ? { pos: [-8.4, 7.2, 26.5], target: [-1.2, 1.3, 0.2] }
    : { pos: [-10.4, 6.8, 16.8], target: [-1.0, 2.8, 0.2] };

  const lerp3 = (
    a: readonly number[],
    b: readonly number[],
    alpha: number
  ): [number, number, number] => [
    THREE.MathUtils.lerp(a[0], b[0], alpha),
    THREE.MathUtils.lerp(a[1], b[1], alpha),
    THREE.MathUtils.lerp(a[2], b[2], alpha),
  ];

  if (t < 0.22) {
    const k = THREE.MathUtils.smoothstep(t, 0, 0.22);
    return {
      pos: lerp3(hero.pos, stageRoof.pos, k),
      target: lerp3(hero.target, stageRoof.target, k),
    };
  }
  if (t < 0.42) {
    const k = THREE.MathUtils.smoothstep(t, 0.22, 0.42);
    return {
      pos: lerp3(stageRoof.pos, stageChimney.pos, k),
      target: lerp3(stageRoof.target, stageChimney.target, k),
    };
  }
  if (t < 0.62) {
    const k = THREE.MathUtils.smoothstep(t, 0.42, 0.62);
    return {
      pos: lerp3(stageChimney.pos, stageRoofline.pos, k),
      target: lerp3(stageChimney.target, stageRoofline.target, k),
    };
  }
  if (t < 0.84) {
    const k = THREE.MathUtils.smoothstep(t, 0.62, 0.84);
    return {
      pos: lerp3(stageRoofline.pos, stageExtension.pos, k),
      target: lerp3(stageRoofline.target, stageExtension.target, k),
    };
  }
  const k = THREE.MathUtils.smoothstep(t, 0.84, 1.0);
  return {
    pos: lerp3(stageExtension.pos, wideProperty.pos, k),
    target: lerp3(stageExtension.target, wideProperty.target, k),
  };
}

export function CameraRig({
  activeHotspot,
  isExploded,
  resetSignal,
  scrollProgressRef,
  isMobile,
  prefersReducedMotion,
  revealProgressRef,
  onIntroComplete,
  onUserInteract,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const introTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const userGrabbedRef = useRef(false);
  const introDoneRef = useRef(false);
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const prevResetRef = useRef(resetSignal);
  const lastScrollRef = useRef(0);

  // Subtle cursor tracking for gentle parallax when idle in hero view
  useEffect(() => {
    if (isMobile || prefersReducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerSmoothRef.current.x = nx;
      pointerSmoothRef.current.y = ny;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isMobile, prefersReducedMotion]);

  // Helper to smoothly animate both camera and orbit target
  const animateTo = (
    pos: readonly number[],
    target: readonly number[],
    duration = 1.15
  ) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Cancel intro if user jumps directly
    if (introTimelineRef.current && !introDoneRef.current) {
      introTimelineRef.current.progress(1);
      introTimelineRef.current.kill();
      revealProgressRef.current = 1;
      introDoneRef.current = true;
      onIntroComplete();
    }

    tweenRef.current?.kill();

    if (prefersReducedMotion || duration <= 0) {
      camera.position.set(pos[0], pos[1], pos[2]);
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
      return;
    }

    const proxy = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    };

    tweenRef.current = gsap.to(proxy, {
      px: pos[0],
      py: pos[1],
      pz: pos[2],
      tx: target[0],
      ty: target[1],
      tz: target[2],
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.set(proxy.px, proxy.py, proxy.pz);
        controls.target.set(proxy.tx, proxy.ty, proxy.tz);
        controls.update();
      },
    });
  };

  // Cinematic 5-Scene Opening Sequence on mount
  useEffect(() => {
    const controls = controlsRef.current;
    const hero = isMobile ? HERO_MOBILE : HERO_DESKTOP;

    if (prefersReducedMotion) {
      revealProgressRef.current = 1;
      camera.position.set(hero.pos[0], hero.pos[1], hero.pos[2]);
      if (controls) {
        controls.target.set(hero.target[0], hero.target[1], hero.target[2]);
        controls.update();
      }
      introDoneRef.current = true;
      onIntroComplete();
      return;
    }

    // Scene 1: Immediately visible front-left twilight approach
    const startPos = isMobile ? [-9.2, 6.2, 20.5] : [-10.8, 5.6, 17.8];
    const startTarget = [-2.0, 3.5, 0.2];
    camera.position.set(startPos[0], startPos[1], startPos[2]);
    if (controls) {
      controls.target.set(startTarget[0], startTarget[1], startTarget[2]);
      controls.update();
    }
    revealProgressRef.current = 0.45;

    const camProxy = {
      px: startPos[0],
      py: startPos[1],
      pz: startPos[2],
      tx: startTarget[0],
      ty: startTarget[1],
      tz: startTarget[2],
      reveal: 0.45,
    };

    const syncCamera = () => {
      revealProgressRef.current = camProxy.reveal;
      camera.position.set(camProxy.px, camProxy.py, camProxy.pz);
      if (controlsRef.current) {
        controlsRef.current.target.set(camProxy.tx, camProxy.ty, camProxy.tz);
        controlsRef.current.update();
      }
    };

    const tl = gsap.timeline({
      onComplete: () => {
        introDoneRef.current = true;
        onIntroComplete();
      },
    });

    // Fast, cinematic 1.75s reveal into the three-quarter hero view
    tl.to(camProxy, {
      px: hero.pos[0] - 0.6,
      py: hero.pos[1] - 0.15,
      pz: hero.pos[2] + 0.8,
      tx: -2.2,
      ty: 3.4,
      tz: 0.3,
      reveal: 0.8,
      duration: 0.85,
      ease: 'power2.inOut',
      onUpdate: syncCamera,
    })
      .to(camProxy, {
        px: hero.pos[0],
        py: hero.pos[1],
        pz: hero.pos[2],
        tx: hero.target[0],
        ty: hero.target[1],
        tz: hero.target[2],
        reveal: 1.0,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: syncCamera,
      });

    introTimelineRef.current = tl;
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Respond to Hotspot selection, Exploded Roof mode, or Reset signal
  useEffect(() => {
    const isReset = prevResetRef.current !== resetSignal;
    prevResetRef.current = resetSignal;

    if (isReset) {
      userGrabbedRef.current = false;
    }

    if (isExploded) {
      userGrabbedRef.current = false;
      const targetPose = isMobile ? EXPLODED_MOBILE : EXPLODED_DESKTOP;
      animateTo(targetPose.pos, targetPose.target, 1.2);
      return;
    }

    if (activeHotspot) {
      userGrabbedRef.current = false;
      const hs = HOTSPOTS.find((h) => h.id === activeHotspot);
      if (hs) {
        const cam = isMobile ? hs.cameraMobile : hs.cameraDesktop;
        animateTo(cam.position, cam.target, 1.15);
        return;
      }
    }

    if (isReset || introDoneRef.current) {
      const hero = isMobile ? HERO_MOBILE : HERO_DESKTOP;
      animateTo(hero.pos, hero.target, 1.1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeHotspot, isExploded, resetSignal, isMobile]);

  // Smooth scroll-linked camera & subtle cursor parallax (reads ref at 60fps with zero React re-renders)
  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls || !introDoneRef.current) return;
    const cam = state.camera;
    const dt = Math.min(delta, 0.05);
    const scrollP = scrollProgressRef.current;

    if (Math.abs(scrollP - lastScrollRef.current) > 0.02) {
      userGrabbedRef.current = false;
      lastScrollRef.current = scrollP;
    }

    if (
      !activeHotspot &&
      !isExploded &&
      !userGrabbedRef.current &&
      !prefersReducedMotion
    ) {
      if (scrollP > 0.015) {
        const pose = interpolateScrollPose(scrollP, isMobile);
        cam.position.set(
          THREE.MathUtils.damp(cam.position.x, pose.pos[0], 4.8, dt),
          THREE.MathUtils.damp(cam.position.y, pose.pos[1], 4.8, dt),
          THREE.MathUtils.damp(cam.position.z, pose.pos[2], 4.8, dt)
        );
        controls.target.set(
          THREE.MathUtils.damp(controls.target.x, pose.target[0], 4.8, dt),
          THREE.MathUtils.damp(controls.target.y, pose.target[1], 4.8, dt),
          THREE.MathUtils.damp(controls.target.z, pose.target[2], 4.8, dt)
        );
      } else if (!isMobile && !tweenRef.current?.isActive()) {
        // Gentle idle cursor parallax in hero pose
        const hero = HERO_DESKTOP;
        const targetX = hero.pos[0] + pointerSmoothRef.current.x * 0.42;
        const targetY = hero.pos[1] - pointerSmoothRef.current.y * 0.24;
        cam.position.set(
          THREE.MathUtils.damp(cam.position.x, targetX, 2.4, dt),
          THREE.MathUtils.damp(cam.position.y, targetY, 2.4, dt),
          cam.position.z
        );
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      enableZoom={false}
      minDistance={4.4}
      maxDistance={isMobile ? 42 : 26}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.06}
      rotateSpeed={0.72}
      zoomSpeed={0.8}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
      onStart={() => {
        userGrabbedRef.current = true;
        tweenRef.current?.kill();
        if (introTimelineRef.current && !introDoneRef.current) {
          introTimelineRef.current.progress(1);
          introTimelineRef.current.kill();
          revealProgressRef.current = 1;
          introDoneRef.current = true;
          onIntroComplete();
        }
        onUserInteract?.();
      }}
    />
  );
}
