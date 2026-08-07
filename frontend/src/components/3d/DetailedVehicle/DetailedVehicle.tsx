import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TeslaModel3 } from '../TeslaModel3';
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
      {/* Real Tesla Model 3 GLTF */}
      <TeslaModel3 />

      {/* Underbody Battery Pack sliding downward */}
      <BatteryReveal batterySlideY={revealState.batteryExposeY} />
    </group>
  );
};

export default DetailedVehicle;
