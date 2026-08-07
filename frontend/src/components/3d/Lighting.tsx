import React from 'react';

export const Lighting: React.FC = () => {
  return (
    <group>
      {/* Base Ambient Light */}
      <ambientLight intensity={0.45} color="#0b1020" />

      {/* Studio Hemisphere Light */}
      <hemisphereLight
        args={['#06b6d4', '#040507', 0.8]}
        position={[0, 50, 0]}
      />

      {/* Key Studio Directional Light with Shadows */}
      <directionalLight
        position={[8, 14, 6]}
        intensity={2.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={25}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />

      {/* Electric Blue Rim Light */}
      <directionalLight position={[-8, 6, -6]} intensity={3.0} color="#0070f3" />
    </group>
  );
};

export default Lighting;
