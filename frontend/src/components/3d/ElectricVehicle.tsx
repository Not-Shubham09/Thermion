import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TeslaModel3 } from './TeslaModel3';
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
    <group ref={vehicleRef} position={[0, 0, 0]}>
      {/* Real Tesla Model 3 GLTF */}
      <TeslaModel3 />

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
