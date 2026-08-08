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
    <div className="flex flex-col space-y-4 w-64 p-4 rounded-2xl bg-[#12161C]/90 border border-white/10 shadow-2xl backdrop-blur-2xl">
      
      {/* Header */}
      <div className="flex items-center space-x-2 pb-2 border-b border-white/10 text-[#33D6FF]">
        <Sliders className="w-4 h-4" />
        <h3 className="text-xs font-bold text-[#F5F7FA] uppercase tracking-wider font-outfit">
          ENGINEERING TOOLKIT
        </h3>
      </div>

      {/* 1. Exploded View Expansion Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-slate-300 font-medium">Exploded View:</span>
          <span className="font-bold text-[#33D6FF]">{Math.round(explodedFactor * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={explodedFactor}
          onChange={(e) => onExplodedChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-[#1A2028] rounded-lg appearance-none cursor-pointer accent-[#33D6FF]"
        />
      </div>

      {/* 2. System View Modes */}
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
                    ? 'bg-[#33D6FF] text-[#0A0C10] shadow-md shadow-[#33D6FF]/20 font-bold'
                    : 'bg-[#1A2028] text-slate-400 hover:text-white hover:bg-white/5'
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
                  ? 'bg-[#FFB547] text-[#0A0C10] font-bold shadow'
                  : 'bg-[#1A2028] text-slate-400 hover:text-white'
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
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#1A2028] border border-white/5 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <span className="font-mono">Hide Outer Case</span>
          {hideCase ? <EyeOff className="w-3.5 h-3.5 text-[#FFB547]" /> : <Eye className="w-3.5 h-3.5 text-[#33D6FF]" />}
        </button>

        <button
          onClick={onToggleAutoRotate}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#1A2028] border border-white/5 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <span className="font-mono">Auto Rotate 3D</span>
          <RefreshCw className={`w-3.5 h-3.5 ${autoRotate ? 'text-[#33D6FF] animate-spin' : 'text-slate-500'}`} />
        </button>

        <button
          onClick={onResetCamera}
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#33D6FF]/10 border border-[#33D6FF]/30 text-[#33D6FF] text-xs font-mono font-semibold hover:bg-[#33D6FF]/20 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>RESET CAMERA</span>
        </button>
      </div>

    </div>
  );
};

export default TwinLeftTools;
