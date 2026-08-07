import React from 'react';

interface VehicleChassisProps {
  suspensionDropY: number;
}

export const VehicleChassis: React.FC<VehicleChassisProps> = ({ suspensionDropY }) => {
  return (
    <group position={[0, suspensionDropY, 0]}>
      
      {/* Internal Steel Spaceframe Chassis Pillars */}
      {[-1.2, 0, 1.2].map((x, idx) => (
        <mesh key={`frame_${idx}`} position={[x, 0.45, 0]}>
          <boxGeometry args={[0.08, 0.55, 1.45]} />
          <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} wireframe />
        </mesh>
      ))}

      {/* Front LED Headlights & Rear Lights */}
      <mesh position={[1.61, 0.45, 0.5]}>
        <boxGeometry args={[0.02, 0.12, 0.35]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[1.61, 0.45, -0.5]}>
        <boxGeometry args={[0.02, 0.12, 0.35]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[-1.61, 0.45, 0]}>
        <boxGeometry args={[0.02, 0.1, 1.4]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
      </mesh>

      {/* Wheel Assemblies (4 Wheels) lowering with suspension */}
      {[
        [1.0, 0.2, 0.85],
        [1.0, 0.2, -0.85],
        [-1.0, 0.2, 0.85],
        [-1.0, 0.2, -0.85]
      ].map((pos, idx) => (
        <group key={`wheel_${idx}`} position={pos as [number, number, number]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.25, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.26, 16]} />
            <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

    </group>
  );
};

export default VehicleChassis;
