import React, { useState } from 'react';
import { Twin3DVisualizer } from '../components/Twin3DVisualizer';
import TwinLeftTools from '../components/ui/TwinLeftTools';
import TwinRightInspector from '../components/ui/TwinRightInspector';
import TwinBottomTimeline from '../components/ui/TwinBottomTimeline';
import { useTelemetry } from '../hooks/useTelemetry';
import { SystemViewMode, EnergyFlowMode, BatteryCellData } from '../types/twin';

export const DigitalTwinPage: React.FC = () => {
  const telemetry = useTelemetry();
  const [explodedFactor, setExplodedFactor] = useState<number>(0.2);
  const [viewMode, setViewMode] = useState<SystemViewMode>('THERMAL');
  const [energyFlowMode, setEnergyFlowMode] = useState<EnergyFlowMode>('DISCHARGING');
  const [hideCase, setHideCase] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [selectedCell, setSelectedCell] = useState<BatteryCellData | null>({
    id: 'CELL_Core_01',
    moduleId: 'MOD_A1',
    temperature: telemetry.prediction?.surface_temp ?? 32.4,
    pinnCoreTemp: telemetry.prediction?.core_temp ?? 38.6,
    health: telemetry.health?.state_of_health_pct ?? 97.3,
    remainingCycles: telemetry.health?.remaining_useful_life_cycles ?? 1250,
    voltage: telemetry.input.voltage,
    current: telemetry.input.current,
    status: telemetry.safety?.risk_level ?? 'SAFE',
    prediction: telemetry.safety?.safety_status ?? 'Nominal operating parameters.'
  });

  const handleResetCamera = () => {
    setExplodedFactor(0);
    setAutoRotate(false);
  };

  return (
    <div className="relative w-full h-[calc(100vh-80px)] bg-[#030406] text-[#F6F8FA] flex flex-col justify-between p-4 overflow-hidden font-mono select-none">
      
      {/* Top Controls Overlay */}
      <div className="z-10 flex items-center justify-between pointer-events-auto">
        <div>
          <h2 className="text-base font-bold font-outfit text-white tracking-wider flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3FD8FF] animate-ping" />
            <span>DIGITAL TWIN WORKSPACE · 3D ENGINE</span>
          </h2>
          <p className="text-[11px] text-[#9DA8B5]">
            Real-time PINN spatial heat tensor mesh simulation
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-[#171D25] border border-white/5 text-[#3FD8FF] font-bold">
            {telemetry.geometry.toUpperCase()}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#00D27A]/20 text-[#00D27A] border border-[#00D27A]/30 font-bold">
            {telemetry.isStreaming ? 'STREAMING 60 FPS' : 'PAUSED'}
          </span>
        </div>
      </div>

      {/* Main 3D Canvas & Side Tools */}
      <div className="relative flex-1 my-3 flex items-center justify-between z-10 pointer-events-none">
        
        {/* Left Toolkit */}
        <div className="pointer-events-auto">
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
            onResetCamera={handleResetCamera}
          />
        </div>

        {/* Center 3D Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <Twin3DVisualizer
            geometry={telemetry.geometry}
            prediction={telemetry.prediction}
          />
        </div>

        {/* Right Inspector */}
        <div className="pointer-events-auto">
          <TwinRightInspector
            cell={selectedCell}
            onClose={() => setSelectedCell(null)}
          />
        </div>
      </div>

      {/* Bottom Simulation Timeline */}
      <div className="z-10 pointer-events-auto">
        <TwinBottomTimeline />
      </div>
    </div>
  );
};

export default DigitalTwinPage;
