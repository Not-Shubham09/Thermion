import React from 'react';

export const BatteryPack: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Aluminum Battery Pack Housing Tray */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.16, 1.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Polycarbonate Top Protective Cover */}
      <mesh position={[0, 0.09, 0]} castShadow>
        <boxGeometry args={[2.46, 0.02, 1.41]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          transparent
          opacity={0.5}
          roughness={0.05}
          metalness={0.9}
          transmission={0.8}
          clearcoat={1.0}
        />
      </mesh>

      {/* Nickel High-Voltage Terminal Posts */}
      <mesh position={[1.1, 0.12, 0.5]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.1} />
      </mesh>
      <mesh position={[1.1, 0.12, -0.5]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
        <meshStandardMaterial color="#ef4444" metalness={0.95} roughness={0.1} />
      </mesh>
    </group>
  );
};

export default BatteryPack;
