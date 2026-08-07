import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { Lighting } from './Lighting';
import { Environment } from './Environment';
import { Particles } from './Particles';
import { Effects } from './Effects';
import { BatteryPack } from './Battery/BatteryPack';
import { ToolPanel } from './Battery/ToolPanel';
import { InfoPanel } from './Battery/InfoPanel';
import { Timeline } from './Battery/Timeline';
import { useExplodedView } from '../../hooks/useExplodedView';
import { useBatterySelection } from '../../hooks/useBatterySelection';
import { useBatteryCamera } from '../../hooks/useBatteryCamera';
import { ArrowLeft } from 'lucide-react';

interface DigitalTwinCanvasProps {
  onBackToVehicle?: () => void;
}

export const DigitalTwinCanvas: React.FC<DigitalTwinCanvasProps> = ({ onBackToVehicle }) => {
  const {
    explodedFactor,
    setExplodedFactor,
    hideCase,
    setHideCase,
    showCooling,
    setShowCooling,
    showBusbars,
    setShowBusbars,
    wireframeMode,
    setWireframeMode
  } = useExplodedView();

  const { selectedCell, selectCell, clearSelection } = useBatterySelection();
  const { presetView, setPresetView, triggerReset } = useBatteryCamera();

  return (
    <div className="relative w-full h-screen bg-[#f8fafc] overflow-hidden">
      
      {/* Top Back Navigation Bar */}
      <div className="absolute top-4 left-4 z-30 flex items-center space-x-3">
        {onBackToVehicle && (
          <button
            onClick={onBackToVehicle}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white/90 border border-slate-200 text-xs font-mono font-bold text-slate-800 shadow-lg backdrop-blur-md hover:bg-slate-50 hover:text-cyan-600 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-600" />
            <span>RETURN TO VEHICLE REVEAL</span>
          </button>
        )}
      </div>

      {/* R3F 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [4.8, 3.6, 5.0], fov: 45 }}
      >
        <color attach="background" args={['#f8fafc']} />

        <Suspense fallback={null}>
          <Lighting />
          <Environment />
          <Particles />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableZoom={true}
            minDistance={2.0}
            maxDistance={12.0}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 6}
          />

          {/* Master 3D Battery Pack Container */}
          <BatteryPack
            explodedFactor={explodedFactor}
            hideCase={hideCase}
            showCooling={showCooling}
            showBusbars={showBusbars}
            wireframe={wireframeMode}
            selectedCellId={selectedCell?.id}
            onSelectCell={selectCell}
          />

          <Effects />
        </Suspense>
      </Canvas>

      {/* Floating Left Engineering Tool Panel */}
      <div className="absolute top-16 left-4 z-20">
        <ToolPanel
          explodedFactor={explodedFactor}
          onExplodedChange={setExplodedFactor}
          hideCase={hideCase}
          onToggleHideCase={() => setHideCase(!hideCase)}
          showCooling={showCooling}
          onToggleShowCooling={() => setShowCooling(!showCooling)}
          showBusbars={showBusbars}
          onToggleShowBusbars={() => setShowBusbars(!showBusbars)}
          wireframeMode={wireframeMode}
          onToggleWireframe={() => setWireframeMode(!wireframeMode)}
          presetView={presetView}
          onSelectPreset={setPresetView}
          onResetCamera={triggerReset}
        />
      </div>

      {/* Floating Right Cell Telemetry Inspector */}
      <div className="absolute top-16 right-4 z-20">
        <InfoPanel cell={selectedCell} onClose={clearSelection} />
      </div>

      {/* Floating Bottom Simulation Timeline Scrubber */}
      <div className="absolute bottom-4 left-4 right-4 z-20 max-w-5xl mx-auto">
        <Timeline />
      </div>

    </div>
  );
};

export default DigitalTwinCanvas;
