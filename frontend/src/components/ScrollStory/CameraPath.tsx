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
  const mouse = useMouseParallax();
  const currentPos = useRef(new THREE.Vector3(5.2, 3.2, 5.8));
  const currentTarget = useRef(new THREE.Vector3(0, 0.3, 0));

  useFrame(() => {
    const { pos: targetPos, target: lookTarget } = getCameraState(scrollProgress);

    // Apply subtle mouse parallax offset
    const targetWithMouse = targetPos.clone().add(
      new THREE.Vector3(mouse.x * 0.4, mouse.y * 0.3, 0)
    );

    // Smooth lerp interpolation (0.05 speed factor)
    currentPos.current.lerp(targetWithMouse, 0.05);
    currentTarget.current.lerp(lookTarget, 0.05);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
};

export default CameraPath;
