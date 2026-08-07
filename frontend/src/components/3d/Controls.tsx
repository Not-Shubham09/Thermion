import React from 'react';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';

interface ControlsProps {
  autoRotate?: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ autoRotate = false }) => {
  return (
    <DreiOrbitControls
      makeDefault
      enableDamping={true}
      dampingFactor={0.05}
      enableZoom={true}
      minDistance={2.5}
      maxDistance={12.0}
      maxPolarAngle={Math.PI / 2.05}
      minPolarAngle={Math.PI / 6}
      autoRotate={autoRotate}
      autoRotateSpeed={0.8}
      target={[0, 0, 0]}
    />
  );
};

export default Controls;
