import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type CameraPresetView = 'PACK_OVERVIEW' | 'CELL_FOCUS' | 'CORE_SLICE' | 'COOLING_LOOP';

interface CameraProps {
  presetView: CameraPresetView;
}

const PRESET_POSITIONS: Record<CameraPresetView, [number, number, number]> = {
  PACK_OVERVIEW: [4.5, 3.8, 5.2],
  CELL_FOCUS: [1.8, 1.2, 2.2],
  CORE_SLICE: [0.0, 4.5, 0.1],
  COOLING_LOOP: [3.5, 0.8, 4.0]
};

const PRESET_TARGETS: Record<CameraPresetView, [number, number, number]> = {
  PACK_OVERVIEW: [0, 0, 0],
  CELL_FOCUS: [0.2, 0.2, 0.2],
  CORE_SLICE: [0, 0, 0],
  COOLING_LOOP: [0, -0.5, 0]
};

export const CameraController: React.FC<CameraProps> = ({ presetView }) => {
  const { camera } = useThree();
  const targetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_POSITIONS[presetView]));

  useEffect(() => {
    const [x, y, z] = PRESET_POSITIONS[presetView] || PRESET_POSITIONS.PACK_OVERVIEW;
    targetPosRef.current.set(x, y, z);
  }, [presetView]);

  useFrame((_, delta) => {
    // Smooth lerp camera movement
    camera.position.lerp(targetPosRef.current, delta * 3.0);
  });

  return null;
};

export default CameraController;
