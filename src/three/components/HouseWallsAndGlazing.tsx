import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HOUSE_DIMS } from '../houseConstants';
import type { HouseTextureBundle } from '../useHouseTextures';
import type { ArchitecturalDetailModels } from '../useArchitecturalDetailsGLB';

interface HouseWallsAndGlazingProps {
  textures: HouseTextureBundle;
  glbDetails: ArchitecturalDetailModels;
}

interface WindowSpec {
  id: string;
  position: [number, number, number];
  size: [number, number];
  rotationY?: number;
  mullions?: number;
  warmIntensity?: number;
  lampOffsetX?: number;
  hasPictureFrame?: boolean;
}

function createWindowInteriorMaterial(warmIntensity: number, lampOffsetX: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uWarmth: { value: warmIntensity },
      uLampX: { value: lampOffsetX },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uWarmth;
      uniform float uLampX;
      varying vec2 vUv;

      void main() {
        // Simulates a real lit room interior in deep evening perspective:
        // darker plaster ceiling at top, warm tungsten lamp glow across lower/middle room
        float dLamp = length(vec2((vUv.x - (0.5 + uLampX)) * 1.15, (vUv.y - 0.34) * 1.4));
        float lampFalloff = exp(-dLamp * 2.75);
        float horizonGlow = smoothstep(0.95, 0.08, vUv.y) * 0.55;
        float ceilingShadow = smoothstep(0.68, 1.0, vUv.y) * 0.65;

        // Subtle interior architectural wall / furniture value variation
        float revealShade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

        vec3 darkInterior = vec3(0.06, 0.045, 0.035);
        vec3 warmWall = vec3(0.76, 0.43, 0.16);
        vec3 lampCore = vec3(1.0, 0.72, 0.34);

        float lightAmt = clamp((lampFalloff * 0.95 + horizonGlow * 0.55) * uWarmth, 0.0, 1.35);
        vec3 col = mix(darkInterior, warmWall, clamp(lightAmt * 0.85, 0.0, 1.0));
        col = mix(col, lampCore, clamp(lampFalloff * uWarmth * 0.75, 0.0, 1.0));
        col *= (0.45 + 0.55 * revealShade) * (1.0 - ceilingShadow * 0.65);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function HouseWallsAndGlazing({
  textures,
  glbDetails,
}: HouseWallsAndGlazingProps) {
  const {
    mainWidth,
    mainDepth,
    mainCenterX,
    mainCenterZ,
    wallHeight,
    bayWidth,
    bayCenterX,
    bayFrontZ,
    bayDepthFromMain,
    porchEavesY,
    porchFrontZ,
  } = HOUSE_DIMS;

  const materials = useMemo(() => {
    const brick = new THREE.MeshStandardMaterial({
      map: textures.brick.map,
      normalMap: textures.brick.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: textures.brick.roughnessMap,
      roughness: 0.94,
      metalness: 0.02,
      color: '#d4c3b6',
    });

    const bayBrickMap = textures.brick.map.clone();
    bayBrickMap.repeat.set(3.1, 7.6);
    bayBrickMap.needsUpdate = true;

    const bayBrickNormal = textures.brick.normalMap.clone();
    bayBrickNormal.repeat.set(3.1, 7.6);
    bayBrickNormal.needsUpdate = true;

    const bayBrickRough = textures.brick.roughnessMap.clone();
    bayBrickRough.repeat.set(3.1, 7.6);
    bayBrickRough.needsUpdate = true;

    const bayBrick = new THREE.MeshStandardMaterial({
      map: bayBrickMap,
      normalMap: bayBrickNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: bayBrickRough,
      roughness: 0.94,
      metalness: 0.02,
      color: '#d4c3b6',
    });

    const stone = new THREE.MeshStandardMaterial({
      map: textures.stone.map,
      normalMap: textures.stone.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: textures.stone.roughnessMap,
      roughness: 0.84,
      metalness: 0.04,
      color: '#a8a196',
    });

    const lintelBrick = new THREE.MeshStandardMaterial({
      color: '#52342b',
      roughness: 0.88,
    });

    const revealShadow = new THREE.MeshStandardMaterial({
      color: '#1b1715',
      roughness: 0.94,
    });

    const frame = new THREE.MeshStandardMaterial({
      color: '#1c2026',
      roughness: 0.36,
      metalness: 0.65,
    });

    const bronzeAccent = new THREE.MeshStandardMaterial({
      color: '#6e5742',
      roughness: 0.3,
      metalness: 0.85,
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: '#7da5c9',
      roughness: 0.03,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 0.95,
      envMapIntensity: 2.6,
      transparent: true,
      opacity: 0.28,
    });

    const interiorWarmHall = new THREE.MeshStandardMaterial({
      color: '#a36b32',
      emissive: '#ffb65c',
      emissiveIntensity: 0.88,
      roughness: 0.86,
    });

    const curtainFabric = new THREE.MeshStandardMaterial({
      color: '#342c26',
      roughness: 0.95,
    });

    const frontDoorAnthracite = new THREE.MeshStandardMaterial({
      color: '#14171c',
      roughness: 0.42,
      metalness: 0.32,
    });

    const artworkFrame = new THREE.MeshStandardMaterial({
      color: '#2b241d',
      roughness: 0.65,
    });

    const artworkCanvas = new THREE.MeshStandardMaterial({
      color: '#cfbeaa',
      emissive: '#f2ba77',
      emissiveIntensity: 0.32,
      roughness: 0.8,
    });

    return {
      brick,
      bayBrickMap,
      bayBrickNormal,
      bayBrickRough,
      bayBrick,
      stone,
      lintelBrick,
      revealShadow,
      frame,
      bronzeAccent,
      glass,
      interiorWarmHall,
      curtainFabric,
      frontDoorAnthracite,
      artworkFrame,
      artworkCanvas,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      materials.bayBrickMap.dispose();
      materials.bayBrickNormal.dispose();
      materials.bayBrickRough.dispose();
      materials.brick.dispose();
      materials.bayBrick.dispose();
      materials.stone.dispose();
      materials.lintelBrick.dispose();
      materials.revealShadow.dispose();
      materials.frame.dispose();
      materials.bronzeAccent.dispose();
      materials.glass.dispose();
      materials.interiorWarmHall.dispose();
      materials.curtainFabric.dispose();
      materials.frontDoorAnthracite.dispose();
      materials.artworkFrame.dispose();
      materials.artworkCanvas.dispose();
    };
  }, [materials]);

  // Windows matching the reference property
  const windows: WindowSpec[] = [
    // Right projecting two-storey bay - Ground Floor (wide 3-light living room with warm lamp & framed art)
    {
      id: 'bay-gf',
      position: [bayCenterX, 1.48, bayFrontZ + 0.02],
      size: [2.05, 1.42],
      mullions: 2,
      warmIntensity: 0.92,
      lampOffsetX: -0.18,
    },
    // Right projecting two-storey bay - First Floor (warm golden amber bedroom glow)
    {
      id: 'bay-ff',
      position: [bayCenterX, 3.85, bayFrontZ + 0.02],
      size: [1.95, 1.38],
      mullions: 2,
      warmIntensity: 1.28,
      lampOffsetX: 0.16,
    },
    // Front ground-floor double window under porch (left of entrance door)
    {
      id: 'front-gf-left',
      position: [-2.05, 1.36, 3.22],
      size: [1.45, 1.26],
      mullions: 1,
      warmIntensity: 0.92,
      lampOffsetX: -0.1,
    },
    // Left flank ground floor window (above extension roof)
    {
      id: 'flank-left-win',
      position: [-3.42, 1.48, 2.3],
      size: [0.85, 1.15],
      rotationY: -Math.PI / 2,
      mullions: 0,
      warmIntensity: 0.88,
      lampOffsetX: 0.0,
    },
    // Rear elevation windows
    {
      id: 'rr-1',
      position: [-1.4, 3.85, -3.22],
      size: [1.8, 1.35],
      rotationY: Math.PI,
      mullions: 2,
      warmIntensity: 0.72,
      lampOffsetX: 0.12,
    },
    {
      id: 'rr-2',
      position: [2.1, 3.85, -3.22],
      size: [1.8, 1.35],
      rotationY: Math.PI,
      mullions: 2,
      warmIntensity: 0.82,
      lampOffsetX: -0.15,
    },
    {
      id: 'rr-3',
      position: [0.4, 1.48, -3.22],
      size: [2.4, 1.6],
      rotationY: Math.PI,
      mullions: 2,
      warmIntensity: 0.95,
      lampOffsetX: 0.0,
    },
  ];

  const bayCenterZ = mainDepth / 2 + bayDepthFromMain / 2;

  return (
    <group name="HouseWallsAndGlazing">
      {/* Main Two-Storey Brick Volume */}
      <mesh
        position={[mainCenterX, wallHeight / 2, mainCenterZ]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[mainWidth, wallHeight, mainDepth]} />
      </mesh>

      {/* Chamfered Stone Plinth Course */}
      <mesh
        position={[mainCenterX, 0.14, mainCenterZ]}
        material={materials.stone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[mainWidth + 0.07, 0.28, mainDepth + 0.07]} />
      </mesh>

      {/* Right Projecting Two-Storey Hipped Bay */}
      <mesh
        position={[bayCenterX, wallHeight / 2, bayCenterZ]}
        material={materials.bayBrick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[bayWidth, wallHeight, bayDepthFromMain]} />
      </mesh>
      <mesh
        position={[bayCenterX, 0.14, bayCenterZ]}
        material={materials.stone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[bayWidth + 0.07, 0.28, bayDepthFromMain + 0.07]} />
      </mesh>

      {/* Front Porch Structural Columns supporting Lean-To Slate Veranda Roof */}
      {[-3.32, 1.22].map((px, idx) => (
        <mesh
          key={idx}
          position={[px, porchEavesY / 2, porchFrontZ - 0.1]}
          material={materials.frame}
          castShadow
        >
          <boxGeometry args={[0.14, porchEavesY, 0.14]} />
        </mesh>
      ))}

      {/* Contemporary Front Entrance Door + Twin Tall Glowing Sidelights (under Porch Roof) */}
      <group position={[0.25, 0, 3.22]}>
        {/* Outer anthracite door surround & deep shadow reveal */}
        <mesh position={[0, 1.15, 0.035]} material={materials.frame} castShadow>
          <boxGeometry args={[1.64, 2.3, 0.1]} />
        </mesh>
        {/* Warm hallway glow behind twin sidelights */}
        <mesh position={[0, 1.15, 0.012]} material={materials.interiorWarmHall}>
          <planeGeometry args={[1.52, 2.18]} />
        </mesh>
        {/* Solid anthracite composite door leaf */}
        <mesh position={[0, 1.13, 0.06]} material={materials.frontDoorAnthracite} castShadow>
          <boxGeometry args={[0.92, 2.16, 0.06]} />
        </mesh>
        {/* Horizontal glazed vision slot near top of door */}
        <mesh position={[0, 1.56, 0.095]} material={materials.interiorWarmHall}>
          <planeGeometry args={[0.14, 0.28]} />
        </mesh>
        {/* Left & Right Tall Sidelight Reflective Glass Panes */}
        {[-0.62, 0.62].map((sx, sIdx) => (
          <mesh key={sIdx} position={[sx, 1.14, 0.065]} material={materials.glass}>
            <boxGeometry args={[0.24, 2.14, 0.02]} />
          </mesh>
        ))}
        {/* Brushed chrome/bronze pull bar & letterbox */}
        <mesh position={[0.3, 1.15, 0.11]} material={materials.bronzeAccent}>
          <cylinderGeometry args={[0.014, 0.014, 0.85, 10]} />
        </mesh>
        <mesh position={[0, 0.96, 0.095]} material={materials.bronzeAccent}>
          <boxGeometry args={[0.24, 0.045, 0.02]} />
        </mesh>

        {/* Warm Porch Wall Lantern + Real Downward PointLight Illuminating Brick & Step */}
        {glbDetails.sconceGeometry && glbDetails.bronzeMaterial && (
          <mesh
            position={[-0.96, 1.65, 0.06]}
            geometry={glbDetails.sconceGeometry}
            material={glbDetails.bronzeMaterial}
          />
        )}
        <mesh position={[-0.96, 1.65, 0.12]}>
          <boxGeometry args={[0.08, 0.14, 0.04]} />
          <meshStandardMaterial color="#fff3dc" emissive="#ffb868" emissiveIntensity={2.8} />
        </mesh>
        <pointLight
          position={[-0.35, 2.05, 0.45]}
          color="#ffc078"
          intensity={3.6}
          distance={5.5}
          decay={2}
        />
        <mesh position={[0, 0.07, 0.65]} material={materials.stone} receiveShadow>
          <boxGeometry args={[4.85, 0.14, 1.4]} />
        </mesh>
      </group>

      {/* Architectural Windows with Brick Reveals, Soldier Headers, Stone Cills & Depth Shaders */}
      {windows.map((win) => (
        <ArchitecturalWindow
          key={win.id}
          spec={win}
          materials={materials}
        />
      ))}

      {/* Subtle Alarm Bell Box on Right Projecting Bay (authentic UK residential detail) */}
      <mesh position={[bayCenterX - 1.18, 4.35, bayFrontZ + 0.04]} material={materials.stone}>
        <boxGeometry args={[0.18, 0.24, 0.07]} />
      </mesh>
    </group>
  );
}

function ArchitecturalWindow({
  spec,
  materials,
}: {
  spec: WindowSpec;
  materials: {
    stone: THREE.MeshStandardMaterial;
    lintelBrick: THREE.MeshStandardMaterial;
    revealShadow: THREE.MeshStandardMaterial;
    frame: THREE.MeshStandardMaterial;
    glass: THREE.MeshPhysicalMaterial;
    curtainFabric: THREE.MeshStandardMaterial;
    artworkFrame: THREE.MeshStandardMaterial;
    artworkCanvas: THREE.MeshStandardMaterial;
  };
}) {
  const [w, h] = spec.size;
  const frameThick = 0.064;
  const mullions = spec.mullions ?? 1;

  const interiorMat = useMemo(
    () =>
      createWindowInteriorMaterial(
        spec.warmIntensity ?? 0.95,
        spec.lampOffsetX ?? 0
      ),
    [spec.warmIntensity, spec.lampOffsetX]
  );

  useEffect(() => () => interiorMat.dispose(), [interiorMat]);

  return (
    <group
      position={spec.position}
      rotation={[0, spec.rotationY ?? 0, 0]}
    >
      {/* Projecting Yorkshire Stone Window Cill */}
      <mesh position={[0, -h / 2 - 0.042, 0.065]} material={materials.stone} castShadow receiveShadow>
        <boxGeometry args={[w + 0.16, 0.08, 0.18]} />
      </mesh>
      {/* Soldier-Course Dark Brick Lintel Header (authentic British masonry detail) */}
      <mesh position={[0, h / 2 + 0.085, 0.025]} material={materials.lintelBrick} castShadow>
        <boxGeometry args={[w + 0.12, 0.16, 0.08]} />
      </mesh>

      {/* Recessed Brick Reveal Shadow Frame */}
      <mesh position={[0, h / 2 - 0.015, 0.03]} material={materials.revealShadow}>
        <boxGeometry args={[w + 0.03, 0.04, 0.09]} />
      </mesh>

      {/* Outer Anthracite Frame Perimeter */}
      <mesh position={[0, h / 2 - frameThick / 2, 0.035]} material={materials.frame} castShadow>
        <boxGeometry args={[w, frameThick, 0.09]} />
      </mesh>
      <mesh position={[0, -h / 2 + frameThick / 2, 0.035]} material={materials.frame} castShadow>
        <boxGeometry args={[w, frameThick, 0.09]} />
      </mesh>
      <mesh position={[-w / 2 + frameThick / 2, 0, 0.035]} material={materials.frame} castShadow>
        <boxGeometry args={[frameThick, h, 0.09]} />
      </mesh>
      <mesh position={[w / 2 - frameThick / 2, 0, 0.035]} material={materials.frame} castShadow>
        <boxGeometry args={[frameThick, h, 0.09]} />
      </mesh>

      {/* Slim Casement Vertical Mullions */}
      {Array.from({ length: mullions }).map((_, i) => {
        const offsetX = ((i + 1) / (mullions + 1) - 0.5) * (w - frameThick * 2);
        return (
          <mesh
            key={i}
            position={[offsetX, 0, 0.04]}
            material={materials.frame}
            castShadow
          >
            <boxGeometry args={[0.044, h - frameThick * 2, 0.085]} />
          </mesh>
        );
      })}

      {/* Depth-Graded Interior Shader (Recessed Tungsten Room Glow) */}
      <mesh position={[0, 0, 0.008]} material={interiorMat}>
        <planeGeometry args={[w - frameThick * 1.4, h - frameThick * 1.4]} />
      </mesh>

      {/* Optional Interior Framed Wall Artwork (visible inside right living-room bay window) */}
      {spec.hasPictureFrame && (
        <group position={[0, 0.08, 0.015]}>
          <mesh material={materials.artworkFrame}>
            <boxGeometry args={[0.42, 0.52, 0.01]} />
          </mesh>
          <mesh position={[0, 0, 0.006]} material={materials.artworkCanvas}>
            <planeGeometry args={[0.34, 0.44]} />
          </mesh>
        </group>
      )}

      {/* Drapery Curtains Framing Interior Window Sides */}
      <mesh position={[-(w - frameThick * 2) * 0.4, 0, 0.018]} material={materials.curtainFabric}>
        <planeGeometry args={[(w - frameThick * 2) * 0.16, h - frameThick * 1.6]} />
      </mesh>
      <mesh position={[(w - frameThick * 2) * 0.4, 0, 0.018]} material={materials.curtainFabric}>
        <planeGeometry args={[(w - frameThick * 2) * 0.16, h - frameThick * 1.6]} />
      </mesh>

      {/* Specular Sky-Reflective Architectural Double Glazing */}
      <mesh position={[0, 0, 0.045]} material={materials.glass}>
        <boxGeometry args={[w - frameThick * 1.4, h - frameThick * 1.4, 0.015]} />
      </mesh>
    </group>
  );
}
