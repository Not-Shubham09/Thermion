import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';

import { CinematicCameraChoreography } from './CinematicCameraChoreography';
import { CinematicVehicleAssembly } from './CinematicVehicleAssembly';
import { CinematicOverlayUI } from './CinematicOverlayUI';

interface CinematicHeroCanvasProps {
  scrollProgress: number;
  onLaunchWizard: () => void;
  onOpenDigitalTwin: () => void;
  predictedTemp?: number;
}

export const CinematicHeroCanvas: React.FC<CinematicHeroCanvasProps> = ({
  scrollProgress,
  onLaunchWizard,
  onOpenDigitalTwin,
  predictedTemp = 38.4,
}) => {
  return (
    <div className="relative w-full h-screen bg-[#040507] overflow-hidden">
      
      {/* 3D WebGL Canvas */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        camera={{ fov: 45, near: 0.1, far: 100, position: [5, 2.2, 5.5] }}
      >
        <color attach="background" args={['#040507']} />

        <Suspense fallback={null}>
          {/* Studio HDR Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[8, 12, 6]}
            intensity={2.0}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-6, 8, -6]} intensity={1.4} color="#06b6d4" />

          {/* Cyber Studio HDRI Reflections */}
          <Environment preset="city" environmentIntensity={0.7} />

          {/* Cinematic Camera Animation Rig */}
          <CinematicCameraChoreography scrollProgress={scrollProgress} />

          {/* Vehicle Chassis & Exploding Battery Assembly */}
          <CinematicVehicleAssembly scrollProgress={scrollProgress} predictedCoreTemp={predictedTemp} />

          {/* Floating Convective Energy Particles */}
          <Sparkles
            count={60}
            scale={8}
            size={3}
            speed={0.4}
            color="#06b6d4"
          />

          {/* Post-Processing Stack */}
          <EffectComposer multisampling={4}>
            <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.8} intensity={1.5} mipmapBlur />
            <ToneMapping />
            <ChromaticAberration
              offset={new THREE.Vector2(0.0008, 0.0008)}
              radialModulation={true}
              modulationOffset={0.5}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>

      {/* Floating Apple-Style Cinematic HUD */}
      <CinematicOverlayUI
        scrollProgress={scrollProgress}
        onLaunchWizard={onLaunchWizard}
        onOpenDigitalTwin={onOpenDigitalTwin}
        predictedTemp={predictedTemp}
      />

    </div>
  );
};

export default CinematicHeroCanvas;

