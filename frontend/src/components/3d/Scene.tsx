import React from 'react';
import { CameraPath } from '../ScrollStory/CameraPath';
import { Lighting } from './Lighting';
import { Environment } from './Environment';
import { Vehicle } from './Vehicle';
import { Particles } from './Particles';
import { Effects } from './Effects';
import { CameraPresetView } from './Camera';

export interface SceneProps {
  scrollProgress?: number;
  geometryType?: string;
  prediction?: any;
  coolingRateH?: number;
  presetView?: CameraPresetView;
  showHeatmapOverlay?: boolean;
}

export const Scene: React.FC<SceneProps> = ({ scrollProgress = 0 }) => {
  return (
    <group>
      <CameraPath scrollProgress={scrollProgress} />
      <Lighting scrollProgress={scrollProgress} />
      <Environment scrollProgress={scrollProgress} />
      <Particles />
      <Vehicle scrollProgress={scrollProgress} />
      <Effects />
    </group>
  );
};

export default Scene;
