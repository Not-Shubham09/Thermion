import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const AmbientParticles: React.FC = () => {
  const count = 220;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 8 - 1,
      z: (Math.random() - 0.5) * 18,
      speedY: 0.05 + Math.random() * 0.15,
      size: 0.02 + Math.random() * 0.03
    }));
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, idx) => {
      p.y += p.speedY * delta;
      if (p.y > 7) p.y = -1;

      dummy.position.set(
        p.x + Math.sin(state.clock.elapsedTime * 0.5 + idx) * 0.2,
        p.y,
        p.z + Math.cos(state.clock.elapsedTime * 0.5 + idx) * 0.2
      );
      dummy.scale.set(p.size, p.size, p.size);
      dummy.updateMatrix();

      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.5} />
    </instancedMesh>
  );
};

export default AmbientParticles;
