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

export const Scene: React.FC<SceneProps> = ({ scrollProgress = 0 }) => {
  return (
    <group>
      {/* Lights & Environment */}
      <Lighting />
      <Environment />

      {/* Soft Ground Contact Shadow */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.8}
        scale={16}
        blur={1.8}
        far={6}
        color="#000000"
        frames={1}
      />

      {/* Glossy Black Reflective Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          color="#04060a"
          metalness={0.85}
          roughness={0.15}
          envMapIntensity={1.8}
        />
      </mesh>

      {/* Tesla Model 3 */}
      <ModelErrorBoundary>
        <TeslaModel3 scrollProgress={scrollProgress} />
      </ModelErrorBoundary>
    </group>
  );
};

export default Scene;
