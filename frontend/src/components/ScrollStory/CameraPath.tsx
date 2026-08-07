import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getCameraState } from '../../hooks/useCameraAnimation';
import { useMouseParallax } from '../../hooks/useMouseParallax';

interface CameraPathProps {
  scrollProgress: number;
}

export const CameraPath: React.FC<CameraPathProps> = ({ scrollProgress }) => {
  const { camera } = useThree();
  // mouseRef is a React.MutableRefObject — read .current inside useFrame (zero re-renders)
  const mouseRef = useMouseParallax();
  const currentPos = useRef(new THREE.Vector3(5.2, 3.2, 5.8));
  const currentTarget = useRef(new THREE.Vector3(0, 0.3, 0));
  const tmpPos = useRef(new THREE.Vector3());

  useFrame(() => {
    const { pos: targetPos, target: lookTarget } = getCameraState(scrollProgress);

    // Apply subtle mouse parallax (read from ref — no setState)
    tmpPos.current
      .copy(targetPos)
      .addScaledVector(
        new THREE.Vector3(mouseRef.current.x, mouseRef.current.y, 0),
        0.35
      );

    // Smooth damped lerp — 0.05 = ~1 second settle time at 60fps
    currentPos.current.lerp(tmpPos.current, 0.05);
    currentTarget.current.lerp(lookTarget, 0.05);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
};

export default CameraPath;
