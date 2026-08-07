import React from 'react';
import { SafetyAnalysisResponse, RecommendationResponse } from '../types/telemetry';
import { Bot, ShieldAlert, CheckCircle2, AlertTriangle, Zap, Terminal } from 'lucide-react';

interface SafetyAgentPanelProps {
  safety: SafetyAnalysisResponse | null;
  recommendation: RecommendationResponse | null;
  onActivateMitigation: () => void;
  mitigationActive: boolean;
}

export const SafetyAgentPanel: React.FC<SafetyAgentPanelProps> = ({
  safety,
  recommendation,
  onActivateMitigation,
  mitigationActive
}) => {
  const risk = safety?.risk_level || 'SAFE';

  return (
    <div className="p-5 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between h-full space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              Autonomous Safety Agent
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              LLM Cognitive Monitor & Physics Evaluator
            </p>
          </div>
        </div>

        {/* Risk Badge */}
        <div
          className={`flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold font-mono border ${
            risk === 'CRITICAL'
              ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
              : risk === 'WARNING'
              ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
          }`}
        >
          {risk === 'CRITICAL' ? (
            <AlertTriangle className="w-4 h-4" />
          ) : risk === 'WARNING' ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          <span>{risk}</span>
        </div>
      </div>

      {/* Safety Reasoning Output Feed */}
      <div className="p-3.5 bg-space-950/90 rounded-xl border border-white/10 space-y-2 font-mono text-xs">
        <div className="flex items-center space-x-2 text-cyan-400 pb-1 border-b border-white/5 text-[11px]">
          <Terminal className="w-3.5 h-3.5" />
          <span>REAL-TIME REASONING FEED</span>
        </div>

        <p className="text-slate-200 leading-relaxed">
          {safety?.safety_status || 'Evaluating live thermal tensor metrics...'}
        </p>

        {/* Anomalies List */}
        {safety?.anomalies && safety.anomalies.length > 0 && (
          <div className="mt-2 space-y-1.5">
            <span className="text-[11px] text-amber-400 font-semibold uppercase block">
              Anomalies Detected:
            </span>
            {safety.anomalies.map((anom, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-[11px] text-red-300">
                <span className="text-red-400">•</span>
                <span>{anom}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Recommendation & Control Mitigation */}
      <div className="p-3.5 bg-space-900/80 rounded-xl border border-white/10 space-y-3">
        <div>
          <span className="text-[10px] font-mono text-slate-400 uppercase block">
            Prescribed Intervention:
          </span>
          <p className="text-xs text-cyan-300 font-medium mt-1">
            {recommendation?.cooling_action || 'Maintaining nominal thermal controls.'}
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={onActivateMitigation}
          disabled={mitigationActive}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all ${
            mitigationActive
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
              : risk === 'CRITICAL' || risk === 'WARNING'
              ? 'bg-gradient-to-r from-amber-500 to-red-600 text-black shadow-lg shadow-amber-500/25 hover:brightness-110 cursor-pointer'
              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 cursor-pointer'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>
            {mitigationActive ? 'Intervention Active (C-Rate Throttled)' : 'Activate Feedback Mitigation'}
          </span>
        </button>
      </div>

    </div>
  );
};
