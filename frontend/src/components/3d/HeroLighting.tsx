import React from 'react';

export const HeroLighting: React.FC = () => {
  return (
    <group>
      {/* Ambient Fill Light */}
      <ambientLight intensity={0.4} color="#0f172a" />

      {/* Main Directional Key Light with Shadows */}
      <directionalLight
        position={[10, 15, 10]}
        intensity={2.8}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0001}
      />

      {/* Cyan Rim Key Accent Light */}
      <directionalLight position={[-10, 8, -10]} intensity={2.0} color="#06b6d4" />

      {/* Amber Secondary Ground Fill */}
      <pointLight position={[0, -2, 6]} intensity={1.5} color="#f59e0b" distance={20} />

      {/* Overhead Vehicle Spotlight */}
      <spotLight
        position={[0, 12, 0]}
        intensity={2.0}
        angle={0.6}
        penumbra={0.8}
        color="#38bdf8"
        castShadow
      />
    </group>
  );
};

export default HeroLighting;
