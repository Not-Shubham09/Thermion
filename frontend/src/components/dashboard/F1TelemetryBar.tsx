import React from 'react';
import { TelemetryInput, PredictionResponse, SafetyAnalysisResponse } from '../../types/telemetry';
import { Zap, Flame, Wind, Activity, Gauge } from 'lucide-react';

interface F1TelemetryBarProps {
  input: TelemetryInput;
  prediction: PredictionResponse | null;
  safety: SafetyAnalysisResponse | null;
  coolingRateH?: number;
}

export const F1TelemetryBar: React.FC<F1TelemetryBarProps> = ({
  input,
  prediction,
  safety,
  coolingRateH = 12
}) => {
  const packPowerKw = Number(((input.current * input.voltage) / 1000 * 24).toFixed(2));
  const coreTemp = prediction?.core_temp || 25.0;
  const cRateNorm = Math.min(100, (input.c_rate / 6.0) * 100);

  return (
    <div className="w-full bg-space-950/90 border border-white/10 rounded-2xl p-3 lg:p-4 backdrop-blur-md grid grid-cols-2 md:grid-cols-4 gap-4">
      
      {/* 1. Pack Power Output (F1 Style) */}
      <div className="flex items-center space-x-3 border-r border-white/10 pr-2">
        <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Pack Power Output</span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-extrabold text-white font-mono">{packPowerKw}</span>
            <span className="text-xs text-cyan-400 font-mono font-bold">kW</span>
          </div>
        </div>
      </div>

      {/* 2. C-Rate Tachometer Bar */}
      <div className="flex flex-col justify-center border-r border-white/10 pr-2 space-y-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[10px] text-slate-400 uppercase flex items-center space-x-1">
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
            <span>C-Rate Tachometer</span>
          </span>
          <span className="font-bold text-amber-400">{input.c_rate}C</span>
        </div>
        <div className="w-full h-2 bg-space-900 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 transition-all duration-300"
            style={{ width: `${cRateNorm}%` }}
          />
        </div>
      </div>

      {/* 3. PINN Core Temperature Peak */}
      <div className="flex items-center space-x-3 border-r border-white/10 pr-2">
        <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-400 uppercase block">PINN Peak Core</span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-extrabold text-white font-mono">{coreTemp}</span>
            <span className="text-xs text-red-400 font-mono font-bold">°C</span>
          </div>
        </div>
      </div>

      {/* 4. Active Liquid Cooling Convection Stream */}
      <div className="flex items-center space-x-3">
        <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Wind className="w-5 h-5 animate-spin-slow" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Coolant Convection (h)</span>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-extrabold text-cyan-300 font-mono">{coolingRateH}</span>
            <span className="text-xs text-slate-400 font-mono">W/m²K</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default F1TelemetryBar;
