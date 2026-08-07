import React from 'react';

interface CoolingPlatesProps {
  explodedOffsetY?: number;
}

export const CoolingPlates: React.FC<CoolingPlatesProps> = ({ explodedOffsetY = 0 }) => {
  return (
    <group position={[0, -0.65 - explodedOffsetY * 0.4, 0]}>
      {/* Aluminum Cold Plate Chassis */}
      <mesh receiveShadow>
        <boxGeometry args={[5.2, 0.12, 2.8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Internal Cooling Liquid Channels */}
      {[-0.9, -0.3, 0.3, 0.9].map((z, idx) => (
        <mesh key={`channel_${idx}`} position={[0, 0.07, z]}>
          <boxGeometry args={[4.8, 0.03, 0.2]} />
          <meshStandardMaterial color="#06b6d4" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

export default CoolingPlates;
