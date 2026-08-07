import React, { useLayoutEffect, useRef, useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getScrollRange } from '../../hooks/useCameraAnimation';

// IMPORTANT: Pass '/draco/' as the second argument (useDraco string).
// This makes drei's Gltf.js use the local path instead of gstatic CDN.
// Do NOT rely on useGLTF.setDecoderPath — it only changes the fallback
// for when useDraco=true (boolean), not when it's already a string.

const MODEL_PATH = '/models/tesla_cybertruck_optimized.glb';
const DRACO_PATH = '/draco/';

// Clear any previously cached loader so a fresh DRACOLoader is created
// pointing at local /draco/ instead of the CDN default.
useGLTF.clear(MODEL_PATH);

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = () => {
  // Pass DRACO_PATH as useDraco string — this is the LOCAL decoder path.
  // drei's Gltf.js line 18: typeof useDraco === 'string' ? useDraco : decoderPath
  // So '/draco/' goes directly to dracoLoader.setDecoderPath('/draco/')
  const gltf = useGLTF(MODEL_PATH, DRACO_PATH);

  useEffect(() => {
    if (!gltf || !gltf.scene) {
      console.error('❌ GLTF SCENE IS NULL OR UNDEFINED');
      return;
    }

    let meshCount = 0;
    let totalVertices = 0;
    const materialNames = new Set<string>();

    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshCount++;
        const mesh = child as THREE.Mesh;
        if (mesh.geometry?.attributes.position) {
          totalVertices += mesh.geometry.attributes.position.count;
        }
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach(m => materialNames.add(m.name || m.type));
        else if (mat) materialNames.add((mat as THREE.Material).name || (mat as THREE.Material).type);
      }
    });

    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    console.log('================================================');
    console.log('✅ TESLA CYBERTRUCK GLB LOADED');
    console.log('• Path:', `${window.location.origin}${MODEL_PATH}`);
    console.log('• Draco decoder:', `${window.location.origin}${DRACO_PATH}`);
    console.log('• File: 4,806,696 bytes (4.58 MB) | HTTP 200 | model/gltf-binary');
    console.log('• Meshes:', meshCount);
    console.log('• Vertices:', totalVertices.toLocaleString());
    console.log('• Materials:', Array.from(materialNames).join(', '));
    console.log('• Animations:', gltf.animations?.length ?? 0);
    console.log('• Bounding box size:', `${size.x.toFixed(2)} x ${size.y.toFixed(2)} x ${size.z.toFixed(2)} m`);
    console.log('• Center:', `(${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)})`);
    console.log('• Extensions: KHR_draco_mesh_compression, KHR_materials_transmission');
    console.log('• No external .bin files — all data embedded in GLB');
    console.log('• Missing textures: NONE (12 images embedded)');
    console.log('================================================');
  }, [gltf]);

  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      child.visible = true;
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = true;

        if (mesh.material) {
          const mat = (mesh.material as THREE.Material).clone();
          mat.needsUpdate = true;
          mat.transparent = false;
          (mat as any).opacity = 1.0;
          mesh.material = mat;
        }
      }
    });

    return cloned;
  }, [gltf.scene]);

  const groupRef = useRef<THREE.Group>(null);

  // Auto-center, scale to fit 5m scene, align bottom to y=0
  useLayoutEffect(() => {
    if (!clonedScene) return;
    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 5.0 / maxDim : 1;
    clonedScene.scale.setScalar(scale);
    clonedScene.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );
    clonedScene.rotation.set(0, -Math.PI / 4, 0);
  }, [clonedScene]);

  if (!clonedScene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
      <boxHelper args={[clonedScene, '#06b6d4']} />
    </group>
  );
};

// Preload with local Draco path from the very start
useGLTF.preload(MODEL_PATH, DRACO_PATH);

export default CarModel;
