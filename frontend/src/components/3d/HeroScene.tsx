import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { HeroParticles } from './HeroParticles';
import * as THREE from 'three';

const FloatingCyberShape: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.15;
      meshRef.current.rotation.y += delta * 0.25;
    }
  });

  return (
    <mesh ref={meshRef} position={[2.8, 0, -1]}>
      <octahedronGeometry args={[1.6, 0]} />
      <meshStandardMaterial
        color="#06b6d4"
        wireframe
        emissive="#06b6d4"
        emissiveIntensity={0.4}
        roughness={0.1}
      />
    </mesh>
  );
};

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <color attach="background" args={['#f8fafc']} />
        
        <ambientLight intensity={0.9} color="#ffffff" />
        <directionalLight position={[5, 5, 5]} intensity={1.8} color="#06b6d4" />
        <pointLight position={[-5, -5, -5]} intensity={1.2} color="#0284c7" />

        <Suspense fallback={null}>
          <HeroParticles />
          <FloatingCyberShape />

          <EffectComposer multisampling={0}>
            <Bloom intensity={0.6} luminanceThreshold={0.5} luminanceSmoothing={0.8} mipmapBlur />
            <Vignette offset={0.4} darkness={0.3} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroScene;
