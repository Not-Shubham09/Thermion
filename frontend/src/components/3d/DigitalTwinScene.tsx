import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { HeroLighting } from './HeroLighting';
import { HeroEnvironment } from './HeroEnvironment';
import { HeroEffects } from './HeroEffects';
import { AmbientParticles } from './AmbientParticles';
import { BatteryPackContainer } from '../twin/BatteryPackContainer';
import { TwinLeftTools } from '../ui/TwinLeftTools';
import { TwinRightInspector } from '../ui/TwinRightInspector';
import { TwinBottomTimeline } from '../ui/TwinBottomTimeline';
import { TwinCameraSystem } from './TwinCameraSystem';
import { SystemViewMode, EnergyFlowMode, BatteryCellData } from '../../types/twin';

export const DigitalTwinScene: React.FC = () => {
  const [explodedFactor, setExplodedFactor] = useState<number>(0.2);
  const [viewMode, setViewMode] = useState<SystemViewMode>('THERMAL');
  const [energyFlowMode, setEnergyFlowMode] = useState<EnergyFlowMode>('CHARGING');
  const [hideCase, setHideCase] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [resetTrigger, setResetTrigger] = useState<number>(0);
  const [selectedCell, setSelectedCell] = useState<BatteryCellData | null>({
    id: 'MOD_2_C_3',
    moduleId: 'MOD_2',
    temperature: 38.4,
    pinnCoreTemp: 48.2,
    voltage: 3.84,
    current: 4.2,
    health: 98.2,
    status: 'WARNING',
    prediction: 'Core temperature elevated under 4C fast charge.',
    remainingCycles: 320
  });

  return (
    <div className="relative w-full h-[calc(100vh-140px)] min-h-[680px] rounded-2xl overflow-hidden bg-[#09090b]">
      
      {/* Optimized R3F 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [4.8, 3.6, 5.0], fov: 45 }}
      >
        <color attach="background" args={['#09090b']} />

        <Suspense fallback={null}>
          <HeroLighting />
          <HeroEnvironment />
          <TwinCameraSystem resetCameraTrigger={resetTrigger} />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableZoom={true}
            minDistance={2.0}
            maxDistance={12.0}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 6}
            autoRotate={autoRotate}
            autoRotateSpeed={0.8}
          />

          <AmbientParticles />

          {/* Master 3D Battery Pack Container */}
          <BatteryPackContainer
            explodedFactor={explodedFactor}
            viewMode={viewMode}
            energyFlowMode={energyFlowMode}
            selectedCellId={selectedCell?.id}
            onSelectCell={(cell) => setSelectedCell(cell)}
            hideCase={hideCase}
            coreTemp={38.4}
          />

          <HeroEffects />
        </Suspense>
      </Canvas>

      {/* Left Toolkit Overlay */}
      <div className="absolute top-4 left-4 z-20">
        <TwinLeftTools
          explodedFactor={explodedFactor}
          onExplodedChange={setExplodedFactor}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          energyFlowMode={energyFlowMode}
          onEnergyFlowChange={setEnergyFlowMode}
          hideCase={hideCase}
          onToggleHideCase={() => setHideCase(!hideCase)}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
          onResetCamera={() => setResetTrigger((prev) => prev + 1)}
        />
      </div>

      {/* Right Telemetry Inspector Overlay */}
      <div className="absolute top-4 right-4 z-20">
        <TwinRightInspector cell={selectedCell} onClose={() => setSelectedCell(null)} />
      </div>

      {/* Bottom Simulation Timeline Overlay */}
      <div className="absolute bottom-4 left-4 right-4 z-20 max-w-5xl mx-auto">
        <TwinBottomTimeline />
      </div>

    </div>
  );
};

export default DigitalTwinScene;
