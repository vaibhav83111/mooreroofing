import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export interface HouseTextureBundle {
  brick: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  slate: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  flatroof: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  driveway: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  timber: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  stone: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  lawn: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  bark: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
  foliageLeaf: THREE.Texture;
  boxwoodLeaf: THREE.Texture;
}

function configureTexture(
  tex: THREE.Texture,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number
): THREE.Texture {
  const cloned = tex.clone();
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.repeat.set(repeatX, repeatY);
  cloned.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  cloned.anisotropy = anisotropy;
  cloned.needsUpdate = true;
  return cloned;
}

export function useHouseTextures(isMobile: boolean): HouseTextureBundle {
  const suffix = isMobile ? '-mobile' : '';
  const anisotropy = isMobile ? 2 : 6;

  // Load real PBR maps + alpha-cutout botanical leaf cluster textures
  const paths = useMemo(
    () => ({
      brickMap: `/textures/brick-color${suffix}.webp`,
      brickNormal: '/textures/brick-normal.webp',
      brickRoughness: '/textures/brick-roughness.webp',
      slateMap: `/textures/slate-color${suffix}.webp`,
      slateNormal: '/textures/slate-normal.webp',
      slateRoughness: '/textures/slate-roughness.webp',
      flatroofMap: `/textures/flatroof-color${suffix}.webp`,
      flatroofRoughness: '/textures/flatroof-roughness.webp',
      drivewayMap: `/textures/driveway-color${suffix}.webp`,
      drivewayNormal: '/textures/driveway-normal.webp',
      drivewayRoughness: '/textures/driveway-roughness.webp',
      timberMap: `/textures/timber-color${suffix}.webp`,
      timberNormal: '/textures/timber-normal.webp',
      stoneMap: `/textures/stone-color${suffix}.webp`,
      lawnMap: `/textures/lawn-color${suffix}.webp`,
      barkMap: `/textures/bark-color${suffix}.webp`,
      barkNormal: '/textures/bark-normal.webp',
      foliageLeaf: `/textures/foliage-leaf${suffix}.webp`,
      boxwoodLeaf: `/textures/boxwood-leaf${suffix}.webp`,
    }),
    [suffix]
  );

  const raw = useTexture(paths);

  const bundle = useMemo<HouseTextureBundle>(() => {
    const brickN = configureTexture(raw.brickNormal, 7.2, 7.6, false, anisotropy);
    const brickR = configureTexture(raw.brickRoughness, 7.2, 7.6, false, anisotropy);
    const slateN = configureTexture(raw.slateNormal, 1, 1, false, anisotropy);
    const slateR = configureTexture(raw.slateRoughness, 1, 1, false, anisotropy);
    const flatR = configureTexture(raw.flatroofRoughness, 4, 4, false, anisotropy);
    const driveN = configureTexture(raw.drivewayNormal, 8, 11, false, anisotropy);
    const driveR = configureTexture(raw.drivewayRoughness, 8, 11, false, anisotropy);
    const timberN = configureTexture(raw.timberNormal, 2, 1, false, anisotropy);
    const barkN = configureTexture(raw.barkNormal, 2, 4, false, anisotropy);

    const foliageLeaf = configureTexture(raw.foliageLeaf, 1, 1, true, anisotropy);
    foliageLeaf.wrapS = THREE.ClampToEdgeWrapping;
    foliageLeaf.wrapT = THREE.ClampToEdgeWrapping;

    const boxwoodLeaf = configureTexture(raw.boxwoodLeaf, 1, 1, true, anisotropy);
    boxwoodLeaf.wrapS = THREE.ClampToEdgeWrapping;
    boxwoodLeaf.wrapT = THREE.ClampToEdgeWrapping;

    return {
      brick: {
        map: configureTexture(raw.brickMap, 7.2, 7.6, true, anisotropy),
        normalMap: brickN,
        roughnessMap: brickR,
      },
      slate: {
        map: configureTexture(raw.slateMap, 1, 1, true, anisotropy),
        normalMap: slateN,
        roughnessMap: slateR,
      },
      flatroof: {
        map: configureTexture(raw.flatroofMap, 4, 4, true, anisotropy),
        normalMap: slateN,
        roughnessMap: flatR,
      },
      driveway: {
        map: configureTexture(raw.drivewayMap, 8, 11, true, anisotropy),
        normalMap: driveN,
        roughnessMap: driveR,
      },
      timber: {
        map: configureTexture(raw.timberMap, 2, 1, true, anisotropy),
        normalMap: timberN,
        roughnessMap: timberN,
      },
      stone: {
        map: configureTexture(raw.stoneMap, 4, 4, true, anisotropy),
        normalMap: brickN,
        roughnessMap: brickR,
      },
      lawn: {
        map: configureTexture(raw.lawnMap, 14, 14, true, anisotropy),
        normalMap: timberN,
        roughnessMap: timberN,
      },
      bark: {
        map: configureTexture(raw.barkMap, 2, 4, true, anisotropy),
        normalMap: barkN,
        roughnessMap: barkN,
      },
      foliageLeaf,
      boxwoodLeaf,
    };
  }, [raw, anisotropy]);

  useEffect(() => {
    return () => {
      bundle.brick.map.dispose();
      bundle.brick.normalMap.dispose();
      bundle.brick.roughnessMap.dispose();
      bundle.slate.map.dispose();
      bundle.slate.normalMap.dispose();
      bundle.slate.roughnessMap.dispose();
      bundle.flatroof.map.dispose();
      bundle.flatroof.roughnessMap.dispose();
      bundle.driveway.map.dispose();
      bundle.driveway.normalMap.dispose();
      bundle.driveway.roughnessMap.dispose();
      bundle.timber.map.dispose();
      bundle.timber.normalMap.dispose();
      bundle.stone.map.dispose();
      bundle.lawn.map.dispose();
      bundle.bark.map.dispose();
      bundle.bark.normalMap.dispose();
      bundle.foliageLeaf.dispose();
      bundle.boxwoodLeaf.dispose();
    };
  }, [bundle]);

  return bundle;
}
