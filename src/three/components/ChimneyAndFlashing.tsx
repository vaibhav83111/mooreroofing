import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HOUSE_DIMS } from '../houseConstants';
import type { HouseTextureBundle } from '../useHouseTextures';
import type { ArchitecturalDetailModels } from '../useArchitecturalDetailsGLB';

interface ChimneyAndFlashingProps {
  textures: HouseTextureBundle;
  glbDetails: ArchitecturalDetailModels;
}

export function ChimneyAndFlashing({
  textures,
  glbDetails,
}: ChimneyAndFlashingProps) {
  const { chimneyX, chimneyZ, chimneyWidth, chimneyDepth, chimneyTopY } =
    HOUSE_DIMS;

  // Full-height external brick chimney stack rising up the left wall from ground to above hipped roof
  const lowerHeight = 5.2;
  const upperHeight = chimneyTopY - lowerHeight;

  const materials = useMemo(() => {
    const chimBrickMap = textures.brick.map.clone();
    chimBrickMap.repeat.set(1.2, 5.4);
    chimBrickMap.needsUpdate = true;

    const chimBrickNormal = textures.brick.normalMap.clone();
    chimBrickNormal.repeat.set(1.2, 5.4);
    chimBrickNormal.needsUpdate = true;

    const chimBrickRough = textures.brick.roughnessMap.clone();
    chimBrickRough.repeat.set(1.2, 5.4);
    chimBrickRough.needsUpdate = true;

    const brick = new THREE.MeshStandardMaterial({
      map: chimBrickMap,
      normalMap: chimBrickNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: chimBrickRough,
      roughness: 0.94,
      color: '#d4c3b6',
    });

    const flaunching = new THREE.MeshStandardMaterial({
      map: textures.stone.map,
      color: '#9c968b',
      roughness: 0.88,
    });

    const lead = new THREE.MeshStandardMaterial({
      color: '#5f6770',
      roughness: 0.42,
      metalness: 0.8,
    });

    const terracotta = new THREE.MeshStandardMaterial({
      color: '#4e2c23',
      roughness: 0.88,
      metalness: 0.02,
    });

    return {
      chimBrickMap,
      chimBrickNormal,
      chimBrickRough,
      brick,
      flaunching,
      lead,
      terracotta,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      materials.chimBrickMap.dispose();
      materials.chimBrickNormal.dispose();
      materials.chimBrickRough.dispose();
      materials.brick.dispose();
      materials.flaunching.dispose();
      materials.lead.dispose();
      materials.terracotta.dispose();
    };
  }, [materials]);

  return (
    <group name="ChimneyAndFlashing">
      {/* Lower External Brick Chimney Breast (wider base on left flank wall) */}
      <mesh
        position={[chimneyX - 0.06, lowerHeight / 2, chimneyZ]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[chimneyWidth + 0.14, lowerHeight, chimneyDepth + 0.24]} />
      </mesh>

      {/* Lead/Stone Weathered Shoulder Offset at Eaves Level */}
      <mesh
        position={[chimneyX - 0.08, lowerHeight + 0.04, chimneyZ]}
        material={materials.lead}
      >
        <boxGeometry args={[chimneyWidth + 0.18, 0.08, chimneyDepth + 0.28]} />
      </mesh>

      {/* Upper Slender Chimney Stack Rising Above Hipped Roof */}
      <mesh
        position={[chimneyX + 0.06, lowerHeight + upperHeight / 2, chimneyZ]}
        material={materials.brick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[chimneyWidth - 0.06, upperHeight, chimneyDepth]} />
      </mesh>

      {/* Corbelled Brick Oversailing Courses */}
      <mesh
        position={[chimneyX + 0.06, chimneyTopY - 0.15, chimneyZ]}
        material={materials.brick}
        castShadow
      >
        <boxGeometry args={[chimneyWidth + 0.02, 0.11, chimneyDepth + 0.08]} />
      </mesh>
      <mesh
        position={[chimneyX + 0.06, chimneyTopY - 0.04, chimneyZ]}
        material={materials.brick}
        castShadow
      >
        <boxGeometry args={[chimneyWidth + 0.08, 0.09, chimneyDepth + 0.14]} />
      </mesh>

      {/* Mortar / Stone Flaunching Cap */}
      <mesh
        position={[chimneyX + 0.06, chimneyTopY + 0.035, chimneyZ]}
        material={materials.flaunching}
        castShadow
      >
        <boxGeometry args={[chimneyWidth, 0.07, chimneyDepth + 0.06]} />
      </mesh>

      {/* Stepped Code 4/5 Lead Flashing Collar & Soakers where Chimney meets Left Hip Slope */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[
            chimneyX + 0.34 + step * 0.12,
            5.35 + step * 0.22,
            chimneyZ,
          ]}
          material={materials.lead}
        >
          <boxGeometry args={[0.16, 0.24, chimneyDepth + 0.08]} />
        </mesh>
      ))}

      {/* Twin Understated British Terracotta Chimney Pots (Meshopt-Compressed GLB) */}
      {[-0.22, 0.22].map((offsetZ, idx) => (
        <group
          key={idx}
          position={[chimneyX + 0.06, chimneyTopY + 0.05, chimneyZ + offsetZ]}
          scale={[0.66, 0.56, 0.66]}
        >
          {glbDetails.chimneyPotGeometry ? (
            <mesh
              geometry={glbDetails.chimneyPotGeometry}
              material={materials.terracotta}
              castShadow
            />
          ) : (
            <mesh material={materials.terracotta} castShadow>
              <cylinderGeometry args={[0.13, 0.16, 0.54, 12]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
