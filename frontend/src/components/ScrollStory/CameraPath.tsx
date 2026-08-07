import React from 'react';
import { useFrame, useThree } from '@react-three/fiber';

interface CameraPathProps {
  scrollProgress?: number;
}

export const CameraPath: React.FC<CameraPathProps> = () => {
  const { camera } = useThree();

  useFrame(() => {
    // Disable scroll camera movement: Position camera directly in front at x=0, y=2, z=8 looking at model center
    camera.position.set(0, 2, 8);
    camera.lookAt(0, 0.8, 0);
  });

  return null;
};

export default CameraPath;
