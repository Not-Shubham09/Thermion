import React from 'react';
import { Lighting } from './Lighting';

interface StudioLightingProps {
  scrollProgress?: number;
}

export const StudioLighting: React.FC<StudioLightingProps> = ({ scrollProgress = 0 }) => {
  return (
    <group>
      <Lighting scrollProgress={scrollProgress} />

      {/* Showroom Volumetric Soft Key Light */}
      <spotLight
        position={[0, 10, 0]}
        intensity={2.2}
        color="#ffffff"
        angle={Math.PI / 3}
        penumbra={0.9}
        castShadow
      />

      {/* Cyan & Silver Dual Rim Lights for Luxury Silhouette */}
      <pointLight position={[5, 2, 4]} intensity={1.5} color="#38bdf8" />
      <pointLight position={[-5, 2, -4]} intensity={1.5} color="#06b6d4" />
    </group>
  );
};

export default StudioLighting;
