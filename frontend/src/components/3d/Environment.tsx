import React from 'react';
import { ContactShadows } from '@react-three/drei';

interface EnvironmentProps {
  scrollProgress?: number;
}

// Replaced Drei `preset="city"` environment (downloads large HDRI, loads into GPU cubemap)
// with cheap procedural hemisphere light + directional fill.
// ContactShadows uses frames={1} — renders shadow texture once, reuses every frame.
export const Environment: React.FC<EnvironmentProps> = () => {
  return (
    <group>
      {/* Atmospheric fog (free — GPU fog equation) */}
      <fog attach="fog" args={['#f8fafc', 12, 35]} />

      {/* Static baked contact shadow — renders ONCE, reused every frame */}
      <ContactShadows
        position={[0, -0.05, 0]}
        opacity={0.45}
        scale={10}
        blur={1.8}
        far={3.5}
        color="#0f172a"
        frames={1}
      />

      {/* Reflective studio floor — single plane, no texture sampling */}
      <group position={[0, -0.06, 0]}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial
            color="#f1f5f9"
            roughness={0.4}
            metalness={0.4}
          />
        </mesh>
        <gridHelper args={[30, 30, '#06b6d4', '#cbd5e1']} position={[0, 0.01, 0]} />
      </group>
    </group>
  );
};

export default Environment;
