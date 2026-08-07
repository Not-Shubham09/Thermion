import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getRevealState } from './Animation/ScrollTimeline';
import { ModularBatteryPack } from './ModularBatteryPack';

const MODEL_PATH = '/models/tesla_model3/scene.gltf';
const DRACO_PATH = '/draco/';

interface TeslaModel3Props {
  scrollProgress?: number;
}

export const TeslaModel3: React.FC<TeslaModel3Props> = ({ scrollProgress = 0 }) => {
  const { scene, cameras } = useGLTF(MODEL_PATH, DRACO_PATH);
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const partsRef = useRef<{ [key: string]: THREE.Object3D[] }>({});

  const revealState = getRevealState(scrollProgress);

  // Clone scene & index node parts for staggered scroll explosion
  const { clonedScene, meshCount, materialsCount } = useMemo(() => {
    if (!scene) return { clonedScene: null, meshCount: 0, materialsCount: 0 };
    const cloned = scene.clone(true);

    let count = 0;
    const materialsSet = new Set<string>();
    const categorizedParts: { [key: string]: THREE.Object3D[] } = {
      bumpFront: [],
      bumpRear: [],
      doorsLeft: [],
      doorsRight: [],
      roofGlass: [],
      interior: [],
      wheelsLeft: [],
      wheelsRight: [],
      bodyShell: []
    };

    cloned.traverse((child) => {
      child.visible = true;
      const lowerName = (child.name || '').toLowerCase();

      // Categorize nodes for staggered movement
      if (lowerName.includes('front_bumper') || lowerName.includes('bump_front')) {
        categorizedParts.bumpFront.push(child);
      } else if (lowerName.includes('rear_bumper') || lowerName.includes('bump_rear') || lowerName.includes('boot')) {
        categorizedParts.bumpRear.push(child);
      } else if (lowerName.includes('door_lf') || lowerName.includes('door_lr')) {
        categorizedParts.doorsLeft.push(child);
      } else if (lowerName.includes('door_rf') || lowerName.includes('door_rr')) {
        categorizedParts.doorsRight.push(child);
      } else if (lowerName.includes('glass') || lowerName.includes('windscreen') || lowerName.includes('roof')) {
        categorizedParts.roofGlass.push(child);
      } else if (lowerName.includes('seat') || lowerName.includes('inter') || lowerName.includes('movsteer')) {
        categorizedParts.interior.push(child);
      } else if (lowerName.includes('wheels.001') || lowerName.includes('hub_l')) {
        categorizedParts.wheelsLeft.push(child);
      } else if (lowerName.includes('wheels') || lowerName.includes('hub_r')) {
        categorizedParts.wheelsRight.push(child);
      } else if ((child as THREE.Mesh).isMesh) {
        categorizedParts.bodyShell.push(child);
      }

      if ((child as THREE.Mesh).isMesh) {
        count++;
        const mesh = child as THREE.Mesh;
        mesh.visible = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((mat) => {
            mat.visible = true;
            mat.side = THREE.DoubleSide;
            materialsSet.add(mat.name || mat.type);

            const matName = (mat.name || '').toLowerCase();
            if (matName.includes('glass')) {
              mat.transparent = true;
              mat.opacity = 0.4;
              (mat as THREE.MeshStandardMaterial).roughness = 0.05;
              (mat as THREE.MeshStandardMaterial).metalness = 0.1;
              (mat as THREE.MeshStandardMaterial).color = new THREE.Color('#06b6d4');
            } else if (matName.includes('primary') || matName.includes('putih') || matName.includes('body')) {
              mat.transparent = false;
              mat.opacity = 1.0;
              (mat as THREE.MeshStandardMaterial).metalness = 0.85;
              (mat as THREE.MeshStandardMaterial).roughness = 0.18;
              (mat as THREE.MeshStandardMaterial).envMapIntensity = 2.2;
            } else if (matName.includes('chrome') || matName.includes('belt')) {
              (mat as THREE.MeshStandardMaterial).metalness = 1.0;
              (mat as THREE.MeshStandardMaterial).roughness = 0.05;
              (mat as THREE.MeshStandardMaterial).envMapIntensity = 3.0;
            } else if (matName.includes('light') || matName.includes('red') || matName.includes('tembus')) {
              (mat as THREE.MeshStandardMaterial).emissive = new THREE.Color(matName.includes('red') ? '#ef4444' : '#06b6d4');
              (mat as THREE.MeshStandardMaterial).emissiveIntensity = 2.0;
            }
            mat.needsUpdate = true;
          });
        }
      }
    });

    partsRef.current = categorizedParts;

    console.log('================================================');
    console.log('🚗 GLTF MODEL INSPECTED & ANIMATION READY');
    console.log('• Total Meshes:', count);
    console.log('• Total Materials:', materialsSet.size);
    console.log('================================================');

    return { clonedScene: cloned, meshCount: count, materialsCount: materialsSet.size };
  }, [scene, cameras]);

  // Compute Box3, scale to 6.0 units, center at origin
  useLayoutEffect(() => {
    if (!clonedScene) return;

    clonedScene.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(clonedScene);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const rawCenter = rawBox.getCenter(new THREE.Vector3());

    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
    const targetSize = 6.0;
    const scaleFactor = maxDim > 0 && !isNaN(maxDim) ? targetSize / maxDim : 1;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.updateMatrixWorld(true);

    const posX = isNaN(rawCenter.x) ? 0 : -rawCenter.x * scaleFactor;
    const posY = isNaN(rawBox.min.y) ? 0 : -rawBox.min.y * scaleFactor;
    const posZ = isNaN(rawCenter.z) ? 0 : -rawCenter.z * scaleFactor;

    clonedScene.position.set(posX, posY, posZ);
    clonedScene.rotation.set(0, 0, 0);
    clonedScene.updateMatrixWorld(true);
  }, [clonedScene]);

  // Smooth scroll-driven 7-stage mechanical sequence and camera spline in useFrame
  useFrame((state) => {
    if (!clonedScene) return;

    const t = state.clock.getElapsedTime();
    const mouseX = state.pointer.x * 0.4;
    const mouseY = state.pointer.y * 0.2;

    // 1. Mechanical Articulation (Section 2)
    partsRef.current.doorsLeft?.forEach((p) => {
      p.rotation.y = -revealState.doorsAngle;
    });
    partsRef.current.doorsRight?.forEach((p) => {
      p.rotation.y = revealState.doorsAngle;
    });
    partsRef.current.bumpFront?.forEach((p) => {
      p.rotation.x = -revealState.hoodAngle * 0.8;
      p.position.z = revealState.bodyPanelsSlide * 1.2;
    });
    partsRef.current.bumpRear?.forEach((p) => {
      p.rotation.x = revealState.trunkAngle;
      p.position.z = -revealState.bodyPanelsSlide * 1.2;
    });

    // 2. Panel & Interior Separation (Section 3)
    partsRef.current.roofGlass?.forEach((p) => {
      p.position.y = (revealState.roofLiftY + revealState.glassLiftY) * 1.2;
    });
    partsRef.current.interior?.forEach((p) => {
      p.position.y = revealState.seatsShiftY * 1.0;
    });
    partsRef.current.wheelsLeft?.forEach((p) => {
      p.position.x = -revealState.bodyPanelsSlide * 0.8;
    });
    partsRef.current.wheelsRight?.forEach((p) => {
      p.position.x = revealState.bodyPanelsSlide * 0.8;
    });

    // 3. Vehicle Chassis Lift (Section 4)
    clonedScene.position.y = revealState.chassisLiftY;

    // 4. Body opacity reduction during Battery Reveal (Section 4, 5, 6)
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (!m.name.toLowerCase().includes('glass')) {
              m.transparent = revealState.bodyOpacity < 0.95;
              m.opacity = revealState.bodyOpacity;
              m.needsUpdate = true;
            }
          });
        }
      }
    });

    // 5. Cinematic Spline Camera with Mouse Parallax (Sections 1 to 7)
    const targetCamPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3(0, 0.8, 0);

    const s = revealState.stageIndex;

    if (s === 1) {
      // Section 1: Intro - Slow Orbit
      const angle = t * 0.12;
      targetCamPos.set(Math.sin(angle) * 7.5 + mouseX, 2.5 + mouseY, Math.cos(angle) * 7.5);
    } else if (s === 2) {
      // Section 2: Mechanical Opening Side View
      targetCamPos.set(6.5 + mouseX, 2.2 + mouseY, 4.5);
      targetLookAt.set(0, 0.6, 0);
    } else if (s === 3) {
      // Section 3: Sequential Disassembly 3/4 High View
      targetCamPos.set(5.8 + mouseX, 3.8 + mouseY, 5.0);
      targetLookAt.set(0, 1.2, 0);
    } else if (s === 4) {
      // Section 4: Fitted Underbody Battery Focus (Low Angle Zoom)
      targetCamPos.set(4.0 + mouseX, 1.2 + mouseY, 4.0);
      targetLookAt.set(0, 0.15, 0);
    } else if (s === 5) {
      // Section 5: Battery Internal Opening & Cell Modules Focus
      targetCamPos.set(2.8 + mouseX, 2.5 + mouseY, 3.8);
      targetLookAt.set(0, 0.2, 0);
    } else if (s === 6) {
      // Section 6: AI System & PINN Neural Perspective
      targetCamPos.set(-4.2 + mouseX, 2.2 + mouseY, 4.2);
      targetLookAt.set(0, 0.5, 0);
    } else {
      // Section 7: Final Reassembled Hero Shot
      const heroAngle = t * 0.08;
      targetCamPos.set(Math.sin(heroAngle) * 8.0 + mouseX, 2.8 + mouseY, Math.cos(heroAngle) * 8.0);
    }

    camera.position.lerp(targetCamPos, 0.04);
    camera.lookAt(targetLookAt);
  });

  if (!clonedScene) return null;

  return (
    <group ref={groupRef}>
      {/* Real Tesla Model 3 GLTF Scene */}
      <primitive object={clonedScene} />

      {/* Underbody Fitted Battery Pack (Stays fitted directly underneath the Tesla) */}
      <group position={[0, -0.05 + revealState.chassisLiftY + revealState.batteryExposeY, 0]}>
        <ModularBatteryPack coreTemp={38.4} />
      </group>
    </group>
  );
};

useGLTF.preload(MODEL_PATH, DRACO_PATH);
export default TeslaModel3;
