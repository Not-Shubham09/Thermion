import React from 'react';

interface VehicleDoorsProps {
  doorAngle: number;
  opacity: number;
}

export const VehicleDoors: React.FC<VehicleDoorsProps> = ({ doorAngle, opacity }) => {
  return (
    <group position={[0, 0.45, 0]}>
      {/* Left Driver Side Door */}
      <group position={[0, 0, 0.8]} rotation={[0, doorAngle, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.55, 0.05]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.85}
            roughness={0.2}
            transparent={opacity < 0.98}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Right Passenger Side Door */}
      <group position={[0, 0, -0.8]} rotation={[0, -doorAngle, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.55, 0.05]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.85}
            roughness={0.2}
            transparent={opacity < 0.98}
            opacity={opacity}
          />
        </mesh>
      </group>
    </group>
  );
};

export default VehicleDoors;
