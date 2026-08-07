import React, { useLayoutEffect, useRef, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = ({ scrollProgress = 0 }) => {
  // Load optimized 4.58 MB Draco-compressed Cybertruck GLB asset
  const gltf = useGLTF('/models/tesla_cybertruck_optimized.glb');

  // Clone scene so every mount/render instance has an independent 3D graph
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (mesh.material) {
          const mat = (mesh.material as THREE.Material).clone();
          mat.needsUpdate = true;

          if (child.name.toLowerCase().includes('glass')) {
            mat.transparent = true;
            (mat as any).opacity = 0.7;
            (mat as any).roughness = 0.05;
            (mat as any).metalness = 0.9;
          }
          mesh.material = mat;
        }
      }
    });

    return cloned;
  }, [gltf.scene]);

  const groupRef = useRef<THREE.Group>(null);

  // Auto-center and normalize scale based on bounding box
  useLayoutEffect(() => {
    if (!clonedScene) return;

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 3.8;
    const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.position.x = -center.x * scaleFactor;
    clonedScene.position.y = -box.min.y * scaleFactor;
    clonedScene.position.z = -center.z * scaleFactor;
  }, [clonedScene]);

  if (!clonedScene) return null;

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
};

useGLTF.preload('/models/tesla_cybertruck_optimized.glb');
export default CarModel;
