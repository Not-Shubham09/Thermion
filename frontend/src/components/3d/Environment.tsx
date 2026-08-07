import React from 'react';
import { Environment as DreiEnvironment } from '@react-three/drei';

export const Environment: React.FC = () => {
  return (
    <group>
      {/* City environment reflections for realistic metallic body paint */}
      <DreiEnvironment preset="city" environmentIntensity={1.2} />

      {/* Atmospheric dark fog */}
      <fog attach="fog" args={['#040507', 8, 30]} />
    </group>
  );
};

export default Environment;
