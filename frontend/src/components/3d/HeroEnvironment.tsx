import React from 'react';
import { Environment as DreiEnvironment, ContactShadows } from '@react-three/drei';

export const HeroEnvironment: React.FC = () => {
  return (
    <group>
      {/* Drei Studio City Reflection Mapping */}
      <DreiEnvironment preset="city" environmentIntensity={1.2} />

      {/* Volumetric Dark Luxury Fog */}
      <fog attach="fog" args={['#040507', 8, 30]} />

      {/* Soft Ground Contact Shadows */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.8}
        scale={16}
        blur={1.8}
        far={6}
        color="#000000"
        frames={1}
      />

      {/* Glossy Black Reveal Stage Platform */}
      <group position={[0, -0.02, 0]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial
            color="#04060a"
            metalness={0.85}
            roughness={0.15}
            envMapIntensity={1.8}
          />
        </mesh>

        {/* Subtle Outer Cyan Accent Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[5.5, 5.54, 64]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.35} />
        </mesh>
      </group>
    </group>
  );
};

export default HeroEnvironment;
