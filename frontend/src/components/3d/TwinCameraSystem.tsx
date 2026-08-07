import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TwinCameraSystemProps {
  resetCameraTrigger?: number;
}

export const TwinCameraSystem: React.FC<TwinCameraSystemProps> = ({ resetCameraTrigger = 0 }) => {
  const { camera } = useThree();
  const defaultPos = useRef(new THREE.Vector3(4.8, 3.6, 5.0));

  useEffect(() => {
    if (resetCameraTrigger > 0) {
      camera.position.copy(defaultPos.current);
      camera.lookAt(0, 0, 0);
    }
  }, [resetCameraTrigger, camera]);

  return null;
};

export default TwinCameraSystem;
