import React from 'react';
import { RecommendationResponse, TelemetryInput } from '../types/telemetry';
import { Sliders, Wind, Gauge, ShieldCheck } from 'lucide-react';

interface RecommendationPanelProps {
  recommendation: RecommendationResponse | null;
  input: TelemetryInput;
  onInputChange: (newInput: TelemetryInput) => void;
}

export const RecommendationPanel: React.FC<RecommendationPanelProps> = ({
  recommendation,
  input,
  onInputChange
}) => {
  const targetH = recommendation?.target_fan_h || 8;
  const recommendedCrate = recommendation?.recommended_c_rate || 1.0;
  const tempDecrease = recommendation?.estimated_temp_decrease || 0;

  return (
    <div className="p-5 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between h-full space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              Recommendation Control Engine
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              Real-time Feedback Parameters
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
          CLOSED-LOOP
        </span>
      </div>

      {/* Target Parameters Grid */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Fan Convective H */}
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <div className="flex items-center space-x-1.5 text-cyan-400 text-xs">
            <Wind className="w-3.5 h-3.5" />
            <span className="font-mono text-[10px] uppercase">Cooling Fan h</span>
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-extrabold text-white font-mono">{targetH}</span>
            <span className="text-[10px] text-slate-400">W/m²K</span>
          </div>
        </div>

        {/* Recommended C-Rate */}
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <div className="flex items-center space-x-1.5 text-amber-400 text-xs">
            <Gauge className="w-3.5 h-3.5" />
            <span className="font-mono text-[10px] uppercase">C-Rate Ceiling</span>
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="text-xl font-extrabold text-amber-400 font-mono">{recommendedCrate}C</span>
          </div>
        </div>

      </div>

      {/* Interactive C-Rate Slider */}
      <div className="p-3.5 bg-space-900/80 rounded-xl border border-white/10 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-300 font-medium">Manual Charge C-Rate Override:</span>
          <span className="font-mono font-bold text-cyan-400">{input.c_rate}C</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="6.0"
          step="0.1"
          value={input.c_rate}
          onChange={(e) =>
            onInputChange({
              ...input,
              c_rate: parseFloat(e.target.value),
              current: parseFloat((parseFloat(e.target.value) * 3.0).toFixed(1))
            })
          }
          className="w-full h-1.5 bg-space-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />
        <div className="flex justify-between text-[10px] font-mono text-slate-400">
          <span>0.5C (Trickle)</span>
          <span>3.0C (Fast)</span>
          <span>6.0C (Stress)</span>
        </div>
      </div>

      {/* Projected Temperature Decrease Callout */}
      {tempDecrease > 0 && (
        <div className="flex items-center space-x-2 p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-emerald-300 text-xs font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Intervention yields projected -{tempDecrease}°C core drop.</span>
        </div>
      )}

    </div>
  );
};
