import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VehicleBody } from './Vehicle/VehicleBody';
import { VehicleDoors } from './Vehicle/VehicleDoors';
import { VehicleHood } from './Vehicle/VehicleHood';
import { VehicleChassis } from './Vehicle/VehicleChassis';
import { BatteryReveal } from './Battery/BatteryReveal';
import { getRevealState } from './Animation/ScrollTimeline';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const revealState = getRevealState(scrollProgress);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Floating Y animation synchronized with idle sine wave
    const floatY = Math.sin(t * 1.2) * 0.06;
    groupRef.current.position.y = floatY;

    // Slow continuous idle rotation Y + scroll progress rotation offset
    // Step 2: Settles rotation as reveal starts
    const rotationMult = scrollProgress > 0.15 ? 0.02 : 0.08;
    const scrollRotationY = scrollProgress * Math.PI * 1.2;
    groupRef.current.rotation.y = scrollRotationY + t * rotationMult;

    // Gentle aerodynamic tilt X & Z based on scroll stage
    const tiltX = Math.sin(scrollProgress * Math.PI * 2) * 0.06;
    const tiltZ = Math.cos(scrollProgress * Math.PI * 2) * 0.04;
    groupRef.current.rotation.x = tiltX;
    groupRef.current.rotation.z = tiltZ;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      
      {/* Step 4: Outer Paint Body Shell with smooth opacity reduction */}
      <VehicleBody opacity={revealState.bodyOpacity} />

      {/* Step 5: Opening Side Doors */}
      <VehicleDoors doorAngle={revealState.doorAngle} opacity={revealState.bodyOpacity} />

      {/* Step 5: Opening Hood & Rear Hatch */}
      <VehicleHood
        hoodAngle={revealState.hoodAngle}
        rearHatchAngle={revealState.rearHatchAngle}
        opacity={revealState.bodyOpacity}
      />

      {/* Step 6: Internal Spaceframe Chassis & Wheels lowering suspension */}
      <VehicleChassis suspensionDropY={revealState.suspensionDropY} />

      {/* Step 8: Underbody Battery Pack sliding downward */}
      <BatteryReveal batterySlideY={revealState.batterySlideY} />

    </group>
  );
};

export default Vehicle;
