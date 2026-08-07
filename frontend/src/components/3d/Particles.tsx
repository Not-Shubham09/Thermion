import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Reduced from 90 → 40 instanced particles.
// Removed per-particle sin/cos oscillation (pure translation only — much cheaper).
// Single shared geometry + material instance (already done via instancedMesh).
export const Particles: React.FC = () => {
  const count = 40;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 12,
      y: (Math.random() - 0.5) * 6 + 1.5,
      z: (Math.random() - 0.5) * 12,
      speed: 0.15 + Math.random() * 0.2,
      size: 0.025 + Math.random() * 0.025
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    for (let idx = 0; idx < count; idx++) {
      const p = particles[idx];
      p.y += delta * p.speed * 0.5;
      if (p.y > 4.5) p.y = -0.5;

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.55} />
    </instancedMesh>
  );
};

export default Particles;
