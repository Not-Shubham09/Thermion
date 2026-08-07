import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Particles: React.FC = () => {
  const count = 90;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 12,
      y: (Math.random() - 0.5) * 6 + 1.5,
      z: (Math.random() - 0.5) * 12,
      speed: 0.2 + Math.random() * 0.3,
      size: 0.03 + Math.random() * 0.03
    }));
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, idx) => {
      p.y += delta * p.speed * 0.5;
      if (p.y > 4.5) p.y = -0.5;

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.size, p.size, p.size);
      dummy.updateMatrix();

      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial color="#06b6d4" transparent opacity={0.6} />
    </instancedMesh>
  );
};

export default Particles;
