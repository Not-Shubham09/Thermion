import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  coolingRateH?: number; // Target convective h (W/m²K)
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ coolingRateH = 12 }) => {
  const count = 180;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate particle trajectory paths along bottom cooling plate channels
  const particles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const channel = i % 4; // 4 parallel cooling channels
      const xOffset = (channel - 1.5) * 1.1;
      return {
        x: xOffset,
        y: -1.05,
        z: (Math.random() - 0.5) * 4.5,
        speed: 0.8 + Math.random() * 0.8,
        size: 0.04 + Math.random() * 0.03
      };
    });
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const speedMultiplier = (coolingRateH / 10) * 1.5;

    particles.forEach((p, idx) => {
      // Advance particle along Z axis
      p.z += delta * p.speed * speedMultiplier;
      if (p.z > 2.5) {
        p.z = -2.5;
      }

      dummy.position.set(p.x, p.y + Math.sin(p.z * 2.0) * 0.04, p.z);
      dummy.scale.set(p.size, p.size, p.size);
      dummy.updateMatrix();

      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.8} />
    </instancedMesh>
  );
};

export default ParticleSystem;
