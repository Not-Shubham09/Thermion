import React, { Suspense } from 'react';
import { CarModel } from './CarModel';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import { ContactShadows } from '@react-three/drei';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  return (
    <group position={[0, 0, 0]}>
      {/* Soft Contact Shadow beneath vehicle */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.65}
        scale={10}
        blur={1.8}
        far={4}
        resolution={512}
        color="#0f172a"
      />

      {/* Model Loader with Error Boundary & Suspense */}
      <ModelErrorBoundary>
        <Suspense fallback={null}>
          <CarModel scrollProgress={scrollProgress} />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
};

export default Vehicle;
