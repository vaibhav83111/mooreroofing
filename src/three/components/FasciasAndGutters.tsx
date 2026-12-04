import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HOUSE_DIMS } from '../houseConstants';

export function FasciasAndGutters() {
  const {
    mainWidth,
    mainCenterX,
    wallHeight,
    vergeOverhangX,
    roofHalfSpanZ,
    bayWidth,
    bayCenterX,
    bayFrontZ,
    porchCenterX,
    porchWidth,
    porchFrontZ,
    porchEavesY,
    extWidth,
    extDepth,
    extCenterX,
    extCenterZ,
    extWallHeight,
  } = HOUSE_DIMS;

  const totalRoofWidth = mainWidth + vergeOverhangX * 2;
  const bayOverhang = 0.32;
  const bayTotalW = bayWidth + bayOverhang * 2;

  const materials = useMemo(() => {
    const anthracite = new THREE.MeshStandardMaterial({
      color: '#1b1f26',
      roughness: 0.38,
      metalness: 0.45,
    });
    const soffit = new THREE.MeshStandardMaterial({
      color: '#232830',
      roughness: 0.55,
      metalness: 0.2,
    });
    const gutter = new THREE.MeshStandardMaterial({
      color: '#15181e',
      roughness: 0.3,
      metalness: 0.55,
    });
    return { anthracite, soffit, gutter };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  return (
    <group name="FasciasAndGutters">
      {/* Main House Front & Rear Eaves Fascia, Soffit & Half-Round Gutter */}
      {[1, -1].map((side) => {
        const ez = side * roofHalfSpanZ;
        return (
          <group key={side}>
            <mesh
              position={[mainCenterX, wallHeight - 0.14, ez - side * 0.03]}
              material={materials.anthracite}
              castShadow
            >
              <boxGeometry args={[totalRoofWidth, 0.24, 0.04]} />
            </mesh>
            <mesh
              position={[mainCenterX, wallHeight - 0.24, ez - side * 0.22]}
              material={materials.soffit}
              receiveShadow
            >
              <boxGeometry args={[totalRoofWidth - 0.04, 0.03, 0.38]} />
            </mesh>
            <mesh
              position={[mainCenterX, wallHeight - 0.16, ez + side * 0.055]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.gutter}
              castShadow
            >
              <cylinderGeometry
                args={[0.065, 0.065, totalRoofWidth + 0.04, 10, 1, false, 0, Math.PI]}
              />
            </mesh>
          </group>
        );
      })}

      {/* Main House Left & Right Hipped Eaves Fascia & Gutter */}
      {[-1, 1].map((xSide) => {
        const ex = mainCenterX + xSide * (totalRoofWidth / 2);
        return (
          <group key={xSide}>
            <mesh
              position={[ex - xSide * 0.03, wallHeight - 0.14, 0]}
              material={materials.anthracite}
              castShadow
            >
              <boxGeometry args={[0.04, 0.24, roofHalfSpanZ * 2]} />
            </mesh>
            <mesh
              position={[ex - xSide * 0.2, wallHeight - 0.24, 0]}
              material={materials.soffit}
            >
              <boxGeometry args={[0.36, 0.03, roofHalfSpanZ * 2 - 0.04]} />
            </mesh>
            <mesh
              position={[ex + xSide * 0.055, wallHeight - 0.16, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.gutter}
            >
              <cylinderGeometry args={[0.065, 0.065, roofHalfSpanZ * 2 + 0.04, 10]} />
            </mesh>
          </group>
        );
      })}

      {/* Right Projecting Bay Eaves Fascia & Gutter */}
      <group>
        <mesh
          position={[bayCenterX, wallHeight - 0.14, bayFrontZ + bayOverhang - 0.02]}
          material={materials.anthracite}
        >
          <boxGeometry args={[bayTotalW, 0.24, 0.04]} />
        </mesh>
        <mesh
          position={[bayCenterX, wallHeight - 0.16, bayFrontZ + bayOverhang + 0.05]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.gutter}
        >
          <cylinderGeometry args={[0.062, 0.062, bayTotalW + 0.04, 10, 1, false, 0, Math.PI]} />
        </mesh>
      </group>

      {/* Front Lean-To Porch Roof Fascia & Gutter */}
      <group>
        <mesh
          position={[porchCenterX, porchEavesY - 0.06, porchFrontZ - 0.02]}
          material={materials.anthracite}
          castShadow
        >
          <boxGeometry args={[porchWidth + 0.04, 0.16, 0.04]} />
        </mesh>
        <mesh
          position={[porchCenterX, porchEavesY - 0.08, porchFrontZ + 0.05]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.gutter}
        >
          <cylinderGeometry args={[0.055, 0.055, porchWidth + 0.06, 10, 1, false, 0, Math.PI]} />
        </mesh>
      </group>

      {/* Main Rainwater Downpipes (Left corner by chimney & Right bay corner) */}
      {[
        { x: -3.28, z: 3.24, h: wallHeight - 0.3 },
        { x: 1.32, z: 4.5, h: wallHeight - 0.3 },
        { x: 4.35, z: 4.5, h: wallHeight - 0.3 },
      ].map((dp, idx) => (
        <group key={idx} position={[dp.x, 0, dp.z]}>
          <mesh position={[0, dp.h / 2 + 0.12, 0]} material={materials.gutter} castShadow>
            <cylinderGeometry args={[0.042, 0.042, dp.h, 10]} />
          </mesh>
          <mesh
            position={[0, dp.h + 0.14, 0.16]}
            rotation={[-0.78, 0, 0]}
            material={materials.gutter}
          >
            <cylinderGeometry args={[0.042, 0.042, 0.42, 8]} />
          </mesh>
          {[1.1, 2.7, 4.2].map((cy, cIdx) => (
            <mesh key={cIdx} position={[0, cy, -0.02]} material={materials.gutter}>
              <boxGeometry args={[0.12, 0.04, 0.07]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Left Flat-Roof Extension Deep Architectural Fascia & Downpipe */}
      <mesh
        position={[
          extCenterX,
          extWallHeight + 0.12,
          extCenterZ + extDepth / 2 + 0.03,
        ]}
        material={materials.anthracite}
        castShadow
      >
        <boxGeometry args={[extWidth + 0.08, 0.34, 0.05]} />
      </mesh>
      <mesh
        position={[
          extCenterX - extWidth / 2 - 0.02,
          extWallHeight + 0.12,
          extCenterZ,
        ]}
        material={materials.anthracite}
        castShadow
      >
        <boxGeometry args={[0.05, 0.34, extDepth + 0.08]} />
      </mesh>
      {/* Extension front-left downpipe */}
      <group position={[extCenterX - extWidth / 2 + 0.16, 0, extCenterZ + extDepth / 2 + 0.06]}>
        <mesh position={[0, extWallHeight - 0.08, 0]} material={materials.gutter}>
          <boxGeometry args={[0.16, 0.14, 0.14]} />
        </mesh>
        <mesh position={[0, (extWallHeight - 0.12) / 2 + 0.1, 0]} material={materials.gutter} castShadow>
          <cylinderGeometry args={[0.038, 0.038, extWallHeight - 0.22, 10]} />
        </mesh>
      </group>
    </group>
  );
}
