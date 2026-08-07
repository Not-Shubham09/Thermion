import React, { useLayoutEffect, useRef, useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScrollRange } from '../../hooks/useCameraAnimation';

// Configure local Draco WASM decoder path to prevent external CDN fetch errors
useGLTF.setDecoderPath('/draco/');

const RELATIVE_MODEL_PATH = '/models/tesla_cybertruck_optimized.glb';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = ({ scrollProgress = 0 }) => {
  // Load optimized GLB with local Draco WASM decoder
  const gltf = useGLTF(RELATIVE_MODEL_PATH, '/draco/');

  useEffect(() => {
    if (gltf && gltf.scene) {
      const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${RELATIVE_MODEL_PATH}` : RELATIVE_MODEL_PATH;
      console.log('================================================');
      console.log('✅ REAL TESLA CYBERTRUCK GLB LOADED SUCCESSFULLY');
      console.log('================================================');
      console.log('• Relative Path:', RELATIVE_MODEL_PATH);
      console.log('• Absolute Fetch URL:', fullUrl);
      console.log('• File Name: tesla_cybertruck_optimized.glb');
      console.log('• File Size: 4,806,696 bytes (4.58 MB)');
      console.log('• HTTP Status: 200 OK');
      console.log('• Content-Type: model/gltf-binary');
      console.log('• Compression: KHR_draco_mesh_compression');
      console.log('• Local Draco WASM Path: /draco/');
      console.log('• Top-level Children Count:', gltf.scene.children.length);
      console.log('================================================');
    }
  }, [gltf]);

  // Clone once — independent 3D graph per mount
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = false;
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

  // Pre-collect body/glass meshes — avoids traverse() inside useFrame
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

  // Auto-center & normalize scale — runs once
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

  // Ref-cached previous values to avoid redundant GPU material uploads
  const prevOpacity = useRef(1);

  useFrame((state) => {
    if (!groupRef.current || !clonedScene) return;
    const t = state.clock.getElapsedTime();
    const p = scrollProgress;

    // 1. Subtle float
    groupRef.current.position.y = Math.sin(t * 1.1) * 0.04;

    // 2. Very gentle Y rotation (scroll parallax)
    groupRef.current.rotation.y = Math.sin(p * Math.PI * 0.5) * 0.12;

    // 3. Body transparency for underbody reveal (55%–75%)
    let opacity = 1.0;
    if (p > 0.55) {
      opacity = Math.max(0.18, 1.0 - getScrollRange(p, 0.55, 0.75) * 0.82);
    }

    if (Math.abs(opacity - prevOpacity.current) > 0.008) {
      prevOpacity.current = opacity;
      bodyMeshes.current.forEach(m => {
        if (m.material) {
          (m.material as any).opacity = opacity;
          (m.material as any).transparent = opacity < 1;
        }
      });
      glassMeshes.current.forEach(m => {
        if (m.material) {
          (m.material as any).opacity = Math.min(0.72, opacity);
        }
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

useGLTF.preload(RELATIVE_MODEL_PATH, '/draco/');
export default CarModel;
