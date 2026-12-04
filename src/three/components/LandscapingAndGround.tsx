import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { HouseTextureBundle } from '../useHouseTextures';
import type { ArchitecturalDetailModels } from '../useArchitecturalDetailsGLB';

interface LandscapingAndGroundProps {
  textures: HouseTextureBundle;
  glbDetails: ArchitecturalDetailModels;
}

function seededRand(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function LandscapingAndGround({
  textures,
  glbDetails,
}: LandscapingAndGroundProps) {
  const canopyMeshRef = useRef<THREE.InstancedMesh>(null);
  const hedgeMeshRef = useRef<THREE.InstancedMesh>(null);

  const materials = useMemo(() => {
    const estateGrass = new THREE.MeshStandardMaterial({
      map: textures.lawn.map,
      roughness: 0.95,
      color: '#2d3b29',
    });
    const lawn = new THREE.MeshStandardMaterial({
      map: textures.lawn.map,
      roughness: 0.92,
      color: '#465840',
    });
    const soilBed = new THREE.MeshStandardMaterial({
      color: '#1b1612',
      roughness: 0.98,
    });
    const driveway = new THREE.MeshStandardMaterial({
      map: textures.driveway.map,
      normalMap: textures.driveway.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.driveway.roughnessMap,
      roughness: 0.76,
      metalness: 0.04,
      color: '#484d55',
    });
    const stonePatio = new THREE.MeshStandardMaterial({
      map: textures.stone.map,
      normalMap: textures.stone.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: textures.stone.roughnessMap,
      roughness: 0.8,
      color: '#afa89c',
    });
    const kerb = new THREE.MeshStandardMaterial({
      color: '#343942',
      roughness: 0.78,
    });
    const streetTarmac = new THREE.MeshStandardMaterial({
      color: '#1c2026',
      roughness: 0.88,
    });
    const bark = new THREE.MeshStandardMaterial({
      map: textures.bark.map,
      normalMap: textures.bark.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.94,
      color: '#4d3f35',
    });
    const leafCanopyMat = new THREE.MeshStandardMaterial({
      map: textures.foliageLeaf,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.02,
      color: '#ffffff',
    });
    const hedgeFoliageMat = new THREE.MeshStandardMaterial({
      map: textures.boxwoodLeaf,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.02,
      color: '#ffffff',
    });
    const foliageCore = new THREE.MeshStandardMaterial({
      color: '#131d12',
      roughness: 0.96,
    });
    const cedarFence = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      normalMap: textures.timber.normalMap,
      color: '#47392e',
      roughness: 0.88,
    });
    const fencePost = new THREE.MeshStandardMaterial({
      color: '#1a1e24',
      roughness: 0.6,
      metalness: 0.35,
    });
    const lanternGlow = new THREE.MeshStandardMaterial({
      color: '#fff1dc',
      emissive: '#ffbc70',
      emissiveIntensity: 2.3,
    });
    const neighborWall = new THREE.MeshStandardMaterial({
      map: textures.brick.map,
      color: '#5c524b',
      roughness: 0.92,
    });
    const neighborRoof = new THREE.MeshStandardMaterial({
      color: '#20252d',
      roughness: 0.75,
    });

    return {
      estateGrass,
      lawn,
      soilBed,
      driveway,
      stonePatio,
      kerb,
      streetTarmac,
      bark,
      leafCanopyMat,
      hedgeFoliageMat,
      foliageCore,
      cedarFence,
      fencePost,
      lanternGlow,
      neighborWall,
      neighborRoof,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Crossed-card foliage geometry for natural 3D volumetric leaves from every camera orbit angle
  const leafCrossGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const s = 0.5;
    // Two intersecting planes tilted naturally for 3D botanical silhouette
    const positions = new Float32Array([
      -s, -s, 0,   s, -s, 0,   s, s, 0,   -s, s, 0,
      0, -s, -s,   0, -s, s,   0, s, s,   0, s, -s,
    ]);
    const normals = new Float32Array([
      0, 0.3, 1,   0, 0.3, 1,   0, 0.3, 1,   0, 0.3, 1,
      1, 0.3, 0,   1, 0.3, 0,   1, 0.3, 0,   1, 0.3, 0,
    ]);
    const uvs = new Float32Array([
      0, 0, 1, 0, 1, 1, 0, 1,
      0, 0, 1, 0, 1, 1, 0, 1,
    ]);
    const indices = [
      0, 1, 2, 0, 2, 3,
      4, 5, 6, 4, 6, 7,
    ];
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => leafCrossGeo.dispose(), [leafCrossGeo]);

  // Mature backdrop trees flanking the property (matches real photo silhouette)
  const treeDefs = useMemo(
    () => [
      { pos: [-8.9, 0, -4.4] as [number, number, number], height: 6.2, crownR: 2.35 },
      { pos: [-6.1, 0, -5.6] as [number, number, number], height: 6.9, crownR: 2.55 },
      { pos: [6.9, 0, -4.1] as [number, number, number], height: 6.8, crownR: 2.6 },
      { pos: [8.8, 0, 1.3] as [number, number, number], height: 5.9, crownR: 2.2 },
    ],
    []
  );

  // Build instanced organic canopy cards + clipped hedges + lavender/shrub clusters
  const { canopyData, hedgeData } = useMemo(() => {
    const cList: Array<{
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
      color: string;
    }> = [];

    const treePalette = ['#688a5e', '#7ea372', '#52704a', '#91b584', '#5c7c54'];
    treeDefs.forEach((tree, tIdx) => {
      const clusterSubCenters = [
        [0, tree.height * 0.84, 0, 1.0],
        [-tree.crownR * 0.52, tree.height * 0.72, 0.25, 0.76],
        [tree.crownR * 0.5, tree.height * 0.74, -0.2, 0.78],
        [0.15, tree.height * 0.96, -0.35, 0.72],
        [-0.25, tree.height * 0.68, -0.55, 0.7],
        [0.35, tree.height * 0.66, 0.55, 0.68],
      ];

      clusterSubCenters.forEach(([cx, cy, cz, crMul], sIdx) => {
        const cardCount = 26;
        const rMax = tree.crownR * crMul * 0.72;
        for (let i = 0; i < cardCount; i++) {
          const seed = tIdx * 1000 + sIdx * 100 + i + 1;
          const theta = seededRand(seed * 3) * Math.PI * 2;
          const phi = Math.acos(2 * seededRand(seed * 5) - 1);
          const rad = rMax * (0.35 + 0.65 * Math.cbrt(seededRand(seed * 7)));

          const px = tree.pos[0] + cx + rad * Math.sin(phi) * Math.cos(theta);
          const py = tree.pos[1] + cy + rad * Math.cos(phi) * 0.78;
          const pz = tree.pos[2] + cz + rad * Math.sin(phi) * Math.sin(theta);

          cList.push({
            pos: [px, py, pz],
            rot: [
              (seededRand(seed * 11) - 0.5) * 0.9,
              seededRand(seed * 13) * Math.PI * 2,
              (seededRand(seed * 17) - 0.5) * 0.9,
            ],
            scale: 1.05 + seededRand(seed * 19) * 0.75,
            color: treePalette[Math.floor(seededRand(seed * 23) * treePalette.length)],
          });
        }
      });
    });

    // Organic Clipped Boxwood Parterre Hedges + Front Shrubs + Lavender Borders
    const hList: Array<{
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
      color: string;
    }> = [];

    const hedgeTones = ['#6f9163', '#80a672', '#5b7a51', '#90b382'];
    const addHedgeRun = (
      x0: number,
      z0: number,
      x1: number,
      z1: number,
      height: number,
      width: number,
      count: number,
      seedOffset: number
    ) => {
      for (let i = 0; i < count; i++) {
        const s = seedOffset + i * 7;
        const t = i / count;
        const jitterX = (seededRand(s + 1) - 0.5) * width;
        const jitterZ = (seededRand(s + 2) - 0.5) * width;
        const h = (0.14 + seededRand(s + 3) * height) * 1.05;
        hList.push({
          pos: [
            THREE.MathUtils.lerp(x0, x1, t) + jitterX,
            h,
            THREE.MathUtils.lerp(z0, z1, t) + jitterZ,
          ],
          rot: [
            (seededRand(s + 4) - 0.5) * 0.65,
            seededRand(s + 5) * Math.PI * 2,
            (seededRand(s + 6) - 0.5) * 0.65,
          ],
          scale: 0.34 + seededRand(s + 7) * 0.22,
          color: hedgeTones[Math.floor(seededRand(s + 8) * hedgeTones.length)],
        });
      }
    };

    // Front left boxwood hedge under porch
    addHedgeRun(-2.75, 5.45, -0.75, 5.45, 0.36, 0.42, 95, 100);
    // Curved entrance L-return + main right bay parterre hedge
    addHedgeRun(0.15, 6.65, 0.15, 5.75, 0.36, 0.42, 55, 400);
    addHedgeRun(0.15, 5.75, 4.45, 5.75, 0.38, 0.44, 175, 700);
    // Low edging hedge along right driveway kerb
    addHedgeRun(-2.65, 6.1, -0.75, 6.1, 0.28, 0.35, 60, 1100);

    // Flowering Lavender & Shrub Mounds in right border (matching reference photo!)
    const lavenderTones = ['#9d98b5', '#7e9980', '#a99dc2', '#709168'];
    const shrubMounds = [
      { cx: -1.85, cz: 4.95, rx: 0.48, ry: 0.45, n: 32, tones: hedgeTones, seed: 2000 },
      { cx: 1.9, cz: 5.05, rx: 0.55, ry: 0.48, n: 38, tones: lavenderTones, seed: 2300 },
      { cx: 2.95, cz: 5.05, rx: 0.72, ry: 0.56, n: 48, tones: lavenderTones, seed: 2600 },
      { cx: 4.05, cz: 4.95, rx: 0.62, ry: 0.5, n: 40, tones: hedgeTones, seed: 2900 },
      { cx: 5.05, cz: 3.6, rx: 0.8, ry: 0.68, n: 45, tones: hedgeTones, seed: 3200 },
      { cx: -8.65, cz: 3.1, rx: 0.7, ry: 0.6, n: 36, tones: hedgeTones, seed: 3500 },
    ];

    shrubMounds.forEach((m) => {
      for (let i = 0; i < m.n; i++) {
        const s = m.seed + i * 9;
        const a = seededRand(s + 1) * Math.PI * 2;
        const r = m.rx * Math.sqrt(seededRand(s + 2));
        const h = (0.14 + seededRand(s + 3) * m.ry) * (1 - (r / m.rx) * 0.45);
        hList.push({
          pos: [m.cx + Math.cos(a) * r, h, m.cz + Math.sin(a) * r * 0.85],
          rot: [
            (seededRand(s + 4) - 0.5) * 0.7,
            seededRand(s + 5) * Math.PI * 2,
            (seededRand(s + 6) - 0.5) * 0.7,
          ],
          scale: 0.36 + seededRand(s + 7) * 0.24,
          color: m.tones[Math.floor(seededRand(s + 8) * m.tones.length)],
        });
      }
    });

    return { canopyData: cList, hedgeData: hList };
  }, [treeDefs]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (canopyMeshRef.current) {
      canopyData.forEach((item, i) => {
        dummy.position.set(...item.pos);
        dummy.rotation.set(...item.rot);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        canopyMeshRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(item.color);
        canopyMeshRef.current!.setColorAt(i, color);
      });
      canopyMeshRef.current.instanceMatrix.needsUpdate = true;
      if (canopyMeshRef.current.instanceColor) {
        canopyMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (hedgeMeshRef.current) {
      hedgeData.forEach((item, i) => {
        dummy.position.set(...item.pos);
        dummy.rotation.set(...item.rot);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        hedgeMeshRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(item.color);
        hedgeMeshRef.current!.setColorAt(i, color);
      });
      hedgeMeshRef.current.instanceMatrix.needsUpdate = true;
      if (hedgeMeshRef.current.instanceColor) {
        hedgeMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [canopyData, hedgeData]);

  const bollards: Array<[number, number]> = [
    [-2.75, 5.75],
    [-0.1, 6.2],
    [-6.6, 6.8],
  ];

  return (
    <group name="LandscapingAndGround">
      {/* Continuous Twilight Estate Lawn */}
      <mesh
        position={[0, -0.025, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.estateGrass}
        receiveShadow
      >
        <planeGeometry args={[140, 140]} />
      </mesh>

      {/* Front & Side Manicured Lawn */}
      <mesh
        position={[1.5, 0.005, 1.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.lawn}
        receiveShadow
      >
        <planeGeometry args={[28, 24]} />
      </mesh>

      {/* Residential Street Edge at Front */}
      <mesh
        position={[0, -0.01, 16.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.streetTarmac}
        receiveShadow
      >
        <planeGeometry args={[120, 8.0]} />
      </mesh>
      <mesh position={[0, 0.03, 12.5]} material={materials.kerb} receiveShadow>
        <boxGeometry args={[120, 0.08, 0.16]} />
      </mesh>

      {/* Front-Left Block-Paved Driveway & Patio Outside Extension Bi-Fold Doors */}
      <mesh
        position={[-5.75, 0.024, 7.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.driveway}
        receiveShadow
      >
        <planeGeometry args={[5.8, 9.6]} />
      </mesh>
      <mesh position={[-2.82, 0.04, 7.6]} material={materials.kerb} receiveShadow>
        <boxGeometry args={[0.12, 0.07, 9.6]} />
      </mesh>

      {/* Yorkshire Stone Front Entrance Walkway */}
      <mesh
        position={[0.1, 0.028, 4.95]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.stonePatio}
        receiveShadow
      >
        <planeGeometry args={[5.4, 2.2]} />
      </mesh>
      <mesh
        position={[-1.4, 0.028, 6.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.stonePatio}
        receiveShadow
      >
        <planeGeometry args={[3.2, 1.5]} />
      </mesh>

      {/* Subtle Dark Core Under Hedges (prevents see-through gaps while leaf cards form rough botanical edge) */}
      <group>
        <mesh position={[-1.75, 0.2, 5.45]} material={materials.foliageCore}>
          <boxGeometry args={[1.9, 0.34, 0.36]} />
        </mesh>
        <mesh position={[2.3, 0.2, 5.75]} material={materials.foliageCore}>
          <boxGeometry args={[4.2, 0.34, 0.38]} />
        </mesh>
        <mesh position={[0.15, 0.2, 6.15]} material={materials.foliageCore}>
          <boxGeometry args={[0.38, 0.34, 0.9]} />
        </mesh>
      </group>

      {/* Organic Mulch Planting Bed */}
      <mesh position={[2.8, 0.02, 5.1]} rotation={[-Math.PI / 2, 0, 0]} material={materials.soilBed}>
        <planeGeometry args={[3.7, 1.3]} />
      </mesh>

      {/* Instanced Clipped Boxwood Hedges & Lavender Borders */}
      <instancedMesh
        ref={hedgeMeshRef}
        args={[leafCrossGeo, materials.hedgeFoliageMat, hedgeData.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />

      {/* Organic Tree Trunks & Forked Main Limbs */}
      {treeDefs.map((t, idx) => (
        <group key={idx} position={t.pos}>
          {/* Tapered Gnarled Trunk */}
          <mesh position={[0, t.height * 0.28, 0]} material={materials.bark} castShadow>
            <cylinderGeometry args={[0.13, 0.24, t.height * 0.56, 9]} />
          </mesh>
          {/* Forked Primary Boughs */}
          <mesh
            position={[-0.36, t.height * 0.56, 0.14]}
            rotation={[0.2, 0, 0.55]}
            material={materials.bark}
            castShadow
          >
            <cylinderGeometry args={[0.05, 0.11, 1.7, 7]} />
          </mesh>
          <mesh
            position={[0.38, t.height * 0.58, -0.14]}
            rotation={[-0.18, 0, -0.52]}
            material={materials.bark}
            castShadow
          >
            <cylinderGeometry args={[0.05, 0.11, 1.8, 7]} />
          </mesh>
        </group>
      ))}

      {/* Instanced Alpha-Cutout Organic Tree Canopy Leaf Clusters */}
      <instancedMesh
        ref={canopyMeshRef}
        args={[leafCrossGeo, materials.leafCanopyMat, canopyData.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />

      {/* Recessed Architectural Dark-Timber Boundary Fencing */}
      {[-10.4, 7.2].map((fx, fIdx) => (
        <group key={fIdx} position={[fx, 0, -2.5]}>
          <mesh position={[0, 0.85, 0]} material={materials.cedarFence} castShadow receiveShadow>
            <boxGeometry args={[0.05, 1.58, 11.5]} />
          </mesh>
          <mesh position={[0, 1.66, 0]} material={materials.fencePost}>
            <boxGeometry args={[0.08, 0.04, 11.55]} />
          </mesh>
          {[-5, -1.5, 2, 5.5].map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, 0.86, pz]} material={materials.fencePost} castShadow>
              <boxGeometry args={[0.1, 1.72, 0.1]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Subtle Neighbouring Residence Roofline Silhouette at Far Right (adds estate context) */}
      <group position={[11.2, 0, -0.8]}>
        <mesh position={[0, 2.2, 0]} material={materials.neighborWall} receiveShadow>
          <boxGeometry args={[4.8, 4.4, 5.8]} />
        </mesh>
        <mesh
          position={[0, 5.2, 0]}
          rotation={[0, Math.PI / 4, 0]}
          material={materials.neighborRoof}
        >
          <coneGeometry args={[4.4, 2.0, 4]} />
        </mesh>
      </group>

      {/* Architectural Bollard Pathway Lights with Warm Downward Glow */}
      {bollards.map(([bx, bz], idx) => (
        <group key={idx} position={[bx, 0.3, bz]}>
          {glbDetails.bollardGeometry && glbDetails.bronzeMaterial ? (
            <>
              <mesh
                geometry={glbDetails.bollardGeometry}
                material={glbDetails.bronzeMaterial}
                castShadow
              />
              {glbDetails.bollardCapGeometry && (
                <mesh
                  position={[0, 0.36, 0]}
                  geometry={glbDetails.bollardCapGeometry}
                  material={glbDetails.bronzeMaterial}
                />
              )}
            </>
          ) : (
            <mesh material={materials.fencePost} castShadow>
              <boxGeometry args={[0.1, 0.6, 0.1]} />
            </mesh>
          )}
          <mesh position={[0, 0.22, 0]} material={materials.lanternGlow}>
            <boxGeometry args={[0.105, 0.07, 0.105]} />
          </mesh>
          <mesh position={[0, -0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.1, 16]} />
            <meshBasicMaterial color="#ffbe70" transparent opacity={0.14} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
