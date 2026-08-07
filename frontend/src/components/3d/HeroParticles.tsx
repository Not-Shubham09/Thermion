import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const HeroParticles: React.FC = () => {
  const count = 300;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate particle positions & speeds
  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 20,
      y: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 15,
      speedX: (Math.random() - 0.5) * 0.05,
      speedY: (Math.random() - 0.5) * 0.05,
      speedZ: (Math.random() - 0.5) * 0.05,
      size: 0.02 + Math.random() * 0.04
    }));
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, idx) => {
      p.x += p.speedX * delta;
      p.y += p.speedY * delta;
      p.z += p.speedZ * delta;

      if (Math.abs(p.x) > 10) p.speedX *= -1;
      if (Math.abs(p.y) > 6) p.speedY *= -1;
      if (Math.abs(p.z) > 8) p.speedZ *= -1;

      dummy.position.set(p.x, p.y + Math.sin(state.clock.elapsedTime + idx) * 0.05, p.z);
      dummy.scale.set(p.size, p.size, p.size);
      dummy.updateMatrix();

      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.65} />
    </instancedMesh>
  );
};

export default HeroParticles;
