import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Reduced from 300 → 60 particles.
// Removed per-particle Math.sin oscillation (use simple linear drift).
// 6-segment sphere (was 8×8 = 64 triangles, now 6×4 = 12 triangles per particle).
export const HeroParticles: React.FC = () => {
  const count = 60;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 20,
      y: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 15,
      vx: (Math.random() - 0.5) * 0.04,
      vy: (Math.random() - 0.5) * 0.04,
      vz: (Math.random() - 0.5) * 0.04,
      size: 0.025 + Math.random() * 0.03
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.x += p.vx * delta * 60;
      p.y += p.vy * delta * 60;
      p.z += p.vz * delta * 60;
      if (Math.abs(p.x) > 10) p.vx *= -1;
      if (Math.abs(p.y) > 6) p.vy *= -1;
      if (Math.abs(p.z) > 8) p.vz *= -1;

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
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.6} />
    </instancedMesh>
  );
};

export default HeroParticles;
