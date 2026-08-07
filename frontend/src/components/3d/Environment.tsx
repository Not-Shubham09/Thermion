import React from 'react';
import { Environment as DreiEnvironment, ContactShadows } from '@react-three/drei';

interface EnvironmentProps {
  scrollProgress?: number;
}

export const Environment: React.FC<EnvironmentProps> = () => {
  return (
    <group>
      {/* Drei Studio Reflection Mapping */}
      <DreiEnvironment preset="city" environmentIntensity={0.5} />

      {/* Atmospheric Soft Fog */}
      <fog attach="fog" args={['#f8fafc', 10, 30]} />

      {/* Static Contact Shadows Caching */}
      <ContactShadows
        position={[0, -0.05, 0]}
        opacity={0.55}
        scale={12}
        blur={2.0}
        far={4}
        color="#0f172a"
        frames={1}
      />

      {/* Reflective Studio Floor Grid */}
      <group position={[0, -0.06, 0]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.6} />
        </mesh>
        <gridHelper args={[30, 30, '#06b6d4', '#cbd5e1']} position={[0, 0.01, 0]} />
      </group>
    </group>
  );
};

export default Environment;
