import React from 'react';
import { Environment as DreiEnvironment } from '@react-three/drei';

export const Environment: React.FC = () => {
  return (
    <group>
      {/* Drei Studio Environment HDR reflection mapping */}
      <DreiEnvironment preset="city" environmentIntensity={0.6} />

      {/* Atmospheric Fog */}
      <fog attach="fog" args={['#09090b', 8, 25]} />

      {/* Dark Futuristic Studio Reflective Floor Grid */}
      <group position={[0, -1.8, 0]}>
        {/* Floor Base Plane */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial
            color="#09090b"
            roughness={0.2}
            metalness={0.8}
            envMapIntensity={0.5}
          />
        </mesh>

        {/* Outer Circular Glow Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[4.8, 4.85, 64]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.3} />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[7.8, 7.85, 64]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.2} />
        </mesh>

        {/* Grid Helper Overlay */}
        <gridHelper
          args={[30, 30, '#06b6d4', '#1e293b']}
          position={[0, 0.02, 0]}
        />
      </group>
    </group>
  );
};

export default Environment;
