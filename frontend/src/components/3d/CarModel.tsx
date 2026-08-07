import React, { useLayoutEffect, useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = ({ scrollProgress = 0 }) => {
  const { scene } = useGLTF('/models/tesla_cybertruck.glb');
  const groupRef = useRef<THREE.Group>(null);

  // Configure shadow casting, receiving, and material properties
  useEffect(() => {
    if (!scene) return;

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.needsUpdate = true;
          // Enhance PBR reflections for glass and body parts
          if (child.name.includes('Glass')) {
            mat.transparent = true;
            mat.opacity = 0.65;
            mat.roughness = 0.05;
            mat.metalness = 0.9;
          }
        }
      }
    });
  }, [scene]);

  // Center and normalize scale based on bounding box
  useLayoutEffect(() => {
    if (!scene) return;

    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Scale to standard ~3.8 unit length in 3D scene space
    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 3.8;
    const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1;

    scene.scale.setScalar(scaleFactor);
    scene.position.x = -center.x * scaleFactor;
    scene.position.y = -box.min.y * scaleFactor;
    scene.position.z = -center.z * scaleFactor;
  }, [scene]);

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <primitive object={scene} />
    </group>
  );
};

useGLTF.preload('/models/tesla_cybertruck.glb');
export default CarModel;
