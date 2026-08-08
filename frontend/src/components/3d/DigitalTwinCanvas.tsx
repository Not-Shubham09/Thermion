import React, { Suspense, useState } from 'react';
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
import { EVVehicleAssemblyDashboard } from './EVVehicleAssemblyDashboard';
import { ArrowLeft, RotateCcw, Zap, Sliders, Layers, Eye } from 'lucide-react';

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

  const [renderVehicleMode, setRenderVehicleMode] = useState<boolean>(true);

  return (
    <div className="relative w-full h-screen bg-[#040507] text-[#F4F7FA] overflow-hidden select-none font-mono">
      {/* Top Engineering Header Bar */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-3 pointer-events-auto">
          {onBackToVehicle && (
            <button
              onClick={onBackToVehicle}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#0F1319]/90 border border-white/10 text-xs font-mono font-bold text-white shadow-xl backdrop-blur-2xl hover:bg-white/10 hover:border-[#33D6FF]/50 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#33D6FF]" />
              <span>REPLAY CINEMATIC INTRO</span>
            </button>
          )}

          <button
            onClick={() => setRenderVehicleMode(!renderVehicleMode)}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs font-mono font-bold shadow-xl backdrop-blur-2xl transition-all cursor-pointer ${
              renderVehicleMode
                ? 'bg-[#33D6FF]/15 border-[#33D6FF]/40 text-[#33D6FF]'
                : 'bg-[#0F1319]/90 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{renderVehicleMode ? 'MODE: EV CHASSIS OVERLAY' : 'MODE: EXTRACTED PACK'}</span>
          </button>
        </div>

        {/* Status Indicator */}
        <div className="pointer-events-auto hidden md:flex items-center space-x-3 px-4 py-2 rounded-xl bg-[#0F1319]/90 border border-white/10 backdrop-blur-2xl shadow-xl">
          <div className="w-2 h-2 rounded-full bg-[#00D084] animate-ping" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            TESLA-GRADE ENGINEERING ENGINE ACTIVE
          </span>
        </div>
      </div>

      {/* R3F 3D Viewport */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        camera={{ position: [4.8, 3.2, 5.0], fov: 45 }}
      >
        <color attach="background" args={['#040507']} />

        <Suspense fallback={null}>
          <Lighting />
          <Environment />
          <Particles />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableZoom={true}
            minDistance={1.8}
            maxDistance={14.0}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 12}
          />

          {/* Render Full Articulated EV + Battery or Extracted Modular Pack */}
          {renderVehicleMode ? (
            <EVVehicleAssemblyDashboard explodedFactor={explodedFactor} wireframe={wireframeMode} />
          ) : (
            <BatteryPack
              explodedFactor={explodedFactor}
              hideCase={hideCase}
              showCooling={showCooling}
              showBusbars={showBusbars}
              wireframe={wireframeMode}
              selectedCellId={selectedCell?.id}
              onSelectCell={selectCell}
            />
          )}

          <Effects />
        </Suspense>
      </Canvas>

      {/* Floating Left Engineering Tool Panel */}
      <div className="absolute top-20 left-4 z-20">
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
      <div className="absolute top-20 right-4 z-20">
        <InfoPanel cell={selectedCell} onClose={clearSelection} />
      </div>

      {/* Floating Bottom Timeline Scrubber */}
      <div className="absolute bottom-4 left-4 right-4 z-20 max-w-5xl mx-auto">
        <Timeline />
      </div>
    </div>
  );
};

export default DigitalTwinCanvas;
