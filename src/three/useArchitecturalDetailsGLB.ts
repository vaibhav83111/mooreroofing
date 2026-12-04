import { useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';

export interface ArchitecturalDetailModels {
  chimneyPotGeometry: THREE.BufferGeometry | null;
  chimneyPotMaterial: THREE.Material | null;
  bollardGeometry: THREE.BufferGeometry | null;
  bollardCapGeometry: THREE.BufferGeometry | null;
  sconceGeometry: THREE.BufferGeometry | null;
  bronzeMaterial: THREE.Material | null;
}

export function useArchitecturalDetailsGLB(): ArchitecturalDetailModels {
  const gltf = useLoader(
    GLTFLoader,
    '/models/architectural-details.glb',
    (loader) => {
      loader.setMeshoptDecoder(MeshoptDecoder);
    }
  );

  return useMemo(() => {
    let chimneyPotGeometry: THREE.BufferGeometry | null = null;
    let chimneyPotMaterial: THREE.Material | null = null;
    let bollardGeometry: THREE.BufferGeometry | null = null;
    let bollardCapGeometry: THREE.BufferGeometry | null = null;
    let sconceGeometry: THREE.BufferGeometry | null = null;
    let bronzeMaterial: THREE.Material | null = null;

    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.name === 'ChimneyPot') {
          chimneyPotGeometry = mesh.geometry;
          chimneyPotMaterial = mesh.material as THREE.Material;
        } else if (mesh.name === 'GardenBollard') {
          bollardGeometry = mesh.geometry;
          bronzeMaterial = mesh.material as THREE.Material;
        } else if (mesh.name === 'GardenBollardCap') {
          bollardCapGeometry = mesh.geometry;
        } else if (mesh.name === 'ExteriorWallSconce') {
          sconceGeometry = mesh.geometry;
        }
      }
    });

    return {
      chimneyPotGeometry,
      chimneyPotMaterial,
      bollardGeometry,
      bollardCapGeometry,
      sconceGeometry,
      bronzeMaterial,
    };
  }, [gltf]);
}
