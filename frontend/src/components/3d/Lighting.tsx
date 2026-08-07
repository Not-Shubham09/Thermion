import React from 'react';

interface LightingProps {
  scrollProgress?: number;
}

export const Lighting: React.FC<LightingProps> = () => {
  return (
    <group>
      {/* Base Ambient Light */}
      <ambientLight intensity={0.6} color="#ffffff" />

      {/* Natural Sky/Ground Hemisphere Light */}
      <hemisphereLight
        args={['#f8fafc', '#0f172a', 0.8]}
        position={[0, 50, 0]}
      />

      {/* Key Studio Directional Light with Shadows */}
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.5}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />

      {/* Soft Blue Rim/Fill Light */}
      <directionalLight position={[-6, 4, -5]} intensity={0.6} color="#38bdf8" />
    </group>
  );
};

export default Lighting;
