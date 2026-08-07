import React from 'react';

interface VehicleBodyProps {
  opacity: number;
}

export const VehicleBody: React.FC<VehicleBodyProps> = ({ opacity }) => {
  const isTransparent = opacity < 0.98;

  return (
    <group position={[0, 0.45, 0]}>
      {/* Outer Aerodynamic Body Paint Shell */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.65, 1.6]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.9}
          roughness={0.15}
          envMapIntensity={1.2}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>

      {/* Panoramic Cyan Glass Canopy Roof */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.8, 0.45, 1.3]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          transparent
          opacity={opacity * 0.4}
          roughness={0.05}
          metalness={0.9}
          transmission={0.85}
          thickness={0.4}
          clearcoat={1.0}
        />
      </mesh>
    </group>
  );
};

export default VehicleBody;
