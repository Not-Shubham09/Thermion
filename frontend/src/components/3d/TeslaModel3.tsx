import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

const MODEL_PATH = '/models/tesla_model3/scene.gltf';

export const TeslaModel3: React.FC = () => {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  // Clone scene & configure all 176 meshes and materials for guaranteed visibility
  const clonedScene = useMemo(() => {
    if (!scene) return null;
    const cloned = scene.clone(true);

    cloned.traverse((child) => {
      child.visible = true;
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.visible = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false; // Disable frustum culling to prevent premature clipping

        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((mat) => {
            mat.visible = true;
            mat.side = THREE.DoubleSide; // Render both sides of polygons
            
            const matName = mat.name.toLowerCase();
            if (matName.includes('glass')) {
              mat.transparent = true;
              mat.opacity = 0.55;
            } else {
              mat.transparent = false;
              mat.opacity = 1.0;
            }
            mat.needsUpdate = true;
          });
        }
      }
    });

    return cloned;
  }, [scene]);

  // Compute Box3, scale to 6.0 units, recenter to (0, 0, 0), position camera, and log debug info
  useLayoutEffect(() => {
    if (!clonedScene) return;

    // Force update matrix world of all nodes before bounding box calculation
    clonedScene.updateMatrixWorld(true);

    // 1. Calculate raw bounding box & center
    const rawBox = new THREE.Box3().setFromObject(clonedScene);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const rawCenter = rawBox.getCenter(new THREE.Vector3());

    // 2. Auto-scale model so longest dimension is 6.0 units
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
    const targetSize = 6.0;
    const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.updateMatrixWorld(true);

    // 3. Recenter model to world origin (0, 0, 0)
    clonedScene.position.set(
      -rawCenter.x * scaleFactor,
      -rawBox.min.y * scaleFactor,
      -rawCenter.z * scaleFactor
    );
    clonedScene.updateMatrixWorld(true);

    // 4. Calculate transformed bounding box & sphere
    const scaledBox = new THREE.Box3().setFromObject(clonedScene);
    const scaledSize = scaledBox.getSize(new THREE.Vector3());
    const scaledCenter = scaledBox.getCenter(new THREE.Vector3());

    // 5. Position camera so entire vehicle fits inside viewport using bounding sphere
    const boundingSphere = scaledBox.getBoundingSphere(new THREE.Sphere());
    const perspectiveCam = camera as THREE.PerspectiveCamera;
    const fov = perspectiveCam.fov || 45;
    const distance = (boundingSphere.radius / Math.sin((fov * Math.PI / 180) / 2)) * 1.15;

    camera.position.set(
      scaledCenter.x + distance * 0.7,
      scaledCenter.y + distance * 0.35,
      scaledCenter.z + distance * 0.7
    );
    camera.lookAt(scaledCenter);
    camera.updateProjectionMatrix();

    // 6. Print required debug output in browser console
    console.log('================================================');
    console.log('🚗 TESLA MODEL LOADED');
    console.log('================================================');
    console.log('• Bounding Box Size:', `${scaledSize.x.toFixed(2)}m x ${scaledSize.y.toFixed(2)}m x ${scaledSize.z.toFixed(2)}m`);
    console.log('• Model Center:', `(${scaledCenter.x.toFixed(2)}, ${scaledCenter.y.toFixed(2)}, ${scaledCenter.z.toFixed(2)})`);
    console.log('• Model Scale Factor:', scaleFactor.toFixed(4));
    console.log('• Model Position:', `(${clonedScene.position.x.toFixed(2)}, ${clonedScene.position.y.toFixed(2)}, ${clonedScene.position.z.toFixed(2)})`);
    console.log('• Camera Position:', `(${camera.position.x.toFixed(2)}, ${camera.position.y.toFixed(2)}, ${camera.position.z.toFixed(2)})`);
    console.log('• Bounding Sphere Radius:', boundingSphere.radius.toFixed(2));
    console.log('================================================');
  }, [clonedScene, camera]);

  if (!clonedScene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
};

useGLTF.preload(MODEL_PATH);
export default TeslaModel3;
