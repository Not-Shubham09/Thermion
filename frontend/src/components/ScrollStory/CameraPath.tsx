import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraPathProps {
  scrollProgress?: number;
}

export const CameraPath: React.FC<CameraPathProps> = ({ scrollProgress = 0 }) => {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(4.5, 1.8, 4.8));
  const targetLook = useRef(new THREE.Vector3(0, 0.3, 0));

  useFrame(() => {
    // Dynamic angle shift on scroll
    const angle = scrollProgress * Math.PI * 0.4;
    const radius = 5.8;
    const x = Math.sin(angle + 0.7) * radius;
    const z = Math.cos(angle + 0.7) * radius;
    const y = 1.8 - scrollProgress * 0.4;

    targetPos.current.set(x, y, z);
    camera.position.lerp(targetPos.current, 0.08);
    camera.lookAt(targetLook.current);
  });

  return null;
};

export default CameraPath;
