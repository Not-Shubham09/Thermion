import React, { Suspense } from 'react';
import { CarModel } from './CarModel';
import { DisplayStage } from './DetailedVehicle/DisplayStage';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  return (
    <group position={[0, 0, 0]}>
      {/* Showroom Floating Circular Brushed Aluminum Display Platform */}
      <DisplayStage />

      {/* Real GLB Vehicle Model (Tesla Cybertruck) */}
      <Suspense fallback={null}>
        <CarModel scrollProgress={scrollProgress} />
      </Suspense>
    </group>
  );
};

export default Vehicle;
