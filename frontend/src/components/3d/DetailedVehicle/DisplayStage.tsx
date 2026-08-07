import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const DisplayStage: React.FC = () => {
  const stageRef = useRef<THREE.Group>(null);
  const lightRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (stageRef.current) {
      stageRef.current.rotation.y += delta * 0.05;
    }
    if (lightRingRef.current) {
      (lightRingRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.7 + Math.sin(Date.now() * 0.003) * 0.2;
    }
  });

  return (
    <group ref={stageRef} position={[0, -0.06, 0]}>
      {/* Primary Circular Brushed Aluminum Stage Platform */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[4.2, 4.5, 0.12, 64]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Polycarbonate Glass Edge Ring Border */}
      <mesh position={[0, 0.06, 0]}>
        <ringGeometry args={[4.15, 4.3, 64]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          transparent
          opacity={0.6}
          roughness={0.05}
          metalness={0.9}
          transmission={0.8}
          clearcoat={1.0}
        />
      </mesh>

      {/* Animated LED Light Ring Strip */}
      <mesh ref={lightRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
        <ringGeometry args={[4.28, 4.34, 64]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

export default DisplayStage;
