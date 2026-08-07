import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { HeroLighting } from './HeroLighting';
import { HeroEnvironment } from './HeroEnvironment';
import { HeroCamera, FocusMode } from './HeroCamera';
import { HeroEffects } from './HeroEffects';
import { ElectricVehicle } from './ElectricVehicle';
import { AmbientParticles } from './AmbientParticles';

interface HeroSceneProps {
  focusMode?: FocusMode;
  selectedCellId?: string;
  onSelectCell?: (cellId: string) => void;
  coreTemp?: number;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  focusMode = 'HERO',
  selectedCellId,
  onSelectCell,
  coreTemp = 36.5
}) => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#09090b]">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        camera={{ position: [5.2, 3.2, 5.8], fov: 45 }}
      >
        <color attach="background" args={['#09090b']} />

        <Suspense fallback={null}>
          <HeroLighting />
          <HeroEnvironment />
          <HeroCamera focusMode={focusMode} />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.05}
            enableZoom={true}
            minDistance={2.5}
            maxDistance={12.0}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 6}
          />

          {/* Floating Atmospheric Dust Particles */}
          <AmbientParticles />

          {/* 3D Electric Vehicle with Integrated Modular Battery Pack */}
          <ElectricVehicle
            coreTemp={coreTemp}
            selectedCellId={selectedCellId}
            onSelectCell={onSelectCell}
          />

          {/* Postprocessing Pipeline */}
          <HeroEffects />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroScene;
