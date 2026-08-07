import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Reduced from 220 → 50 particles.
// Removed per-particle Math.sin/cos (simple Y-drift only).
export const AmbientParticles: React.FC = () => {
  const count = 50;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 8 - 1,
      z: (Math.random() - 0.5) * 18,
      speedY: 0.04 + Math.random() * 0.1,
      size: 0.02 + Math.random() * 0.025
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.y += p.speedY * delta;
      if (p.y > 7) p.y = -1;

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.45} />
    </instancedMesh>
  );
};

export default AmbientParticles;
