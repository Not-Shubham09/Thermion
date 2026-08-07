import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type FocusMode = 'HERO' | 'VEHICLE' | 'BATTERY';

interface HeroCameraProps {
  focusMode: FocusMode;
}

const FOCUS_POSITIONS: Record<FocusMode, [number, number, number]> = {
  HERO: [5.2, 3.2, 5.8],
  VEHICLE: [3.8, 1.8, 4.2],
  BATTERY: [0.0, 4.2, 0.2]
};

const FOCUS_TARGETS: Record<FocusMode, [number, number, number]> = {
  HERO: [0, 0.2, 0],
  VEHICLE: [0, 0.4, 0],
  BATTERY: [0, -0.2, 0]
};

export const HeroCamera: React.FC<HeroCameraProps> = ({ focusMode }) => {
  const { camera, pointer } = useThree();
  const targetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(...FOCUS_POSITIONS[focusMode]));
  const targetLookRef = useRef<THREE.Vector3>(new THREE.Vector3(...FOCUS_TARGETS[focusMode]));

  useEffect(() => {
    const [px, py, pz] = FOCUS_POSITIONS[focusMode] || FOCUS_POSITIONS.HERO;
    const [tx, ty, tz] = FOCUS_TARGETS[focusMode] || FOCUS_TARGETS.HERO;
    targetPosRef.current.set(px, py, pz);
    targetLookRef.current.set(tx, ty, tz);
  }, [focusMode]);

  useFrame((_, delta) => {
    // Mouse parallax offset calculation
    const parallaxX = pointer.x * 0.4;
    const parallaxY = pointer.y * 0.3;

    const desiredPos = targetPosRef.current.clone();
    desiredPos.x += parallaxX;
    desiredPos.y += parallaxY;

    // Interpolate camera position and target
    camera.position.lerp(desiredPos, delta * 2.8);
    camera.lookAt(targetLookRef.current);
  });

  return null;
};

export default HeroCamera;
