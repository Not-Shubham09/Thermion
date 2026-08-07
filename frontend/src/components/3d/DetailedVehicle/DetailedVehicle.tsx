import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VehicleBody } from '../Vehicle/VehicleBody';
import { VehicleDoors } from '../Vehicle/VehicleDoors';
import { VehicleHood } from '../Vehicle/VehicleHood';
import { VehicleChassis } from '../Vehicle/VehicleChassis';
import { BatteryReveal } from '../Battery/BatteryReveal';
import { getRevealState } from '../Animation/ScrollTimeline';

interface DetailedVehicleProps {
  scrollProgress?: number;
}

export const DetailedVehicle: React.FC<DetailedVehicleProps> = ({ scrollProgress = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const revealState = getRevealState(scrollProgress);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Natural subtle float Y
    const floatY = Math.sin(t * 1.2) * 0.05;
    groupRef.current.position.y = floatY;

    // Smooth rotation Y synchronized with scroll stage
    const rotationSpeed = scrollProgress > 0.15 ? 0.02 : 0.08;
    const scrollRotY = scrollProgress * Math.PI * 1.2;
    groupRef.current.rotation.y = scrollRotY + t * rotationSpeed;

    // Aerodynamic tilt
    groupRef.current.rotation.x = Math.sin(scrollProgress * Math.PI * 2) * 0.05;
    groupRef.current.rotation.z = Math.cos(scrollProgress * Math.PI * 2) * 0.03;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      
      {/* Metallic Paint Body Shell with smooth opacity reduction */}
      <VehicleBody opacity={revealState.bodyOpacity} />

      {/* Opening Side Doors */}
      <VehicleDoors doorAngle={revealState.doorAngle} opacity={revealState.bodyOpacity} />

      {/* Opening Hood & Rear Trunk Hatch */}
      <VehicleHood
        hoodAngle={revealState.hoodAngle}
        rearHatchAngle={revealState.rearHatchAngle}
        opacity={revealState.bodyOpacity}
      />

      {/* Side Mirrors */}
      <group position={[0.8, 0.62, 0.85]}>
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.1, 0.2]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      <group position={[0.8, 0.62, -0.85]}>
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.1, 0.2]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Flush Door Handles */}
      {[0.2, -0.6].map((x, idx) => (
        <group key={`handle_${idx}`}>
          <mesh position={[x, 0.48, 0.81]}>
            <boxGeometry args={[0.18, 0.03, 0.02]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.05} />
          </mesh>
          <mesh position={[x, 0.48, -0.81]}>
            <boxGeometry args={[0.18, 0.03, 0.02]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.05} />
          </mesh>
        </group>
      ))}

      {/* Spaceframe Chassis, Brake Calipers, & 4 Wheel Assemblies */}
      <VehicleChassis suspensionDropY={revealState.suspensionDropY} />

      {/* Underbody Battery Pack sliding downward */}
      <BatteryReveal batterySlideY={revealState.batterySlideY} />

    </group>
  );
};

export default DetailedVehicle;
