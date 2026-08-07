import React from 'react';
import { Environment as DreiEnvironment } from '@react-three/drei';

interface EnvironmentProps {
  scrollProgress?: number;
}

export const Environment: React.FC<EnvironmentProps> = () => {
  return (
    <group>
      {/* City environment reflections for realistic metallic body paint */}
      <DreiEnvironment preset="city" />

      {/* Atmospheric subtle fog */}
      <fog attach="fog" args={['#f8fafc', 12, 35]} />
    </group>
  );
};

export default Environment;
