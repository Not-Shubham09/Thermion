import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useMouseParallax } from '../../hooks/useMouseParallax';

export type CameraPresetView =
  | 'HERO'
  | 'VEHICLE'
  | 'BATTERY'
  | 'CELL'
  | 'PACK_OVERVIEW'
  | 'CELL_FOCUS'
  | 'CORE_SLICE'
  | 'COOLING_LOOP';

export const Camera: React.FC = () => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const mouseRef = useMouseParallax();

  useFrame(() => {
    if (!cameraRef.current) return;
    // Smooth lerp mouse parallax tilt
    const targetX = 5.2 + mouseRef.current.x * 0.8;
    const targetY = 3.2 + mouseRef.current.y * 0.5;

    cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, targetX, 0.05);
    cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, 0.05);
    cameraRef.current.lookAt(0, 0.3, 0);
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      position={[5.2, 3.2, 5.8]}
      fov={45}
      near={0.1}
      far={100}
    />
  );
};

export default Camera;
