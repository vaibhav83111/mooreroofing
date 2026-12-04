import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface EnvironmentLightingProps {
  revealProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}

export function EnvironmentLighting({
  revealProgressRef,
  isMobile,
}: EnvironmentLightingProps) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const roofSpotRef = useRef<THREE.SpotLight>(null);

  // Photorealistic British overcast blue-hour twilight sky dome with cloud strata
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#131b25') },
        uMidColor: { value: new THREE.Color('#222e3d') },
        uHorizonColor: { value: new THREE.Color('#3e4e62') },
        uGroundColor: { value: new THREE.Color('#121820') },
        uSunDir: { value: new THREE.Vector3(-0.55, 0.18, 0.72).normalize() },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbmCloud(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise2(p);
            p *= 2.04;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          vec3 col;
          if (h >= 0.0) {
            float t1 = smoothstep(0.0, 0.22, h);
            float t2 = smoothstep(0.16, 0.75, h);
            col = mix(uHorizonColor, uMidColor, t1);
            col = mix(col, uTopColor, t2);

            // Soft British dusk cloud strata projected on sky dome
            vec2 cloudUv = dir.xz / (h + 0.16) * 1.45;
            float clouds = fbmCloud(cloudUv + vec2(1.4, -0.8));
            float wisps = smoothstep(0.38, 0.78, clouds) * smoothstep(0.0, 0.14, h);
            vec3 cloudCol = mix(vec3(0.11, 0.15, 0.21), vec3(0.32, 0.39, 0.48), clouds);
            col = mix(col, cloudCol, wisps * 0.46);

            float sunGlow = pow(max(dot(dir, uSunDir), 0.0), 8.0) * 0.18;
            col += vec3(0.95, 0.80, 0.65) * sunGlow;
          } else {
            col = mix(uHorizonColor * 0.45, uGroundColor, smoothstep(0.0, -0.25, h));
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => () => skyMaterial.dispose(), [skyMaterial]);

  useFrame(() => {
    const p = revealProgressRef.current;

    const roofReveal = THREE.MathUtils.smoothstep(p, 0.25, 0.78);
    const fullReveal = THREE.MathUtils.smoothstep(p, 0.4, 0.96);

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 1.0 + fullReveal * 0.7;
    }
    if (roofSpotRef.current) {
      roofSpotRef.current.intensity = 12 + roofReveal * 24;
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = 1.15 + fullReveal * 1.65;
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = 0.55 + fullReveal * 0.55;
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = 0.55 + fullReveal * 0.45;
    }
  });

  const shadowMapSize = isMobile ? 1024 : 2048;

  return (
    <>
      <color attach="background" args={['#18222e']} />
      <fog attach="fog" args={['#243140', 30, 82]} />

      {/* Atmospheric Overcast British Twilight Cloud Dome */}
      <mesh material={skyMaterial} renderOrder={-1}>
        <sphereGeometry args={[72, 32, 20]} />
      </mesh>

      {/* Baked Contact Ambient Occlusion Under Walls, Hedges, Steps & Driveway */}
      <ContactShadows
        position={[0, 0.014, 0.5]}
        opacity={0.58}
        scale={32}
        blur={2.1}
        far={5.5}
        resolution={isMobile ? 256 : 512}
        frames={1}
        color="#090c11"
      />

      <Environment resolution={128} frames={1} environmentIntensity={1.15}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#c8dff7"
          scale={[26, 10, 1]}
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.7}
          color="#fae7cf"
          scale={[16, 8, 1]}
          position={[16, 7, 14]}
          target={[0, 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#9abce0"
          scale={[18, 7, 1]}
          position={[-14, 5, -10]}
          target={[0, 3, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#e2edf8"
          scale={6}
          position={[-8, 10, 10]}
          target={[0, 4, 0]}
        />
      </Environment>

      <hemisphereLight
        ref={hemiRef}
        color="#b8d0ea"
        groundColor="#26221d"
        intensity={0.95}
      />

      <directionalLight
        ref={keyLightRef}
        position={[-12, 14, 11]}
        intensity={2.5}
        color="#ffe2bd"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-camera-near={2}
        shadow-camera-far={42}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={12}
        shadow-camera-bottom={-10}
      />

      <directionalLight
        ref={fillLightRef}
        position={[12, 9, 8]}
        intensity={1.0}
        color="#96badf"
      />

      <directionalLight
        ref={rimLightRef}
        position={[-8, 9, -13]}
        intensity={1.5}
        color="#cedfed"
      />

      <spotLight
        ref={roofSpotRef}
        position={[3.5, 13, 6]}
        angle={0.58}
        penumbra={0.85}
        intensity={34}
        distance={28}
        decay={1.35}
        color="#fff0db"
      />
    </>
  );
}
