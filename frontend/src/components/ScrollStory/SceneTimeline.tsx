import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SceneTimelineProps {
  scrollProgress: number;
}

// Moved dynamic light updates into useFrame with THREE object refs.
// Previously this was JSX prop math re-rendering on every scroll tick.
export const SceneTimeline: React.FC<SceneTimelineProps> = ({ scrollProgress }) => {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const pointRef = useRef<THREE.PointLight>(null);
  const lastP = useRef(-1);

  useFrame(() => {
    const p = scrollProgress;
    // Only recompute when scrollProgress actually changes
    if (Math.abs(p - lastP.current) < 0.002) return;
    lastP.current = p;

    if (ambientRef.current) {
      ambientRef.current.intensity = 0.9 + Math.sin(p * Math.PI) * 0.35;
    }
    if (pointRef.current) {
      pointRef.current.intensity = 1.2 + Math.cos(p * Math.PI) * 0.5;
    }
  });

  return (
    <group>
      <ambientLight ref={ambientRef} intensity={0.9} color="#ffffff" />
      <pointLight
        ref={pointRef}
        position={[-6, 4, -4]}
        intensity={1.2}
        color="#06b6d4"
        distance={15}
      />
    </group>
  );
};

export default SceneTimeline;
