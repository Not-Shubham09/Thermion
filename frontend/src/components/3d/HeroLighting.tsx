import React from 'react';

// PERF: Shadow map reduced from 2048×2048 → 512×512 (16× less shadow render cost).
// Removed second castShadow spotlight (only one shadow-casting light needed).
// Removed amber point light (redundant fill — ambient + directional is sufficient).
export const HeroLighting: React.FC = () => {
  return (
    <group>
      {/* Soft ambient base */}
      <ambientLight intensity={0.35} color="#f8fafc" />

      {/* Main key directional with tight 512×512 shadow map */}
      <directionalLight
        position={[8, 12, 8]}
        intensity={2.4}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.001}
      />

      {/* Cyan rim accent — no shadow */}
      <directionalLight position={[-8, 6, -8]} intensity={1.4} color="#06b6d4" />
    </group>
  );
};

export default HeroLighting;
