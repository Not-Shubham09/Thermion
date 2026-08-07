import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScrollRange } from '../../hooks/useCameraAnimation';

interface FallbackCarProps {
  scrollProgress?: number;
}

/**
 * FallbackCar — High-quality procedural EV placeholder vehicle.
 * Rendered seamlessly if GLB loading fails or during emergency fallback,
 * ensuring the application NEVER crashes or presents a blank screen.
 */
export const FallbackCar: React.FC<FallbackCarProps> = ({ scrollProgress = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const bodyMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const p = scrollProgress;

    // Subtle floating animation
    groupRef.current.position.y = Math.sin(t * 1.1) * 0.04;
    groupRef.current.rotation.y = Math.sin(p * Math.PI * 0.5) * 0.12;

    // Body transparency during underbody reveal (55% - 75%)
    let opacity = 1.0;
    if (p > 0.55) {
      opacity = Math.max(0.2, 1.0 - getScrollRange(p, 0.55, 0.75) * 0.8);
    }

    if (bodyMatRef.current) {
      bodyMatRef.current.opacity = opacity;
      bodyMatRef.current.transparent = opacity < 1.0;
    }
    if (glassMatRef.current) {
      glassMatRef.current.opacity = Math.min(0.7, opacity);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group ref={bodyRef}>
        {/* Main Lower Chassis Body */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[3.6, 0.6, 1.7]} />
          <meshStandardMaterial
            ref={bodyMatRef}
            color="#1e293b"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        {/* Angular Cyber Roof Cabin */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <boxGeometry args={[2.2, 0.55, 1.5]} />
          <meshPhysicalMaterial
            ref={glassMatRef}
            color="#38bdf8"
            metalness={0.9}
            roughness={0.05}
            transmission={0.8}
            transparent
            opacity={0.7}
          />
        </mesh>

        {/* Front Cyber Light Bar (Cyan LED) */}
        <mesh position={[-1.81, 0.55, 0]}>
          <boxGeometry args={[0.04, 0.08, 1.6]} />
          <meshBasicMaterial color="#06b6d4" />
        </mesh>

        {/* Rear LED Light Bar (Red Glow) */}
        <mesh position={[1.81, 0.55, 0]}>
          <boxGeometry args={[0.04, 0.08, 1.6]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>

        {/* 4 Wheels */}
        {[
          [-1.1, 0.35, 0.85],
          [1.1, 0.35, 0.85],
          [-1.1, 0.35, -0.85],
          [1.1, 0.35, -0.85],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            {/* Tire Rim */}
            <mesh castShadow>
              <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.7} />
            </mesh>
            {/* Center Cap */}
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.02, 16]} />
              <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

export default FallbackCar;
