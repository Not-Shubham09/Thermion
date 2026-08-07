import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MODEL_PATH = '/models/tesla_model3/scene.gltf';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = ({ scrollProgress = 0 }) => {
  // Standard Drei loader for GLTF 2.0
  const { scene } = useGLTF(MODEL_PATH);

  // Clone scene for independent lifecycle & apply optimization
  const clonedScene = useMemo(() => {
    if (!scene) return null;
    const cloned = scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = true;
      }
    });

    return cloned;
  }, [scene]);

  const groupRef = useRef<THREE.Group>(null);

  // Auto-center using Box3, scale to ~4.5m (occupying 60-70% hero view), align bottom y=0
  useLayoutEffect(() => {
    if (!clonedScene) return;

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 4.5;
    const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.position.set(
      -center.x * scaleFactor,
      -box.min.y * scaleFactor,
      -center.z * scaleFactor
    );
  }, [clonedScene]);

  // Subtle floating & rotation on scroll
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 1.2) * 0.03;
    groupRef.current.rotation.y = Math.sin(scrollProgress * Math.PI * 0.5) * 0.15;
  });

  if (!clonedScene) return null;

  return (
    <group ref={groupRef} rotation={[0, -Math.PI / 4, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
};

// Standard Drei model preload
useGLTF.preload(MODEL_PATH);

export default CarModel;
