import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function useHeroAnimation() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    // Gentle floating Y oscillation
    groupRef.current.position.y = Math.sin(t * 1.2) * 0.08;
    // Very slow idle rotation Y
    groupRef.current.rotation.y += delta * 0.15;
  });

  return groupRef;
}
