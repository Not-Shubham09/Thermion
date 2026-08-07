import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Floating Y animation synchronized with idle sine wave
    const floatY = Math.sin(t * 1.2) * 0.06;
    groupRef.current.position.y = floatY;

    // Slow continuous idle rotation Y + scroll progress rotation offset
    const scrollRotationY = scrollProgress * Math.PI * 1.5;
    groupRef.current.rotation.y = scrollRotationY + t * 0.08;

    // Gentle aerodynamic tilt X & Z based on scroll stage
    const tiltX = Math.sin(scrollProgress * Math.PI * 2) * 0.08;
    const tiltZ = Math.cos(scrollProgress * Math.PI * 2) * 0.05;
    groupRef.current.rotation.x = tiltX;
    groupRef.current.rotation.z = tiltZ;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      
      {/* Sleek Aerodynamic Metallic Vehicle Body Chassis */}
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[3.2, 0.65, 1.6]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.9}
          roughness={0.15}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Panoramic Cyan Glass Canopy Roof */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[1.8, 0.45, 1.3]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          transparent
          opacity={0.4}
          roughness={0.05}
          metalness={0.9}
          transmission={0.85}
          thickness={0.4}
          clearcoat={1.0}
        />
      </mesh>

      {/* Front LED Matrix Headlights */}
      <mesh position={[1.61, 0.45, 0.5]}>
        <boxGeometry args={[0.02, 0.12, 0.35]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[1.61, 0.45, -0.5]}>
        <boxGeometry args={[0.02, 0.12, 0.35]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>

      {/* Rear Red Tail Light Strip */}
      <mesh position={[-1.61, 0.45, 0]}>
        <boxGeometry args={[0.02, 0.1, 1.4]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
      </mesh>

      {/* Wheel Assemblies (4 Wheels) */}
      {[
        [1.0, 0.2, 0.85],
        [1.0, 0.2, -0.85],
        [-1.0, 0.2, 0.85],
        [-1.0, 0.2, -0.85]
      ].map((pos, idx) => (
        <group key={`wheel_${idx}`} position={pos as [number, number, number]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.25, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.26, 16]} />
            <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Underbody Modular Battery Tray Compartment */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.12, 1.4]} />
        <meshStandardMaterial color="#06b6d4" metalness={0.8} roughness={0.2} transparent opacity={0.6} />
      </mesh>

    </group>
  );
};

export default Vehicle;
