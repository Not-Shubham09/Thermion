import React from 'react';
import { Sliders, Eye, EyeOff, RotateCcw, Box, Wind, Zap } from 'lucide-react';
import { BatteryPresetView } from '../../../hooks/useBatteryCamera';

interface ToolPanelProps {
  explodedFactor: number;
  onExplodedChange: (val: number) => void;
  hideCase: boolean;
  onToggleHideCase: () => void;
  showCooling: boolean;
  onToggleShowCooling: () => void;
  showBusbars: boolean;
  onToggleShowBusbars: () => void;
  wireframeMode: boolean;
  onToggleWireframe: () => void;
  presetView: BatteryPresetView;
  onSelectPreset: (preset: BatteryPresetView) => void;
  onResetCamera: () => void;
}

export const ToolPanel: React.FC<ToolPanelProps> = ({
  explodedFactor,
  onExplodedChange,
  hideCase,
  onToggleHideCase,
  showCooling,
  onToggleShowCooling,
  showBusbars,
  onToggleShowBusbars,
  wireframeMode,
  onToggleWireframe,
  presetView,
  onSelectPreset,
  onResetCamera
}) => {
  return (
    <div className="flex flex-col space-y-4 w-64 p-4 rounded-2xl bg-white/85 border border-slate-200 shadow-2xl backdrop-blur-xl font-mono text-slate-900">
      
      {/* Header */}
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-cyan-600">
        <Sliders className="w-4 h-4" />
        <h3 className="text-xs font-bold uppercase tracking-wider font-display text-slate-900">
          ENGINEERING TOOLKIT
        </h3>
      </div>

      {/* Exploded View Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-600 font-medium">Exploded Expansion:</span>
          <span className="font-bold text-cyan-600">{Math.round(explodedFactor * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={explodedFactor}
          onChange={(e) => onExplodedChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
      </div>

      {/* Camera Presets */}
      <div className="space-y-1.5">
        <span className="text-[10px] text-slate-400 uppercase block">Camera Presets:</span>
        <div className="grid grid-cols-2 gap-1.5">
          {(['OVERVIEW', 'PACK', 'MODULE', 'CELL'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => onSelectPreset(preset)}
              className={`px-2 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                presetView === preset
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Layer Toggles */}
      <div className="pt-2 border-t border-slate-200 space-y-2">
        <button
          onClick={onToggleHideCase}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>Hide Cover Lid</span>
          {hideCase ? <EyeOff className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5 text-cyan-600" />}
        </button>

        <button
          onClick={onToggleShowCooling}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span className="flex items-center space-x-1.5">
            <Wind className="w-3.5 h-3.5 text-cyan-600" />
            <span>Cooling Plates</span>
          </span>
          {showCooling ? <Eye className="w-3.5 h-3.5 text-cyan-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
        </button>

        <button
          onClick={onToggleShowBusbars}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span className="flex items-center space-x-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Busbar Circuit</span>
          </span>
          {showBusbars ? <Eye className="w-3.5 h-3.5 text-cyan-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
        </button>

        <button
          onClick={onToggleWireframe}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span className="flex items-center space-x-1.5">
            <Box className="w-3.5 h-3.5 text-slate-600" />
            <span>Wireframe Mode</span>
          </span>
          {wireframeMode ? <span className="text-cyan-600 font-bold">ON</span> : <span className="text-slate-400">OFF</span>}
        </button>

        <button
          onClick={onResetCamera}
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 text-xs font-bold hover:bg-cyan-500/20 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>RESET CAMERA</span>
        </button>
      </div>

    </div>
  );
};

export default ToolPanel;
