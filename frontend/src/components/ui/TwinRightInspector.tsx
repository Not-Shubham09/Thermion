import React from 'react';
import { BatteryCellData } from '../../types/twin';
import { Crosshair, Flame, Zap, Activity, ShieldCheck, AlertTriangle, X } from 'lucide-react';

interface TwinRightInspectorProps {
  cell: BatteryCellData | null;
  onClose: () => void;
}

export const TwinRightInspector: React.FC<TwinRightInspectorProps> = ({ cell, onClose }) => {
  if (!cell) {
    return (
      <div className="w-80 p-4 rounded-2xl glass-panel border border-white/10 text-center font-mono text-xs text-slate-500">
        Click any 3D cell in the matrix to inspect telemetry parameters.
      </div>
    );
  }

  const isWarning = cell.pinnCoreTemp >= 45.0 || cell.status !== 'SAFE';

  return (
    <div className="w-80 p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl backdrop-blur-xl space-y-4 font-mono">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2 text-cyan-400">
          <Crosshair className="w-4 h-4" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">
            CELL INSPECTOR ({cell.id})
          </h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        
        {/* PINN Core Temp */}
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase flex items-center space-x-1">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>PINN Core</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-bold text-red-400 font-display">{cell.pinnCoreTemp}°C</span>
          </div>
          <span className="text-[9px] text-slate-500 block">Surface: {cell.temperature}°C</span>
        </div>

        {/* State of Health SOH */}
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>SOH Health</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-bold text-emerald-400 font-display">{cell.health}%</span>
          </div>
          <span className="text-[9px] text-slate-500 block">RUL: {cell.remainingCycles} cycles</span>
        </div>

      </div>

      {/* Secondary Electrical Parameters */}
      <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-400">Operating Voltage:</span>
          <span className="text-cyan-400 font-bold">{cell.voltage} V</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Current Load:</span>
          <span className="text-amber-400 font-bold">{cell.current} A</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Module ID:</span>
          <span className="text-white font-bold">{cell.moduleId}</span>
        </div>
      </div>

      {/* Safety Reasoning Diagnosis */}
      <div
        className={`p-3 rounded-xl border text-xs space-y-1 ${
          isWarning
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
        }`}
      >
        <div className="flex items-center space-x-1.5 font-bold uppercase text-[10px]">
          {isWarning ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
          <span>AI Safety Diagnosis</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          {cell.prediction || 'Nominal operating parameters.'}
        </p>
      </div>

    </div>
  );
};

export default TwinRightInspector;
