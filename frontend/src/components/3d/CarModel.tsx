import React, { useLayoutEffect, useRef, useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = ({ scrollProgress = 0 }) => {
  // Load optimized 4.58 MB Draco-compressed GLB
  const gltf = useGLTF('/models/tesla_cybertruck_optimized.glb');

  // Clone once — independent 3D graph per mount
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = false; // Don't receive — only cast, saves shadow pass
        mesh.frustumCulled = true;

        if (mesh.material) {
          const mat = (mesh.material as THREE.Material).clone();
          mat.needsUpdate = true;

          const name = child.name.toLowerCase();
          if (name.includes('glass')) {
            mat.transparent = true;
            (mat as any).opacity = 0.72;
            (mat as any).roughness = 0.05;
            (mat as any).metalness = 0.9;
          }
          mesh.material = mat;
        }
      }
    });

    return cloned;
  }, [gltf.scene]);

  // Pre-collect body/glass meshes for O(n) indexed per-frame updates instead of traverse()
  const bodyMeshes = useRef<THREE.Mesh[]>([]);
  const glassMeshes = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    bodyMeshes.current = [];
    glassMeshes.current = [];
    if (!clonedScene) return;

    clonedScene.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = child.name.toLowerCase();
      if (name.includes('glass') || name.includes('roof')) {
        glassMeshes.current.push(mesh);
      } else if (name.includes('body')) {
        bodyMeshes.current.push(mesh);
      }
    });
  }, [clonedScene]);

  const groupRef = useRef<THREE.Group>(null);

  // Auto-center & normalize scale — runs once after scene clone
  useLayoutEffect(() => {
    if (!clonedScene) return;
    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 3.8 / maxDim : 1;
    clonedScene.scale.setScalar(scale);
    clonedScene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  }, [clonedScene]);

  // Ref-cached previous values to avoid redundant material writes
  const prevExplode = useRef(0);
  const prevOpacity = useRef(1);

  useFrame((state) => {
    if (!groupRef.current || !clonedScene) return;
    const t = state.clock.getElapsedTime();
    const p = scrollProgress;

    // 1. Subtle float (no rotation — avoid per-frame world matrix dirty for all children)
    groupRef.current.position.y = Math.sin(t * 1.1) * 0.04;

    // 2. Gentle Y-rotation tied to scroll (write directly, no setState)
    groupRef.current.rotation.y = Math.sin(p * Math.PI * 0.5) * 0.15;

    // 3. Exploded architecture offset (35%–60%)
    let explode = 0;
    if (p >= 0.35 && p <= 0.60) {
      explode = Math.sin(((p - 0.35) / 0.25) * Math.PI) * 0.3;
    }

    // 4. Body transparency for underbody reveal (60%–85%)
    let opacity = 1.0;
    if (p > 0.60) {
      opacity = Math.max(0.22, 1.0 - ((p - 0.60) / 0.25));
    }

    // Only write to materials when values actually change (avoid GPU uniform uploads every frame)
    if (Math.abs(explode - prevExplode.current) > 0.002) {
      prevExplode.current = explode;
      bodyMeshes.current.forEach(m => { m.position.y = explode * 0.35; });
      glassMeshes.current.forEach(m => { m.position.y = explode * 0.55; });
    }

    if (Math.abs(opacity - prevOpacity.current) > 0.005) {
      prevOpacity.current = opacity;
      bodyMeshes.current.forEach(m => {
        if (m.material) (m.material as any).opacity = opacity;
      });
      glassMeshes.current.forEach(m => {
        if (m.material) (m.material as any).opacity = Math.min(0.72, opacity);
      });
    }
  });

  if (!clonedScene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
};

// Preload so asset starts fetching immediately on module import
useGLTF.preload('/models/tesla_cybertruck_optimized.glb');
export default CarModel;
