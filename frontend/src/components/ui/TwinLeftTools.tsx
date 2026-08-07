import React from 'react';
import { SystemViewMode, EnergyFlowMode } from '../../types/twin';
import { Sliders, Flame, Zap, Wind, Eye, EyeOff, RotateCcw, RefreshCw, Box } from 'lucide-react';

interface TwinLeftToolsProps {
  explodedFactor: number;
  onExplodedChange: (value: number) => void;
  viewMode: SystemViewMode;
  onViewModeChange: (mode: SystemViewMode) => void;
  energyFlowMode: EnergyFlowMode;
  onEnergyFlowChange: (mode: EnergyFlowMode) => void;
  hideCase: boolean;
  onToggleHideCase: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onResetCamera: () => void;
}

export const TwinLeftTools: React.FC<TwinLeftToolsProps> = ({
  explodedFactor,
  onExplodedChange,
  viewMode,
  onViewModeChange,
  energyFlowMode,
  onEnergyFlowChange,
  hideCase,
  onToggleHideCase,
  autoRotate,
  onToggleAutoRotate,
  onResetCamera
}) => {
  return (
    <div className="flex flex-col space-y-4 w-64 p-4 rounded-2xl glass-panel border border-white/10 shadow-2xl backdrop-blur-xl">
      
      {/* Header */}
      <div className="flex items-center space-x-2 pb-2 border-b border-white/10 text-cyan-400">
        <Sliders className="w-4 h-4" />
        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">
          ENGINEERING TOOLKIT
        </h3>
      </div>

      {/* 1. Exploded View Expansion Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-slate-300 font-medium">Exploded View:</span>
          <span className="font-bold text-cyan-400">{Math.round(explodedFactor * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={explodedFactor}
          onChange={(e) => onExplodedChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-space-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />
      </div>

      {/* 2. System View Modes (Thermal, Electrical, Cooling, Wireframe) */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono text-slate-400 uppercase block">Layer Mode:</span>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'THERMAL', label: 'Thermal', icon: Flame },
            { id: 'ELECTRICAL', label: 'Electrical', icon: Zap },
            { id: 'COOLING', label: 'Cooling', icon: Wind },
            { id: 'WIREFRAME', label: 'Wireframe', icon: Box }
          ].map((mode) => {
            const Icon = mode.icon;
            const isActive = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onViewModeChange(mode.id as SystemViewMode)}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                    : 'bg-space-950/80 text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Energy Flow Direction */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono text-slate-400 uppercase block">Energy Flow:</span>
        <div className="grid grid-cols-3 gap-1">
          {(['CHARGING', 'DISCHARGING', 'IDLE'] as const).map((m) => (
            <button
              key={m}
              onClick={() => onEnergyFlowChange(m)}
              className={`py-1 rounded-lg text-[10px] font-mono font-semibold transition-all cursor-pointer ${
                energyFlowMode === m
                  ? 'bg-amber-500 text-black shadow'
                  : 'bg-space-950/80 text-slate-400 hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Action Toggles */}
      <div className="pt-2 border-t border-white/10 space-y-2">
        <button
          onClick={onToggleHideCase}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-space-950/80 border border-white/5 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <span className="font-mono">Hide Outer Case</span>
          {hideCase ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-cyan-400" />}
        </button>

        <button
          onClick={onToggleAutoRotate}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-space-950/80 border border-white/5 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <span className="font-mono">Auto Rotate 3D</span>
          <RefreshCw className={`w-3.5 h-3.5 ${autoRotate ? 'text-cyan-400 animate-spin' : 'text-slate-500'}`} />
        </button>

        <button
          onClick={onResetCamera}
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-semibold hover:bg-cyan-500/20 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>RESET CAMERA</span>
        </button>
      </div>

    </div>
  );
};

export default TwinLeftTools;
