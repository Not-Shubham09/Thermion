import React from 'react';
import { PredictionResult } from '../../types/missionControl';
import { Cpu, AlertTriangle, ShieldCheck, Sparkles, Clock } from 'lucide-react';

interface AiPredictionCardProps {
  prediction: PredictionResult;
}

export const AiPredictionCard: React.FC<AiPredictionCardProps> = ({ prediction }) => {
  const isHighRisk = prediction.riskScore >= 50;

  return (
    <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 flex flex-col justify-between space-y-4 font-mono">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              PINN AI PREDICTION ENGINE
            </h3>
            <p className="text-[11px] text-slate-400">10-Min Horizon Core Thermography</p>
          </div>
        </div>

        <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-xl border border-cyan-500/20 flex items-center space-x-1">
          <Sparkles className="w-3 h-3" />
          <span>{prediction.confidenceScore}% CONFIDENCE</span>
        </span>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-3 gap-3">
        
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Current Temp</span>
          <div className="text-xl font-bold text-white font-display">{prediction.currentTemp}°C</div>
        </div>

        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Predicted Core</span>
          <div className="text-xl font-bold text-red-400 font-display">{prediction.predictedCoreTemp}°C</div>
        </div>

        <div className="p-3 bg-space-950/80 rounded-xl border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase">Risk Score</span>
          <div className={`text-xl font-bold font-display ${isHighRisk ? 'text-amber-400' : 'text-emerald-400'}`}>
            {prediction.riskScore} / 100
          </div>
        </div>

      </div>

      {/* Recommended Action */}
      <div
        className={`p-3.5 rounded-xl border text-xs space-y-1 ${
          isHighRisk
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
        }`}
      >
        <div className="flex items-center space-x-1.5 font-bold uppercase text-[10px]">
          {isHighRisk ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
          <span>Prescribed Autonomous Intervention</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          {prediction.recommendedAction}
        </p>
      </div>

    </div>
  );
};

export default AiPredictionCard;
