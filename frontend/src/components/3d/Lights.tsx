import React from 'react';

export const Lights: React.FC = () => {
  return (
    <group>
      {/* Ambient Fill Light */}
      <ambientLight intensity={0.4} color="#0f172a" />

      {/* Main Directional Key Light with Shadows */}
      <directionalLight
        position={[8, 12, 8]}
        intensity={2.5}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0001}
      />

      {/* Cyan Rim Accent Light */}
      <directionalLight position={[-8, 6, -8]} intensity={1.8} color="#06b6d4" />

      {/* Amber Secondary Rim Light */}
      <pointLight position={[0, -4, 5]} intensity={1.2} color="#f59e0b" distance={15} />

      {/* Subtle Top Overhead Soft Spot */}
      <spotLight
        position={[0, 10, 0]}
        intensity={1.5}
        angle={0.6}
        penumbra={0.8}
        color="#38bdf8"
      />
    </group>
  );
};

export default Lights;
