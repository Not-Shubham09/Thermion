import React from 'react';
import { DetailedVehicle } from './DetailedVehicle/DetailedVehicle';
import { DisplayStage } from './DetailedVehicle/DisplayStage';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  return (
    <group position={[0, 0, 0]}>
      {/* Showroom Floating Circular Brushed Aluminum Display Platform */}
      <DisplayStage />

      {/* High-Detail Luxury EV Sedan Assembly */}
      <DetailedVehicle scrollProgress={scrollProgress} />
    </group>
  );
};

export default Vehicle;
