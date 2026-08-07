import React from 'react';
import { Environment as DreiEnvironment, ContactShadows } from '@react-three/drei';

export const HeroEnvironment: React.FC = () => {
  return (
    <group>
      {/* Drei Studio Environment Reflection Mapping */}
      <DreiEnvironment preset="city" environmentIntensity={0.5} />

      {/* Atmospheric Fog */}
      <fog attach="fog" args={['#09090b', 12, 35]} />

      {/* Soft Contact Shadows (frames={1} renders static shadow map once for max FPS) */}
      <ContactShadows
        position={[0, -1.05, 0]}
        opacity={0.65}
        scale={14}
        blur={2.0}
        far={5}
        color="#000000"
        frames={1}
      />

      {/* Dark Reflective Studio Floor Grid */}
      <group position={[0, -1.06, 0]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial
            color="#09090b"
            roughness={0.25}
            metalness={0.75}
            envMapIntensity={0.5}
          />
        </mesh>

        {/* Outer Circular Accent Glow Rings */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[5.5, 5.55, 32]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.3} />
        </mesh>

        <gridHelper args={[40, 40, '#06b6d4', '#1e293b']} position={[0, 0.02, 0]} />
      </group>
    </group>
  );
};

export default HeroEnvironment;
