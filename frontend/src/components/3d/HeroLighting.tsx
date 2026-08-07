import React from 'react';

export const HeroLighting: React.FC = () => {
  return (
    <group>
      {/* Soft Ambient Base in Dark Luxury Tone */}
      <ambientLight intensity={0.45} color="#0b1020" />

      {/* Main Soft Key Directional Light with Shadows */}
      <directionalLight
        position={[8, 14, 8]}
        intensity={2.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />

      {/* Electric Blue Cinematic Rim Light */}
      <directionalLight position={[-9, 7, -9]} intensity={3.5} color="#0070f3" />

      {/* Soft Cyan Fill Light */}
      <directionalLight position={[6, 4, -6]} intensity={1.5} color="#06b6d4" />

      {/* Floor Bounce Light */}
      <pointLight position={[0, -0.5, 0]} intensity={1.2} color="#38bdf8" distance={8} />
    </group>
  );
};

export default HeroLighting;
