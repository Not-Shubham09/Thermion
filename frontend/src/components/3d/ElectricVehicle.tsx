import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModularBatteryPack } from './ModularBatteryPack';

interface ElectricVehicleProps {
  selectedCellId?: string;
  onSelectCell?: (cellId: string) => void;
  coreTemp?: number;
}

export const ElectricVehicle: React.FC<ElectricVehicleProps> = ({
  selectedCellId,
  onSelectCell,
  coreTemp = 36.5
}) => {
  const vehicleRef = useRef<THREE.Group>(null);

  // Idle floating animation
  useFrame((state) => {
    if (vehicleRef.current) {
      vehicleRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
      vehicleRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.03;
    }
  });

  return (
    <group ref={vehicleRef} position={[0, 0.4, 0]}>
      
      {/* EV Supercar Main Aerodynamic Body Chassis */}
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[5.2, 0.75, 2.3]} />
        <meshStandardMaterial
          color="#09090b"
          roughness={0.2}
          metalness={0.85}
          envMapIntensity={0.8}
        />
      </mesh>

      {/* Dark Glass Canopy Roof */}
      <mesh position={[0.1, 0.95, 0]} castShadow>
        <boxGeometry args={[2.8, 0.55, 1.9]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          transparent
          opacity={0.35}
          roughness={0.05}
          metalness={0.9}
          transmission={0.85}
          thickness={0.5}
          clearcoat={1.0}
        />
      </mesh>

      {/* Front LED Matrix Headlights Bar */}
      <mesh position={[2.61, 0.45, 0]}>
        <boxGeometry args={[0.05, 0.12, 1.8]} />
        <meshBasicMaterial color="#06b6d4" />
      </mesh>

      {/* Rear Red Thermal Taillights Bar */}
      <mesh position={[-2.61, 0.5, 0]}>
        <boxGeometry args={[0.05, 0.1, 1.8]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* 4 Wheel Assemblies (PBR Rims & Tires) */}
      {[
        [1.6, -0.1, 1.2],
        [1.6, -0.1, -1.2],
        [-1.6, -0.1, 1.2],
        [-1.6, -0.1, -1.2]
      ].map((pos, idx) => (
        <group key={`wheel_${idx}`} position={pos as [number, number, number]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.28, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.29, 16]} />
            <meshStandardMaterial color="#06b6d4" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Integrated Underbody Modular Battery Pack */}
      <group position={[0, -0.05, 0]}>
        <ModularBatteryPack
          coreTemp={coreTemp}
          selectedCellId={selectedCellId}
          onSelectCell={onSelectCell}
        />
      </group>

    </group>
  );
};

export default ElectricVehicle;
