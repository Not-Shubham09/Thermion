import React from 'react';
import { Camera, CameraPresetView } from './Camera';
import { Lighting } from './Lighting';
import { Environment } from './Environment';
import { Vehicle } from './Vehicle';
import { Particles } from './Particles';
import { Effects } from './Effects';

export interface SceneProps {
  geometryType?: string;
  prediction?: any;
  coolingRateH?: number;
  presetView?: CameraPresetView;
  showHeatmapOverlay?: boolean;
}

export const Scene: React.FC<SceneProps> = () => {
  return (
    <group>
      <Camera />
      <Lighting />
      <Environment />
      <Particles />
      <Vehicle />
      <Effects />
    </group>
  );
};

export default Scene;
