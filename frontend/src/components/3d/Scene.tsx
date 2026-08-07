import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { Lights } from './Lights';
import { Environment } from './Environment';
import { Controls } from './Controls';
import { CameraController, CameraPresetView } from './Camera';
import { DigitalTwin } from './DigitalTwin';
import { CellGeometry, PredictionResponse } from '../../types/telemetry';

interface SceneProps {
  geometryType: CellGeometry;
  prediction: PredictionResponse | null;
  coolingRateH?: number;
  presetView?: CameraPresetView;
  showHeatmapOverlay?: boolean;
}

export const Scene: React.FC<SceneProps> = ({
  geometryType,
  prediction,
  coolingRateH = 12,
  presetView = 'PACK_OVERVIEW',
  showHeatmapOverlay = true
}) => {
  return (
    <div className="relative w-full h-full min-h-[500px] lg:min-h-[620px] rounded-2xl overflow-hidden bg-[#09090b]">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        camera={{ position: [4.5, 3.8, 5.2], fov: 45 }}
      >
        <color attach="background" args={['#09090b']} />

        <Suspense fallback={null}>
          <Lights />
          <Environment />
          <Controls />
          <CameraController presetView={presetView} />

          {/* Master 3D Digital Twin Assembly */}
          <DigitalTwin
            geometryType={geometryType}
            prediction={prediction}
            coolingRateH={coolingRateH}
            showHeatmapOverlay={showHeatmapOverlay}
          />

          {/* Postprocessing Bloom & Vignette for Futuristic Glow */}
          <EffectComposer>
            <Bloom
              intensity={1.2}
              luminanceThreshold={0.4}
              luminanceSmoothing={0.9}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.25} darkness={0.7} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Scene;
