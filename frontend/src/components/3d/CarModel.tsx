import React, { useLayoutEffect, useRef, useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// Configure local Draco WASM decoder path to prevent external CDN fetch errors
useGLTF.setDecoderPath('/draco/');

const MODEL_PATH = '/models/tesla_cybertruck_optimized.glb';

interface CarModelProps {
  scrollProgress?: number;
}

export const CarModel: React.FC<CarModelProps> = () => {
  // Load optimized GLB with local Draco WASM decoder
  const gltf = useGLTF(MODEL_PATH, '/draco/');

  // Print complete GLB scene hierarchy & metadata to console on load
  useEffect(() => {
    if (!gltf || !gltf.scene) {
      console.error('❌ INVISIBLE REASON: gltf or gltf.scene is null/undefined!');
      return;
    }

    console.log('================================================');
    console.log('🚗 GLTF SCENE LOADED: FULL DEBUG ANALYSIS');
    console.log('================================================');
    console.log('• Raw gltf.scene object:', gltf.scene);

    let meshCount = 0;
    let totalVertices = 0;
    let totalTriangles = 0;
    const materialNames = new Set<string>();
    const meshNames: string[] = [];

    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshCount++;
        const mesh = child as THREE.Mesh;
        meshNames.push(mesh.name || `Mesh_${meshCount}`);

        if (mesh.geometry) {
          const posAttr = mesh.geometry.attributes.position;
          if (posAttr) totalVertices += posAttr.count;
          if (mesh.geometry.index) {
            totalTriangles += mesh.geometry.index.count / 3;
          } else if (posAttr) {
            totalTriangles += posAttr.count / 3;
          }
        }

        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => materialNames.add(m.name || m.type));
        } else if (mesh.material) {
          materialNames.add(mesh.material.name || mesh.material.type);
        }
      }
    });

    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    console.log('• Number of Meshes:', meshCount);
    console.log('• Total Vertices:', totalVertices);
    console.log('• Total Triangles:', Math.round(totalTriangles));
    console.log('• Unique Materials:', Array.from(materialNames));
    console.log('• Animations Count:', gltf.animations ? gltf.animations.length : 0);
    console.log('• Raw Bounding Box Min:', `(${box.min.x.toFixed(2)}, ${box.min.y.toFixed(2)}, ${box.min.z.toFixed(2)})`);
    console.log('• Raw Bounding Box Max:', `(${box.max.x.toFixed(2)}, ${box.max.y.toFixed(2)}, ${box.max.z.toFixed(2)})`);
    console.log('• Raw Dimensions (W x H x D):', `${size.x.toFixed(2)}m x ${size.y.toFixed(2)}m x ${size.z.toFixed(2)}m`);
    console.log('• Raw Center Point:', `(${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)})`);
    console.log('• Scene Position:', gltf.scene.position);
    console.log('• Scene Scale:', gltf.scene.scale);
    console.log('• Mesh Names (First 10):', meshNames.slice(0, 10));

    if (meshCount === 0) {
      console.error('❌ INVISIBLE REASON: gltf.scene contains 0 mesh objects!');
    } else if (size.x === 0 || size.y === 0 || size.z === 0) {
      console.error('❌ INVISIBLE REASON: Bounding box size has 0 dimension!');
    } else {
      console.log('✅ Tesla GLB model verified valid and ready to render.');
    }
    console.log('================================================');
  }, [gltf]);

  // Clone scene & ensure every single mesh is fully visible with opaque material
  const clonedScene = useMemo(() => {
    if (!gltf.scene) return null;
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      child.visible = true; // Force visible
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
  const boxHelperRef = useRef<THREE.BoxHelper>(null);

  // Auto-center, scale to 5 meters, and align bottom to Y = 0
  useLayoutEffect(() => {
    if (!clonedScene) return;

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 5.0; // Fit inside 5-meter scene as requested
    const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.position.set(-center.x * scaleFactor, -box.min.y * scaleFactor, -center.z * scaleFactor);
    clonedScene.rotation.set(0, -Math.PI / 4, 0); // Rotate 45deg for three-quarter front view
  }, [clonedScene]);

  if (!clonedScene) return null;

  return (
    <group ref={groupRef}>
      {/* Real Tesla GLB Primitive Object */}
      <primitive object={clonedScene} />

      {/* Visual Bounding Box Helper around the model */}
      <boxHelper ref={boxHelperRef} args={[clonedScene, '#06b6d4']} />
    </group>
  );
};

useGLTF.preload(MODEL_PATH, '/draco/');
export default CarModel;
