import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HOUSE_DIMS } from '../houseConstants';
import type { HouseTextureBundle } from '../useHouseTextures';

interface PitchedSlateRoofProps {
  textures: HouseTextureBundle;
  isMobile: boolean;
  visible: boolean;
}

function createHippedDeckGeometry(
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  yEaves: number,
  ridgeX0: number,
  ridgeX1: number,
  ridgeZ: number,
  yRidge: number
): THREE.BufferGeometry {
  const fl = [xMin, yEaves, zMax];
  const fr = [xMax, yEaves, zMax];
  const rr = [xMax, yEaves, zMin];
  const rl = [xMin, yEaves, zMin];
  const r0 = [ridgeX0, yRidge, ridgeZ];
  const r1 = [ridgeX1, yRidge, ridgeZ];

  const verts: number[] = [];
  const pushTri = (a: number[], b: number[], c: number[]) => {
    verts.push(...a, ...b, ...c);
  };

  // Front trapezoid (FL, FR, R1, R0)
  pushTri(fl, fr, r1);
  pushTri(fl, r1, r0);
  // Right hip triangle (FR, RR, R1)
  pushTri(fr, rr, r1);
  // Rear trapezoid (RR, RL, R0, R1)
  pushTri(rr, rl, r0);
  pushTri(rr, r0, r1);
  // Left hip triangle (RL, FL, R0)
  pushTri(rl, fl, r0);
  // Soffit bottom seal
  pushTri(fl, rr, fr);
  pushTri(fl, rl, rr);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

export function PitchedSlateRoof({
  textures,
  isMobile,
  visible,
}: PitchedSlateRoofProps) {
  const {
    mainWidth,
    mainCenterX,
    wallHeight,
    vergeOverhangX,
    roofPitchRad,
    roofHalfSpanZ,
    roofRise,
    ridgeY,
    bayWidth,
    bayCenterX,
    bayFrontZ,
    porchCenterX,
    porchWidth,
    porchFrontZ,
    porchDepth,
    porchTopY,
    porchEavesY,
  } = HOUSE_DIMS;

  const totalRoofWidth = mainWidth + vergeOverhangX * 2;
  const mainXMin = mainCenterX - totalRoofWidth / 2;
  const mainXMax = mainCenterX + totalRoofWidth / 2;
  const hipInsetX = 2.95;
  const ridgeX0 = mainXMin + hipInsetX;
  const ridgeX1 = mainXMax - hipInsetX;

  // Right projecting two-storey bay hipped roof bounds
  const bayOverhang = 0.32;
  const bayXMin = bayCenterX - bayWidth / 2 - bayOverhang;
  const bayXMax = bayCenterX + bayWidth / 2 + bayOverhang;
  const bayZMax = bayFrontZ + bayOverhang;
  const bayZMin = 1.1; // ties cleanly back into main roof slope
  const bayHalfW = (bayXMax - bayXMin) / 2;
  const bayBayPitch = (35 * Math.PI) / 180;
  const bayRise = Math.tan(bayBayPitch) * bayHalfW;
  const bayRidgeY = wallHeight + bayRise;
  const bayRidgeZ0 = bayZMax - bayHalfW;

  const mainTileMeshRef = useRef<THREE.InstancedMesh>(null);
  const ridgeMeshRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const slate = new THREE.MeshStandardMaterial({
      map: textures.slate.map,
      normalMap: textures.slate.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.slate.roughnessMap,
      roughness: 0.58,
      metalness: 0.14,
      envMapIntensity: 1.35,
    });

    const deck = new THREE.MeshStandardMaterial({
      color: '#171b22',
      roughness: 0.88,
      metalness: 0.06,
    });

    const ridge = new THREE.MeshStandardMaterial({
      color: '#21262f',
      normalMap: textures.slate.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: textures.slate.roughnessMap,
      roughness: 0.56,
      metalness: 0.16,
    });

    const lead = new THREE.MeshStandardMaterial({
      color: '#6b737d',
      roughness: 0.44,
      metalness: 0.76,
    });

    const skylightFrame = new THREE.MeshStandardMaterial({
      color: '#20252d',
      roughness: 0.36,
      metalness: 0.74,
    });

    const skylightGlass = new THREE.MeshStandardMaterial({
      color: '#9dc0de',
      roughness: 0.04,
      metalness: 0.42,
      envMapIntensity: 2.3,
      transparent: true,
      opacity: 0.45,
    });

    return { slate, deck, ridge, lead, skylightFrame, skylightGlass };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Watertight hipped roof decks (main + right bay)
  const { mainDeckGeo, bayDeckGeo, tileGeo, ridgeTileGeo } = useMemo(() => {
    const mDeck = createHippedDeckGeometry(
      mainXMin,
      mainXMax,
      -roofHalfSpanZ,
      roofHalfSpanZ,
      wallHeight - 0.03,
      ridgeX0,
      ridgeX1,
      0,
      ridgeY - 0.02
    );

    const bDeck = createHippedDeckGeometry(
      bayXMin,
      bayXMax,
      bayZMin,
      bayZMax,
      wallHeight - 0.03,
      bayCenterX,
      bayCenterX,
      bayRidgeZ0,
      bayRidgeY - 0.02
    );
    // Stretch bay ridge back to zMin to tie into main roof
    const bPos = bDeck.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      if (
        Math.abs(bPos.getX(i) - bayCenterX) < 0.01 &&
        Math.abs(bPos.getZ(i) - bayRidgeZ0) < 0.01
      ) {
        // leave front apex as-is; add rear ridge connection via simple ridge beam below
      }
    }

    const tGeo = new THREE.BoxGeometry(1, 0.016, 1);
    const rGeo = new THREE.CylinderGeometry(
      0.115,
      0.122,
      1,
      8,
      1,
      false,
      -Math.PI * 0.45,
      Math.PI * 0.9
    );
    return { mainDeckGeo: mDeck, bayDeckGeo: bDeck, tileGeo: tGeo, ridgeTileGeo: rGeo };
  }, [
    mainXMin,
    mainXMax,
    roofHalfSpanZ,
    wallHeight,
    ridgeX0,
    ridgeX1,
    ridgeY,
    bayXMin,
    bayXMax,
    bayZMin,
    bayZMax,
    bayCenterX,
    bayRidgeZ0,
    bayRidgeY,
  ]);

  useEffect(() => {
    return () => {
      mainDeckGeo.dispose();
      bayDeckGeo.dispose();
      tileGeo.dispose();
      ridgeTileGeo.dispose();
    };
  }, [mainDeckGeo, bayDeckGeo, tileGeo, ridgeTileGeo]);

  // Compute instanced natural slate tiles across main hipped roof, right bay hipped roof, and front porch roof
  const { tileTransforms, tileColors, ridgeTransforms } = useMemo(() => {
    const transforms: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const ridges: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const palette = [
      new THREE.Color('#2d333d'),
      new THREE.Color('#272d36'),
      new THREE.Color('#343b47'),
      new THREE.Color('#232830'),
      new THREE.Color('#39414e'),
    ];

    const addTile = (
      px: number,
      py: number,
      pz: number,
      rx: number,
      ry: number,
      rz: number,
      sx: number,
      sz: number,
      seed: number
    ) => {
      const rand = Math.sin(seed) * 43758.5453 - Math.floor(Math.sin(seed) * 43758.5453);
      dummy.position.set(px, py + (rand - 0.5) * 0.006, pz);
      dummy.rotation.set(
        rx + (rand - 0.5) * 0.01,
        ry + (rand - 0.5) * 0.012,
        rz + (rand - 0.5) * 0.01
      );
      dummy.scale.set(sx, 1, sz);
      dummy.updateMatrix();
      transforms.push(dummy.matrix.clone());
      colors.push(palette[Math.floor(rand * palette.length)]);
    };

    // 1. Main Front & Rear Trapezoid Hipped Slopes
    const rows = isMobile ? 15 : 22;
    const cols = isMobile ? 22 : 34;
    const slopeLen = Math.hypot(roofHalfSpanZ, roofRise);
    const tileW = totalRoofWidth / cols;
    const tileH = slopeLen / rows;

    for (const side of [1, -1] as const) {
      for (let r = 0; r < rows; r++) {
        const fracUp = (r + 0.5) / rows;
        const distFromRidge = (1 - fracUp) * slopeLen;
        const z = side * distFromRidge * Math.cos(roofPitchRad);
        const y = ridgeY - distFromRidge * Math.sin(roofPitchRad) + 0.032;
        const stagger = r % 2 === 1 ? tileW * 0.5 : 0;

        const minXAllowed = THREE.MathUtils.lerp(mainXMin, ridgeX0, fracUp) + 0.04;
        const maxXAllowed = THREE.MathUtils.lerp(mainXMax, ridgeX1, fracUp) - 0.04;

        for (let c = 0; c < cols; c++) {
          const x = mainXMin + (c + 0.5) * tileW + stagger;
          if (x < minXAllowed || x > maxXAllowed) continue;

          // Skip skylight openings on front slope
          if (
            side === 1 &&
            fracUp > 0.25 &&
            fracUp < 0.72 &&
            ((x > -0.95 && x < 0.02) || (x > 0.28 && x < 1.25))
          ) {
            continue;
          }

          addTile(
            x,
            y,
            z,
            side * (roofPitchRad + 0.02),
            0,
            0,
            tileW * 0.96,
            tileH * 1.16,
            r * 41.3 + c * 17.7 + side * 9
          );
        }
      }
    }

    // 2. Main Left & Right Triangular Hip Slopes
    const hipPitch = Math.atan2(roofRise, hipInsetX);
    const hipSlopeLen = Math.hypot(hipInsetX, roofRise);
    const hipRows = isMobile ? 14 : 20;
    const hipCols = isMobile ? 18 : 26;
    const hTileW = (roofHalfSpanZ * 2) / hipCols;
    const hTileH = hipSlopeLen / hipRows;

    for (const xSide of [-1, 1] as const) {
      const eaveX = xSide === -1 ? mainXMin : mainXMax;
      const rEndX = xSide === -1 ? ridgeX0 : ridgeX1;

      for (let r = 0; r < hipRows; r++) {
        const fracUp = (r + 0.5) / hipRows;
        const x = THREE.MathUtils.lerp(eaveX, rEndX, fracUp);
        const y = THREE.MathUtils.lerp(wallHeight, ridgeY, fracUp) + 0.032;
        const maxZ = (1 - fracUp) * roofHalfSpanZ - 0.05;
        const stagger = r % 2 === 1 ? hTileW * 0.5 : 0;

        for (let c = 0; c < hipCols; c++) {
          const z = -roofHalfSpanZ + (c + 0.5) * hTileW + stagger;
          if (Math.abs(z) > maxZ) continue;

          addTile(
            x,
            y,
            z,
            0,
            0,
            -xSide * (hipPitch + 0.02),
            hTileH * 1.16,
            hTileW * 0.96,
            r * 29.1 + c * 43.3 + xSide * 17
          );
        }
      }
    }

    // 3. Right Projecting Bay Hipped Roof Slopes (Front + Left/Right)
    const bSlopeLen = Math.hypot(bayHalfW, bayRise);
    const bRows = isMobile ? 10 : 14;
    const bCols = isMobile ? 10 : 15;
    const bTileW = (bayHalfW * 2) / bCols;
    const bTileH = bSlopeLen / bRows;

    // Front hipped slope of right bay
    for (let r = 0; r < bRows; r++) {
      const fracUp = (r + 0.5) / bRows;
      const z = THREE.MathUtils.lerp(bayZMax, bayRidgeZ0, fracUp);
      const y = THREE.MathUtils.lerp(wallHeight, bayRidgeY, fracUp) + 0.032;
      const halfSpanX = (1 - fracUp) * bayHalfW - 0.04;
      const stagger = r % 2 === 1 ? bTileW * 0.5 : 0;

      for (let c = 0; c < bCols; c++) {
        const x = bayXMin + (c + 0.5) * bTileW + stagger;
        if (Math.abs(x - bayCenterX) > halfSpanX) continue;
        addTile(
          x,
          y,
          z,
          bayBayPitch + 0.02,
          0,
          0,
          bTileW * 0.96,
          bTileH * 1.16,
          r * 19.7 + c * 31.1
        );
      }
    }

    // Left & right side slopes of right bay
    const bSideCols = isMobile ? 10 : 14;
    const bSideLenZ = bayZMax - bayZMin;
    const bSideTileW = bSideLenZ / bSideCols;
    for (const side of [-1, 1] as const) {
      for (let r = 0; r < bRows; r++) {
        const fracUp = (r + 0.5) / bRows;
        const x = bayCenterX + side * (1 - fracUp) * bayHalfW;
        const y = THREE.MathUtils.lerp(wallHeight, bayRidgeY, fracUp) + 0.032;
        const maxFrontZ = THREE.MathUtils.lerp(bayZMax, bayRidgeZ0, fracUp) - 0.04;
        const stagger = r % 2 === 1 ? bSideTileW * 0.5 : 0;

        for (let c = 0; c < bSideCols; c++) {
          const z = bayZMin + (c + 0.5) * bSideTileW + stagger;
          if (z > maxFrontZ) continue;
          addTile(
            x,
            y,
            z,
            0,
            0,
            -side * (bayBayPitch + 0.02),
            bTileH * 1.16,
            bSideTileW * 0.96,
            r * 13.9 + c * 27.4 + side * 5
          );
        }
      }
    }

    // 4. Front Lean-To Porch Roof Slate Courses
    const porchSlopeLen = Math.hypot(porchDepth, porchTopY - porchEavesY);
    const porchPitch = Math.atan2(porchTopY - porchEavesY, porchDepth);
    const pRows = isMobile ? 6 : 8;
    const pCols = isMobile ? 14 : 22;
    const pTileW = porchWidth / pCols;
    const pTileH = porchSlopeLen / pRows;

    for (let r = 0; r < pRows; r++) {
      const fracUp = (r + 0.5) / pRows;
      const z = THREE.MathUtils.lerp(porchFrontZ, porchFrontZ - porchDepth, fracUp);
      const y = THREE.MathUtils.lerp(porchEavesY, porchTopY, fracUp) + 0.035;
      const stagger = r % 2 === 1 ? pTileW * 0.5 : 0;

      for (let c = 0; c < pCols; c++) {
        const x = porchCenterX - porchWidth / 2 + (c + 0.5) * pTileW + stagger;
        if (x > porchCenterX + porchWidth / 2 - 0.05) continue;
        addTile(
          x,
          y,
          z,
          porchPitch + 0.02,
          0,
          0,
          pTileW * 0.96,
          pTileH * 1.18,
          r * 11.1 + c * 19.3
        );
      }
    }

    // 5. Segmented Half-Round Ridge & Hip Capping Tiles (1 instanced draw call!)
    const addRidgeSegmentLine = (
      pA: [number, number, number],
      pB: [number, number, number],
      count: number
    ) => {
      const vA = new THREE.Vector3(...pA);
      const vB = new THREE.Vector3(...pB);
      const dir = new THREE.Vector3().subVectors(vB, vA);
      const len = dir.length();
      const segLen = len / count;
      const up = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(
        up,
        dir.clone().normalize()
      );

      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        dummy.position.lerpVectors(vA, vB, t);
        dummy.quaternion.copy(quat);
        dummy.scale.set(1, segLen * 0.96, 1);
        dummy.updateMatrix();
        ridges.push(dummy.matrix.clone());
      }
    };

    // Main central ridge
    addRidgeSegmentLine([ridgeX0, ridgeY + 0.06, 0], [ridgeX1, ridgeY + 0.06, 0], 10);
    // 4 main hip lines
    addRidgeSegmentLine(
      [mainXMin, wallHeight + 0.04, roofHalfSpanZ],
      [ridgeX0, ridgeY + 0.05, 0],
      14
    );
    addRidgeSegmentLine(
      [mainXMax, wallHeight + 0.04, roofHalfSpanZ],
      [ridgeX1, ridgeY + 0.05, 0],
      14
    );
    addRidgeSegmentLine(
      [mainXMin, wallHeight + 0.04, -roofHalfSpanZ],
      [ridgeX0, ridgeY + 0.05, 0],
      14
    );
    addRidgeSegmentLine(
      [mainXMax, wallHeight + 0.04, -roofHalfSpanZ],
      [ridgeX1, ridgeY + 0.05, 0],
      14
    );
    // Right bay hip lines & short ridge
    addRidgeSegmentLine(
      [bayCenterX, bayRidgeY + 0.05, bayRidgeZ0],
      [bayCenterX, bayRidgeY + 0.05, bayZMin + 0.25],
      7
    );
    addRidgeSegmentLine(
      [bayXMin, wallHeight + 0.04, bayZMax],
      [bayCenterX, bayRidgeY + 0.05, bayRidgeZ0],
      9
    );
    addRidgeSegmentLine(
      [bayXMax, wallHeight + 0.04, bayZMax],
      [bayCenterX, bayRidgeY + 0.05, bayRidgeZ0],
      9
    );

    return { tileTransforms: transforms, tileColors: colors, ridgeTransforms: ridges };
  }, [
    isMobile,
    roofHalfSpanZ,
    roofRise,
    totalRoofWidth,
    roofPitchRad,
    ridgeY,
    mainXMin,
    mainXMax,
    ridgeX0,
    ridgeX1,
    hipInsetX,
    wallHeight,
    bayHalfW,
    bayRise,
    bayZMax,
    bayZMin,
    bayRidgeZ0,
    bayRidgeY,
    bayBayPitch,
    bayXMin,
    bayXMax,
    bayCenterX,
    porchDepth,
    porchTopY,
    porchEavesY,
    porchWidth,
    porchFrontZ,
    porchCenterX,
  ]);

  useEffect(() => {
    const mesh = mainTileMeshRef.current;
    if (mesh) {
      tileTransforms.forEach((mat, i) => {
        mesh.setMatrixAt(i, mat);
        mesh.setColorAt(i, tileColors[i]);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [tileTransforms, tileColors]);

  useEffect(() => {
    const mesh = ridgeMeshRef.current;
    if (mesh) {
      ridgeTransforms.forEach((mat, i) => {
        mesh.setMatrixAt(i, mat);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }, [ridgeTransforms]);

  // Skylights on front main slope
  const mainSlopeLen = Math.hypot(roofHalfSpanZ, roofRise);
  const skylightDist = mainSlopeLen * 0.49;
  const skylightY = ridgeY - skylightDist * Math.sin(roofPitchRad) + 0.05;
  const skylightZ = skylightDist * Math.cos(roofPitchRad);

  const porchSlopeLen = Math.hypot(porchDepth, porchTopY - porchEavesY);
  const porchPitch = Math.atan2(porchTopY - porchEavesY, porchDepth);

  return (
    <group name="PitchedSlateRoof" visible={visible}>
      {/* Main Hipped Roof Structural Deck */}
      <mesh
        geometry={mainDeckGeo}
        material={materials.deck}
        castShadow
        receiveShadow
      />

      {/* Right Bay Hipped Roof Structural Deck */}
      <mesh
        geometry={bayDeckGeo}
        material={materials.deck}
        castShadow
        receiveShadow
      />
      {/* Rear tie-in prism for right bay */}
      <mesh
        position={[bayCenterX, wallHeight + bayRise / 2 - 0.04, (bayRidgeZ0 + bayZMin) / 2]}
        material={materials.deck}
        castShadow
      >
        <boxGeometry args={[bayWidth * 0.55, bayRise * 0.85, bayRidgeZ0 - bayZMin]} />
      </mesh>

      {/* Front Lean-To Porch Roof Deck + Lead Wall Flashing */}
      <mesh
        position={[
          porchCenterX,
          (porchTopY + porchEavesY) / 2,
          porchFrontZ - porchDepth / 2,
        ]}
        rotation={[porchPitch, 0, 0]}
        material={materials.deck}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[porchWidth, 0.07, porchSlopeLen]} />
      </mesh>
      <mesh
        position={[porchCenterX, porchTopY + 0.06, porchFrontZ - porchDepth + 0.03]}
        material={materials.lead}
      >
        <boxGeometry args={[porchWidth, 0.14, 0.06]} />
      </mesh>

      {/* Instanced Natural Slate Tiles (Main + Bay + Porch) */}
      <instancedMesh
        ref={mainTileMeshRef}
        args={[tileGeo, materials.slate, tileTransforms.length]}
        frustumCulled={false}
        receiveShadow
      />

      {/* Instanced Half-Round Ridge & Hip Capping Tiles */}
      <instancedMesh
        ref={ridgeMeshRef}
        args={[ridgeTileGeo, materials.ridge, ridgeTransforms.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      />

      {/* Two Conservation Roof Skylights on Front Main Slope */}
      {[-0.45, 0.78].map((sx, idx) => (
        <group
          key={idx}
          position={[sx, skylightY, skylightZ]}
          rotation={[roofPitchRad, 0, 0]}
        >
          <mesh position={[0, -0.01, 0]} material={materials.lead}>
            <boxGeometry args={[1.02, 0.04, 1.38]} />
          </mesh>
          <mesh position={[0, 0.035, 0]} material={materials.skylightFrame} castShadow>
            <boxGeometry args={[0.88, 0.08, 1.24]} />
          </mesh>
          <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.74, 1.08]} />
            <meshStandardMaterial
              color="#523f2a"
              emissive="#ffd294"
              emissiveIntensity={0.62}
            />
          </mesh>
          <mesh position={[0, 0.075, 0]} material={materials.skylightGlass}>
            <boxGeometry args={[0.78, 0.02, 1.12]} />
          </mesh>
          <mesh position={[0, 0.085, 0]} material={materials.skylightFrame}>
            <boxGeometry args={[0.028, 0.024, 1.14]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
