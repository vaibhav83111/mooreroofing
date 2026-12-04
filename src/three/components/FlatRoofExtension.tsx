import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HOUSE_DIMS } from '../houseConstants';
import type { HouseTextureBundle } from '../useHouseTextures';

interface FlatRoofExtensionProps {
  textures: HouseTextureBundle;
}

export function FlatRoofExtension({ textures }: FlatRoofExtensionProps) {
  const { extWidth, extDepth, extCenterX, extCenterZ, extWallHeight, extParapetHeight } =
    HOUSE_DIMS;

  const materials = useMemo(() => {
    const extBrickMap = textures.brick.map.clone();
    extBrickMap.repeat.set(4.5, 4.4);
    extBrickMap.needsUpdate = true;

    const extBrickNormal = textures.brick.normalMap.clone();
    extBrickNormal.repeat.set(4.5, 4.4);
    extBrickNormal.needsUpdate = true;

    const extBrickRough = textures.brick.roughnessMap.clone();
    extBrickRough.repeat.set(4.5, 4.4);
    extBrickRough.needsUpdate = true;

    const brick = new THREE.MeshStandardMaterial({
      map: extBrickMap,
      normalMap: extBrickNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: extBrickRough,
      roughness: 0.94,
      metalness: 0.02,
      color: '#d4c3b6',
    });

    const flatRoofMembrane = new THREE.MeshStandardMaterial({
      map: textures.flatroof.map,
      normalMap: textures.flatroof.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: textures.flatroof.roughnessMap,
      roughness: 0.76,
      metalness: 0.08,
    });

    const coping = new THREE.MeshStandardMaterial({
      color: '#1b1f26',
      roughness: 0.36,
      metalness: 0.68,
    });

    const stone = new THREE.MeshStandardMaterial({
      map: textures.stone.map,
      normalMap: textures.stone.normalMap,
      roughnessMap: textures.stone.roughnessMap,
      color: '#aea79b',
      roughness: 0.85,
    });

    const lead = new THREE.MeshStandardMaterial({
      color: '#636b75',
      roughness: 0.42,
      metalness: 0.78,
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: '#a8cbe6',
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.92,
      envMapIntensity: 2.3,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    const interiorPlaster = new THREE.MeshStandardMaterial({
      color: '#a3917b',
      emissive: '#ffb25c',
      emissiveIntensity: 0.12,
      roughness: 0.9,
    });

    const oakFloor = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      color: '#6e4e34',
      roughness: 0.65,
    });

    const kitchenCabinet = new THREE.MeshStandardMaterial({
      color: '#8f877b',
      emissive: '#ffb96e',
      emissiveIntensity: 0.08,
      roughness: 0.72,
    });

    const quartzWorktop = new THREE.MeshStandardMaterial({
      color: '#ded7cb',
      roughness: 0.38,
    });

    const stainlessSteel = new THREE.MeshStandardMaterial({
      color: '#9ea5ae',
      roughness: 0.28,
      metalness: 0.82,
    });

    const diningWood = new THREE.MeshStandardMaterial({
      map: textures.timber.map,
      color: '#845a36',
      roughness: 0.6,
    });

    const pendantShade = new THREE.MeshStandardMaterial({
      color: '#fff3dc',
      emissive: '#ffbe6b',
      emissiveIntensity: 2.6,
      roughness: 0.3,
    });

    return {
      extBrickMap,
      extBrickNormal,
      extBrickRough,
      brick,
      flatRoofMembrane,
      coping,
      stone,
      lead,
      glass,
      interiorPlaster,
      oakFloor,
      kitchenCabinet,
      quartzWorktop,
      stainlessSteel,
      diningWood,
      pendantShade,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      materials.extBrickMap.dispose();
      materials.extBrickNormal.dispose();
      materials.extBrickRough.dispose();
      materials.brick.dispose();
      materials.flatRoofMembrane.dispose();
      materials.coping.dispose();
      materials.stone.dispose();
      materials.lead.dispose();
      materials.glass.dispose();
      materials.interiorPlaster.dispose();
      materials.oakFloor.dispose();
      materials.kitchenCabinet.dispose();
      materials.quartzWorktop.dispose();
      materials.stainlessSteel.dispose();
      materials.diningWood.dispose();
      materials.pendantShade.dispose();
    };
  }, [materials]);

  const parapetThick = 0.24;
  const wallThick = 0.34;
  const frontZ = extCenterZ + extDepth / 2;
  const openingWidth = 3.52;
  const openingHeight = 2.28;
  const lintelHeight = extWallHeight - openingHeight;
  const leftPierW = (extWidth - openingWidth) / 2;
  const interiorX = extCenterX;
  const lanternX = extCenterX + 0.08;
  const lanternZ = extCenterZ + 0.15;

  return (
    <group name="FlatRoofExtension">
      {/* === EXTERNAL HOLLOW BRICKWORK SHELL (Frames True Recessed Kitchen/Dining Room) === */}
      {/* Left Side Wall */}
      <mesh
        position={[extCenterX - extWidth / 2 + wallThick / 2, extWallHeight / 2, extCenterZ]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallThick, extWallHeight, extDepth]} />
      </mesh>
      {/* Right Side Wall (abuts main house) */}
      <mesh
        position={[extCenterX + extWidth / 2 - wallThick / 2, extWallHeight / 2, extCenterZ]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallThick, extWallHeight, extDepth]} />
      </mesh>
      {/* Rear Wall */}
      <mesh
        position={[extCenterX, extWallHeight / 2, extCenterZ - extDepth / 2 + wallThick / 2]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[extWidth, extWallHeight, wallThick]} />
      </mesh>
      {/* Front Left & Right Corner Piers framing Bi-Fold Aperture */}
      <mesh
        position={[extCenterX - extWidth / 2 + leftPierW / 2, openingHeight / 2, frontZ - wallThick / 2]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[leftPierW, openingHeight, wallThick]} />
      </mesh>
      <mesh
        position={[extCenterX + extWidth / 2 - leftPierW / 2, openingHeight / 2, frontZ - wallThick / 2]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[leftPierW, openingHeight, wallThick]} />
      </mesh>
      {/* Front Header Brickwork Spandrel Above Bi-Fold Doors */}
      <mesh
        position={[extCenterX, openingHeight + lintelHeight / 2, frontZ - wallThick / 2]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[extWidth, lintelHeight, wallThick]} />
      </mesh>
      {/* Anthracite Steel Beam / Soldier Drip Trim Above Bi-Folds */}
      <mesh position={[extCenterX, openingHeight + 0.03, frontZ - 0.04]} material={materials.coping}>
        <boxGeometry args={[openingWidth + 0.12, 0.06, 0.36]} />
      </mesh>

      {/* Perimeter Stone Plinths (Avoids intersecting the glazed threshold) */}
      <mesh
        position={[extCenterX - extWidth / 2 + wallThick / 2, 0.14, extCenterZ]}
        material={materials.stone}
        receiveShadow
      >
        <boxGeometry args={[wallThick + 0.06, 0.28, extDepth + 0.06]} />
      </mesh>
      <mesh
        position={[extCenterX + extWidth / 2 - leftPierW / 2, 0.14, frontZ - wallThick / 2]}
        material={materials.stone}
        receiveShadow
      >
        <boxGeometry args={[leftPierW + 0.06, 0.28, wallThick + 0.06]} />
      </mesh>
      <mesh
        position={[extCenterX - extWidth / 2 + leftPierW / 2, 0.14, frontZ - wallThick / 2]}
        material={materials.stone}
        receiveShadow
      >
        <boxGeometry args={[leftPierW + 0.06, 0.28, wallThick + 0.06]} />
      </mesh>
      {/* Bi-Fold Threshold Stone Cill */}
      <mesh position={[extCenterX, 0.05, frontZ - 0.02]} material={materials.stone} receiveShadow>
        <boxGeometry args={[openingWidth + 0.1, 0.1, 0.34]} />
      </mesh>

      {/* === REAL 3D RECESSED OPEN-PLAN KITCHEN & DINING ROOM INTERIOR === */}
      {/* Interior Floor & Ceiling */}
      <mesh
        position={[interiorX, 0.06, extCenterZ + 0.15]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.oakFloor}
        receiveShadow
      >
        <planeGeometry args={[extWidth - 0.5, extDepth - 0.6]} />
      </mesh>
      <mesh
        position={[interiorX, 2.86, extCenterZ + 0.15]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.interiorPlaster}
      >
        <planeGeometry args={[extWidth - 0.5, extDepth - 0.6]} />
      </mesh>
      {/* Warm Plastered Interior Lining Walls */}
      <mesh position={[interiorX, 1.46, extCenterZ - 1.35]} material={materials.interiorPlaster} receiveShadow>
        <boxGeometry args={[extWidth - 0.6, 2.8, 0.08]} />
      </mesh>
      <mesh
        position={[interiorX - extWidth / 2 + 0.36, 1.46, extCenterZ + 0.2]}
        material={materials.interiorPlaster}
        receiveShadow
      >
        <boxGeometry args={[0.06, 2.8, extDepth - 0.6]} />
      </mesh>
      <mesh
        position={[interiorX + extWidth / 2 - 0.36, 1.46, extCenterZ + 0.2]}
        material={materials.interiorPlaster}
        receiveShadow
      >
        <boxGeometry args={[0.06, 2.8, extDepth - 0.6]} />
      </mesh>

      {/* Rear Kitchen Cabinetry, Quartz Counter, Range Cooker Hood & Warm Under-Cabinet Strip */}
      <group position={[interiorX, 0.06, extCenterZ - 0.96]}>
        {/* Base Cabinets */}
        <mesh position={[0, 0.44, 0]} material={materials.kitchenCabinet} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.88, 0.58]} />
        </mesh>
        {/* Quartz Countertop */}
        <mesh position={[0, 0.9, 0.02]} material={materials.quartzWorktop}>
          <boxGeometry args={[3.44, 0.045, 0.64]} />
        </mesh>
        {/* Left & Right Tall Pantry/Fridge Housing + Wall Cupboards */}
        <mesh position={[-1.25, 1.85, -0.08]} material={materials.kitchenCabinet}>
          <boxGeometry args={[0.85, 1.0, 0.38]} />
        </mesh>
        <mesh position={[1.25, 1.85, -0.08]} material={materials.kitchenCabinet}>
          <boxGeometry args={[0.85, 1.0, 0.38]} />
        </mesh>
        {/* Central Chimney Extractor Hood */}
        <mesh position={[0, 2.02, -0.06]} material={materials.stainlessSteel}>
          <boxGeometry args={[0.88, 0.7, 0.42]} />
        </mesh>
        {/* Built-in Oven Glass on Right Tall Unit */}
        <mesh position={[1.25, 1.05, 0.3]} material={materials.coping}>
          <boxGeometry args={[0.62, 0.55, 0.04]} />
        </mesh>
      </group>

      {/* Oak Dining Table + Timber Bench + Centrepiece Vase */}
      <group position={[interiorX - 0.12, 0.06, extCenterZ + 0.88]}>
        {/* Tabletop */}
        <mesh position={[0, 0.74, 0]} material={materials.diningWood} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.055, 0.84]} />
        </mesh>
        {/* 4 Legs */}
        {[
          [-0.76, -0.32],
          [0.76, -0.32],
          [-0.76, 0.32],
          [0.76, 0.32],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.37, lz]} material={materials.diningWood}>
            <boxGeometry args={[0.07, 0.74, 0.07]} />
          </mesh>
        ))}
        {/* Dining Bench in foreground */}
        <mesh position={[0, 0.44, 0.56]} material={materials.diningWood}>
          <boxGeometry args={[1.52, 0.045, 0.34]} />
        </mesh>
        <mesh position={[-0.6, 0.22, 0.56]} material={materials.diningWood}>
          <boxGeometry args={[0.06, 0.44, 0.28]} />
        </mesh>
        <mesh position={[0.6, 0.22, 0.56]} material={materials.diningWood}>
          <boxGeometry args={[0.06, 0.44, 0.28]} />
        </mesh>
        {/* Subtle Glass Floral Vase on Table */}
        <mesh position={[0.05, 0.86, 0]} material={materials.quartzWorktop}>
          <cylinderGeometry args={[0.06, 0.08, 0.2, 10]} />
        </mesh>
      </group>

      {/* Three Glowing Hanging Pendant Lamps Over Dining Table + Warm Interior PointLight */}
      {[-0.62, -0.1, 0.42].map((lx, i) => (
        <group key={i} position={[interiorX + lx, 1.82, extCenterZ + 0.88]}>
          <mesh position={[0, 0.52, 0]} material={materials.coping}>
            <cylinderGeometry args={[0.008, 0.008, 1.04, 6]} />
          </mesh>
          <mesh position={[0, -0.02, 0]} material={materials.pendantShade}>
            <sphereGeometry args={[0.09, 12, 12]} />
          </mesh>
        </group>
      ))}
      <pointLight
        position={[interiorX, 2.28, extCenterZ + 0.75]}
        color="#ffc274"
        intensity={8.5}
        distance={8.5}
        decay={1.8}
      />

      {/* GRP / EPDM Flat Roof Deck (cut cleanly around Roof Lantern aperture via 4 perimeter roof slabs) */}
      {/* Rear deck */}
      <mesh
        position={[extCenterX, extWallHeight + 0.04, extCenterZ - 1.85]}
        material={materials.flatRoofMembrane}
        receiveShadow
      >
        <boxGeometry args={[extWidth - 0.12, 0.08, 1.4]} />
      </mesh>
      {/* Front deck */}
      <mesh
        position={[extCenterX, extWallHeight + 0.04, extCenterZ + 1.95]}
        material={materials.flatRoofMembrane}
        receiveShadow
      >
        <boxGeometry args={[extWidth - 0.12, 0.08, 1.1]} />
      </mesh>
      {/* Left deck strip */}
      <mesh
        position={[extCenterX - 1.62, extWallHeight + 0.04, lanternZ]}
        material={materials.flatRoofMembrane}
        receiveShadow
      >
        <boxGeometry args={[1.15, 0.08, 2.65]} />
      </mesh>
      {/* Right deck strip */}
      <mesh
        position={[extCenterX + 1.66, extWallHeight + 0.04, lanternZ]}
        material={materials.flatRoofMembrane}
        receiveShadow
      >
        <boxGeometry args={[1.05, 0.08, 2.65]} />
      </mesh>

      {/* Raised Anthracite Parapet Walls & Coping (Front, Left, Rear) */}
      <mesh
        position={[
          extCenterX,
          extWallHeight + extParapetHeight / 2,
          extCenterZ + extDepth / 2 - parapetThick / 2,
        ]}
        material={materials.coping}
        castShadow
      >
        <boxGeometry args={[extWidth + 0.06, extParapetHeight, parapetThick + 0.04]} />
      </mesh>
      <mesh
        position={[
          extCenterX,
          extWallHeight + extParapetHeight / 2,
          extCenterZ - extDepth / 2 + parapetThick / 2,
        ]}
        material={materials.coping}
        castShadow
      >
        <boxGeometry args={[extWidth + 0.06, extParapetHeight, parapetThick + 0.04]} />
      </mesh>
      <mesh
        position={[
          extCenterX - extWidth / 2 + parapetThick / 2,
          extWallHeight + extParapetHeight / 2,
          extCenterZ,
        ]}
        material={materials.coping}
        castShadow
      >
        <boxGeometry args={[parapetThick + 0.04, extParapetHeight, extDepth + 0.06]} />
      </mesh>

      {/* Lead Flashing Upstand where Flat Roof meets Main House Brick Wall (+X side of extension) */}
      <mesh
        position={[extCenterX + extWidth / 2 - 0.05, extWallHeight + 0.18, extCenterZ]}
        material={materials.lead}
      >
        <boxGeometry args={[0.08, 0.26, extDepth - 0.2]} />
      </mesh>

      {/* Architectural Hipped Aluminum & Glass Roof Lantern on Flat Roof */}
      <group position={[lanternX, extWallHeight + 0.08, lanternZ]}>
        {/* Upstand Kerb Frame */}
        <mesh position={[0, 0.08, -1.25]} material={materials.coping} castShadow>
          <boxGeometry args={[2.15, 0.16, 0.12]} />
        </mesh>
        <mesh position={[0, 0.08, 1.25]} material={materials.coping} castShadow>
          <boxGeometry args={[2.15, 0.16, 0.12]} />
        </mesh>
        <mesh position={[-1.02, 0.08, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[0.12, 0.16, 2.62]} />
        </mesh>
        <mesh position={[1.02, 0.08, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[0.12, 0.16, 2.62]} />
        </mesh>
        {/* Warm Kitchen Glow Well Below Lantern */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.9, 2.4]} />
          <meshStandardMaterial
            color="#d9cbb8"
            emissive="#ffbe6d"
            emissiveIntensity={0.62}
            transparent
            opacity={0.7}
          />
        </mesh>
        {/* Hipped Translucent Skylight Cone + Structural Anthracite Ridge & Hip Bars */}
        <mesh position={[0, 0.36, 0]} rotation={[0, Math.PI / 4, 0]} material={materials.glass} castShadow>
          <coneGeometry args={[1.55, 0.42, 4]} />
        </mesh>
        <mesh position={[0, 0.56, 0]} material={materials.coping}>
          <boxGeometry args={[0.06, 0.05, 0.8]} />
        </mesh>
        {/* Corner hip rafters */}
        {[
          [-0.5, 0.65, -0.35, 0.6],
          [0.5, 0.65, -0.35, -0.6],
          [-0.5, -0.65, 0.35, 0.6],
          [0.5, -0.65, 0.35, -0.6],
        ].map(([rx, rz, rotX, rotZ], idx) => (
          <mesh key={idx} position={[rx, 0.36, rz]} rotation={[rotX, 0, rotZ]} material={materials.coping}>
            <boxGeometry args={[0.04, 0.04, 1.25]} />
          </mesh>
        ))}
      </group>

      {/* === SLEEK ANTHRACITE 4-PANE BI-FOLD DOORS AT FRONT APERTURE === */}
      <group position={[extCenterX, openingHeight / 2, frontZ - 0.14]}>
        {/* Outer Frame */}
        <mesh position={[0, openingHeight / 2 - 0.045, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[openingWidth, 0.09, 0.11]} />
        </mesh>
        <mesh position={[0, -openingHeight / 2 + 0.045, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[openingWidth, 0.09, 0.11]} />
        </mesh>
        <mesh position={[-openingWidth / 2 + 0.045, 0, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[0.09, openingHeight, 0.11]} />
        </mesh>
        <mesh position={[openingWidth / 2 - 0.045, 0, 0]} material={materials.coping} castShadow>
          <boxGeometry args={[0.09, openingHeight, 0.11]} />
        </mesh>

        {/* Reflective Architectural Clear Double Glazing */}
        <mesh position={[0, 0, 0]} material={materials.glass}>
          <boxGeometry args={[openingWidth - 0.1, openingHeight - 0.1, 0.02]} />
        </mesh>

        {/* 3 Slim Vertical Bi-Fold Door Stiles (4 Glazed Panels) */}
        {[-openingWidth / 4, 0, openingWidth / 4].map((mx, i) => (
          <mesh key={i} position={[mx, 0, 0]} material={materials.coping} castShadow>
            <boxGeometry args={[0.068, openingHeight - 0.08, 0.1]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
