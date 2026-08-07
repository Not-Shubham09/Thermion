import React from 'react';
import { TeslaModel3 } from './TeslaModel3';
import { Lighting } from './Lighting';
import { Environment } from './Environment';
import { ContactShadows } from '@react-three/drei';
import { ModelErrorBoundary } from './ModelErrorBoundary';

export interface SceneProps {
  scrollProgress?: number;
  geometryType?: any;
  prediction?: any;
  coolingRateH?: number;
  presetView?: any;
  showHeatmapOverlay?: boolean;
}

export const Scene: React.FC<SceneProps> = () => {
  return (
    <group>
      {/* Lights & Environment */}
      <Lighting />
      <Environment />

      {/* Ground Contact Shadow */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.7}
        scale={14}
        blur={1.8}
        far={5}
        color="#0f172a"
      />

      {/* Tesla Model 3 */}
      <ModelErrorBoundary>
        <TeslaModel3 />
      </ModelErrorBoundary>
    </group>
  );
};

export default Scene;
