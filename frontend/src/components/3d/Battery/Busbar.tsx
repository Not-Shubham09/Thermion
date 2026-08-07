import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Pre-allocated color object — never allocates inside useFrame
const EMISSIVE_COLOR = new THREE.Color('#06b6d4');

interface BusbarProps {
  explodedOffsetY?: number;
  wireframe?: boolean;
}

export const Busbar: React.FC<BusbarProps> = ({ explodedOffsetY = 0, wireframe = false }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    if (mat) {
      mat.emissive.copy(EMISSIVE_COLOR);
      mat.emissiveIntensity = 0.2 + Math.sin(state.clock.getElapsedTime() * 3) * 0.15;
    }
  });

  return (
    <group position={[0, 0.65 + explodedOffsetY * 0.5, 0]}>
      {/* Top Nickel Busbar Interconnect Grid with subtle energy pulse */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <boxGeometry args={[4.8, 0.03, 2.4]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} transparent opacity={0.4} wireframe={wireframe} />
      </mesh>

      {/* Main High Current Terminal Strips */}
      <mesh position={[0, 0.02, 1.0]}>
        <boxGeometry args={[4.6, 0.04, 0.15]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.1} wireframe={wireframe} />
      </mesh>

      <mesh position={[0, 0.02, -1.0]}>
        <boxGeometry args={[4.6, 0.04, 0.15]} />
        <meshStandardMaterial color="#ef4444" metalness={0.95} roughness={0.1} wireframe={wireframe} />
      </mesh>
    </group>
  );
};

export default Busbar;
