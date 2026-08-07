import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EnergyFlowMode } from '../../types/twin';

interface EnergyFlow3DProps {
  mode: EnergyFlowMode;
}

export const EnergyFlow3D: React.FC<EnergyFlow3DProps> = ({ mode = 'CHARGING' }) => {
  if (mode === 'IDLE') return null;

  const count = 120;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const color = mode === 'CHARGING' ? '#06b6d4' : '#f59e0b';
  const direction = mode === 'CHARGING' ? 1 : -1;

  const particles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      x: (Math.random() - 0.5) * 4.6,
      y: 0.68,
      z: i % 2 === 0 ? 1.0 : -1.0,
      speed: (0.6 + Math.random() * 0.6) * direction,
      size: 0.035
    }));
  }, [count, direction]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, idx) => {
      p.x += delta * p.speed * 2.0;
      if (p.x > 2.3) p.x = -2.3;
      if (p.x < -2.3) p.x = 2.3;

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
      <meshBasicMaterial color={color} transparent opacity={0.85} />
    </instancedMesh>
  );
};

export default EnergyFlow3D;
