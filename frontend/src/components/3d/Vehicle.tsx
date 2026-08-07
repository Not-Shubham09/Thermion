import React, { Suspense } from 'react';
import { CarModel } from './CarModel';
import { ModelErrorBoundary } from './ModelErrorBoundary';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* 3D Helpers: AxesHelper & GridHelper */}
      <axesHelper args={[5]} />
      <gridHelper args={[10, 10, '#06b6d4', '#cbd5e1']} position={[0, 0, 0]} />

      {/* Render ONLY the Tesla GLB Model */}
      <ModelErrorBoundary modelPath="/models/tesla_cybertruck_optimized.glb">
        <Suspense fallback={null}>
          <CarModel />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
};

export default Vehicle;
