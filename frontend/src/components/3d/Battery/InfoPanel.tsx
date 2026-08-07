import React from 'react';
import { BatteryCellState } from '../../../types/Cell';
import { Crosshair, Flame, ShieldCheck, AlertTriangle, X } from 'lucide-react';

interface InfoPanelProps {
  cell: BatteryCellState | null;
  onClose: () => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ cell, onClose }) => {
  if (!cell) {
    return (
      <div className="w-80 p-4 rounded-2xl bg-white/85 border border-slate-200 text-center font-mono text-xs text-slate-500 shadow-xl backdrop-blur-xl">
        Click any 3D cell in the battery matrix to inspect telemetry.
      </div>
    );
  }

  const isWarning = cell.pinnCoreTemp >= 45.0 || cell.status !== 'SAFE';

  return (
    <div className="w-80 p-5 rounded-2xl bg-white/90 border border-cyan-500/30 shadow-2xl backdrop-blur-xl space-y-4 font-mono text-slate-900">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-cyan-600">
          <Crosshair className="w-4 h-4" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-display">
            CELL INSPECTOR ({cell.id})
          </h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-900 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        
        {/* Core Temp */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-slate-500 uppercase flex items-center space-x-1">
            <Flame className="w-3 h-3 text-amber-500" />
            <span>PINN Core</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-bold text-red-600 font-display">{cell.pinnCoreTemp}°C</span>
          </div>
          <span className="text-[9px] text-slate-500 block">Surface: {cell.temperature}°C</span>
        </div>

        {/* SOH Health */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-slate-500 uppercase flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            <span>SOH Health</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-bold text-emerald-600 font-display">{cell.health}%</span>
          </div>
          <span className="text-[9px] text-slate-500 block">RUL: {cell.remainingCycles} cycles</span>
        </div>

      </div>

      {/* Secondary Electrical Parameters */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-500">Voltage:</span>
          <span className="text-cyan-700 font-bold">{cell.voltage} V</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Current Load:</span>
          <span className="text-amber-600 font-bold">{cell.current} A</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Module ID:</span>
          <span className="text-slate-900 font-bold">{cell.moduleId}</span>
        </div>
      </div>

      {/* Safety Reasoning */}
      <div
        className={`p-3 rounded-xl border text-xs space-y-1 ${
          isWarning
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-900'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900'
        }`}
      >
        <div className="flex items-center space-x-1.5 font-bold uppercase text-[10px]">
          {isWarning ? <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
          <span>AI Diagnosis</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          {cell.prediction || 'Nominal operating parameters.'}
        </p>
      </div>

    </div>
  );
};

export default InfoPanel;
