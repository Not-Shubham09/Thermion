import React from 'react';

export const Lighting: React.FC = () => {
  return (
    <group>
      {/* Ambient Fill Light */}
      <ambientLight intensity={0.9} color="#ffffff" />

      {/* Main Directional Studio Key Light with Shadow Map */}
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />

      {/* Cyan Accent Rim Light */}
      <pointLight position={[-6, 4, -4]} intensity={1.5} color="#06b6d4" distance={15} />

      {/* Soft Bottom Fill Light */}
      <directionalLight position={[0, -5, 0]} intensity={0.4} color="#0284c7" />
    </group>
  );
};

export default Lighting;
