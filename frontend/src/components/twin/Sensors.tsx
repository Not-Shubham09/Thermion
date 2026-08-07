import React from 'react';

export const Sensors: React.FC = () => {
  const sensorPositions: [number, number, number][] = [
    [-1.8, 0.68, 0.8],
    [0.0, 0.68, 0.0],
    [1.8, 0.68, -0.8]
  ];

  return (
    <group>
      {sensorPositions.map((pos, idx) => (
        <group key={`sensor_${idx}`} position={pos}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
            <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} />
          </mesh>
          <pointLight color="#06b6d4" intensity={0.4} distance={0.8} />
        </group>
      ))}
    </group>
  );
};

export default Sensors;
