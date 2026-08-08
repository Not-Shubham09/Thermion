import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraChoreographyProps {
  scrollProgress: number; // 0.0 to 1.0
}

export const CinematicCameraChoreography: React.FC<CameraChoreographyProps> = ({ scrollProgress }) => {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 1.8, 6.0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.5, 0));

  useFrame((_, delta) => {
    const p = Math.min(1.0, Math.max(0.0, scrollProgress));
    const lerpFactor = Math.min(1.0, 5.0 * delta);

    if (p < 0.15) {
      // Story Beat 1: Logo & Dramatic Hero Entrance
      const t = p / 0.15;
      targetPos.current.set(
        Math.sin(t * Math.PI * 0.3) * 5.5,
        1.8 + t * 0.4,
        Math.cos(t * Math.PI * 0.3) * 5.5
      );
      targetLookAt.current.set(0, 0.6, 0);
    } else if (p < 0.35) {
      // Story Beat 2: Smooth 360 Vehicle Turn Orbit
      const t = (p - 0.15) / 0.20;
      const angle = t * Math.PI * 1.2;
      targetPos.current.set(
        Math.sin(angle) * 5.2,
        1.5 + Math.sin(t * Math.PI) * 0.5,
        Math.cos(angle) * 5.2
      );
      targetLookAt.current.set(0, 0.5, 0);
    } else if (p < 0.55) {
      // Story Beat 3: Side Profile & Mechanical Body Articulation
      const t = (p - 0.35) / 0.20;
      targetPos.current.set(
        3.8 - t * 0.6,
        1.2 + t * 0.8,
        3.2 - t * 0.5
      );
      targetLookAt.current.set(0, 0.3, 0);
    } else if (p < 0.75) {
      // Story Beat 4: Battery Pack Exploded Layer Elevation
      const t = (p - 0.55) / 0.20;
      targetPos.current.set(
        2.2 - t * 0.8,
        2.4 + t * 0.6,
        2.5 - t * 0.5
      );
      targetLookAt.current.set(0, 0.2, 0);
    } else if (p < 0.90) {
      // Story Beat 5: Macro Zoom into Selected Cell Core
      const t = (p - 0.75) / 0.15;
      targetPos.current.set(
        0.8 - t * 0.4,
        0.9 - t * 0.2,
        1.1 - t * 0.4
      );
      targetLookAt.current.set(0.1, 0.25, 0.1);
    } else {
      // Story Beat 6: Transition into Digital Twin Dashboard View
      targetPos.current.set(3.2, 2.5, 3.8);
      targetLookAt.current.set(0, 0, 0);
    }

    // Smooth Damped Lerp for Cinematic Camera Motion
    camera.position.lerp(targetPos.current, lerpFactor);
    
    // Smooth LookAt Vector Lerp
    const currentLookAt = (camera as any)._lookAtTarget || new THREE.Vector3(0, 0.5, 0);
    currentLookAt.lerp(targetLookAt.current, lerpFactor);
    camera.lookAt(currentLookAt);
    (camera as any)._lookAtTarget = currentLookAt;
  });

  return null;
};
