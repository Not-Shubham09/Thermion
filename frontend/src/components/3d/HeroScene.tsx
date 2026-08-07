import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Vignette } from '@react-three/postprocessing';
import { HeroParticles } from './HeroParticles';
import * as THREE from 'three';

// Removed Bloom from HeroScene — full extra render pass not worth it.
// Removed 3-light setup, using single ambient + one directional.
const FloatingCyberShape: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.12;
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[2.8, 0, -1]}>
      <octahedronGeometry args={[1.6, 0]} />
      <meshStandardMaterial
        color="#06b6d4"
        wireframe
        emissive="#06b6d4"
        emissiveIntensity={0.3}
        roughness={0.1}
      />
    </mesh>
  );
};

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        dpr={[1, 1.25]}
        gl={{ antialias: false, alpha: false, stencil: false }}
      >
        <color attach="background" args={['#f8fafc']} />

        <ambientLight intensity={0.8} color="#ffffff" />
        <directionalLight position={[5, 5, 5]} intensity={1.4} color="#06b6d4" />

        <Suspense fallback={null}>
          <HeroParticles />
          <FloatingCyberShape />

          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Vignette offset={0.4} darkness={0.3} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroScene;
