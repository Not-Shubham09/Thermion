import React from 'react';

interface VehicleHoodProps {
  hoodAngle: number;
  rearHatchAngle: number;
  opacity: number;
}

export const VehicleHood: React.FC<VehicleHoodProps> = ({ hoodAngle, rearHatchAngle, opacity }) => {
  return (
    <group position={[0, 0.45, 0]}>
      {/* Front Hood Opening */}
      <group position={[1.0, 0.32, 0]} rotation={[0, 0, hoodAngle]}>
        <mesh castShadow position={[0.5, 0, 0]}>
          <boxGeometry args={[1.0, 0.04, 1.4]} />
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.9}
            roughness={0.15}
            transparent={opacity < 0.98}
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Rear Trunk Hatch Opening */}
      <group position={[-1.0, 0.32, 0]} rotation={[0, 0, -rearHatchAngle]}>
        <mesh castShadow position={[-0.5, 0, 0]}>
          <boxGeometry args={[1.0, 0.04, 1.4]} />
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.9}
            roughness={0.15}
            transparent={opacity < 0.98}
            opacity={opacity}
          />
        </mesh>
      </group>
    </group>
  );
};

export default VehicleHood;
