import React from 'react';
import { BatteryCellData } from '../../types/twin';
import { Crosshair, Flame, ShieldCheck, AlertTriangle, X, Cpu, Activity, Clock } from 'lucide-react';

interface TwinRightInspectorProps {
  cell: BatteryCellData | null;
  onClose: () => void;
}

export const TwinRightInspector: React.FC<TwinRightInspectorProps> = ({ cell, onClose }) => {
  if (!cell) {
    return (
      <div className="w-80 p-4 rounded-2xl glass-panel border border-white/10 text-center font-mono text-xs text-slate-400">
        Click any 3D cell in the matrix to inspect telemetry parameters.
      </div>
    );
  }

  const isWarning = cell.pinnCoreTemp >= 45.0 || cell.status !== 'SAFE';

  return (
    <div className="w-84 p-5 rounded-2xl bg-[#12161C]/90 border border-white/10 shadow-2xl backdrop-blur-2xl space-y-4 font-mono">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2 text-[#33D6FF]">
          <Crosshair className="w-4 h-4" />
          <h3 className="text-xs font-bold text-[#F5F7FA] uppercase tracking-wider font-outfit">
            CELL INSPECTOR ({cell.id})
          </h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Model Status & Inference HUD */}
      <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#1A2028] rounded-xl border border-white/5 text-[10px]">
        <div>
          <span className="text-slate-400 block">LATENCY</span>
          <span className="text-[#33D6FF] font-bold">12.4 ms</span>
        </div>
        <div>
          <span className="text-slate-400 block">CONFIDENCE</span>
          <span className="text-[#00D084] font-bold">99.49%</span>
        </div>
        <div>
          <span className="text-slate-400 block">STATUS</span>
          <span className="text-emerald-400 font-bold">OPTIMAL</span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        {/* Core Temperature */}
        <div className="p-3 bg-[#1A2028] rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase flex items-center space-x-1">
            <Flame className="w-3 h-3 text-[#FFB547]" />
            <span>PINN Core</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-bold text-[#FF4D5A] font-outfit">{cell.pinnCoreTemp}°C</span>
          </div>
          <span className="text-[9px] text-slate-400 block">Surface: {cell.temperature}°C</span>
        </div>

        {/* State of Health */}
        <div className="p-3 bg-[#1A2028] rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-[#00D084]" />
            <span>SOH Health</span>
          </span>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-bold text-[#00D084] font-outfit">{cell.health}%</span>
          </div>
          <span className="text-[9px] text-slate-400 block">RUL: {cell.remainingCycles} cycles</span>
        </div>
      </div>

      {/* Secondary Electrical Telemetry */}
      <div className="p-3 bg-[#1A2028] rounded-xl border border-white/5 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-400">Operating Voltage:</span>
          <span className="text-[#33D6FF] font-bold">{cell.voltage} V</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Current Load:</span>
          <span className="text-[#FFB547] font-bold">{cell.current} A</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Module ID:</span>
          <span className="text-[#F5F7FA] font-bold">{cell.moduleId}</span>
        </div>
      </div>

      {/* AI Diagnosis Box */}
      <div
        className={`p-3 rounded-xl border text-xs space-y-1 ${
          isWarning
            ? 'bg-[#FFB547]/10 border-[#FFB547]/30 text-[#FFB547]'
            : 'bg-[#00D084]/10 border-[#00D084]/30 text-[#00D084]'
        }`}
      >
        <div className="flex items-center space-x-1.5 font-bold uppercase text-[10px]">
          {isWarning ? <AlertTriangle className="w-3.5 h-3.5 text-[#FFB547]" /> : <ShieldCheck className="w-3.5 h-3.5 text-[#00D084]" />}
          <span>AI Safety Diagnosis</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#F5F7FA]/90">
          {cell.prediction || 'Nominal operating parameters.'}
        </p>
      </div>

      {/* Thermal Scale Legend */}
      <div className="pt-2 space-y-1">
        <div className="flex justify-between text-[9px] text-slate-400">
          <span>25°C (NOMINAL)</span>
          <span>45°C (WARN)</span>
          <span>60°C (CRITICAL)</span>
        </div>
        <div className="w-full h-2 rounded-full thermal-scale-gradient" />
      </div>

    </div>
  );
};

export default TwinRightInspector;
