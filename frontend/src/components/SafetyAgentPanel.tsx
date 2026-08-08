import React, { useState, useEffect } from 'react';
import { SafetyAnalysisResponse, RecommendationResponse, AlertAcknowledgement } from '../types/telemetry';
import { Bot, ShieldAlert, CheckCircle2, AlertTriangle, Zap, Terminal, Check, UserCheck, X } from 'lucide-react';
import { ApiService } from '../services/api';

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
  const alertId = `safety_${risk.toLowerCase()}_current`;
  
  const [ack, setAck] = useState<AlertAcknowledgement | null>(null);
  const [showAckModal, setShowAckModal] = useState<boolean>(false);
  const [technicianNote, setTechnicianNote] = useState<string>('');
  const [technicianName, setTechnicianName] = useState<string>('Lead Technician');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const checkAck = async () => {
      if (risk === 'SAFE') {
        setAck(null);
        return;
      }
      try {
        const existing = await ApiService.getAlertAcknowledgement(alertId);
        if (isMounted && existing) {
          setAck(existing);
        }
      } catch (err) {
        // Unacknowledged
      }
    };
    checkAck();
    return () => {
      isMounted = false;
    };
  }, [risk, alertId]);

  const handleAcknowledge = async () => {
    setIsSubmitting(true);
    try {
      const res = await ApiService.acknowledgeAlert(
        alertId,
        'cell_18650_001',
        'THERMAL_RISK',
        technicianNote || `Thermal risk ${risk} acknowledged by safety engineer.`,
        technicianName
      );
      if (res) {
        setAck(res);
        setShowAckModal(false);
      }
    } catch (err) {
      console.error('Error submitting safety acknowledgement:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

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

      {/* Persistent Acknowledgement Status / Action Bar */}
      {risk !== 'SAFE' && (
        <div className="p-3 bg-space-950/80 rounded-xl border border-white/10 space-y-2">
          {ack ? (
            <div className="flex items-center justify-between text-xs text-emerald-400 font-mono">
              <div className="flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span className="font-bold">✓ ACKNOWLEDGED</span>
              </div>
              <span className="text-[10px] text-emerald-300/80 italic font-mono">
                "{ack.technician_note}" — {ack.technician_name}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs text-amber-400 font-mono">
              <div className="flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Unacknowledged Thermal Warning</span>
              </div>
              <button
                onClick={() => setShowAckModal(true)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-[11px] font-bold cursor-pointer transition-all"
              >
                Acknowledge Alert
              </button>
            </div>
          )}
        </div>
      )}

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

      {/* Inline Acknowledgement Modal */}
      {showAckModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md font-mono">
          <div className="relative w-full max-w-md p-5 bg-[#0a0f14] border border-white/10 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center space-x-2 text-cyan-400">
                <UserCheck className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white uppercase">Acknowledge {risk} Warning</h3>
              </div>
              <button onClick={() => setShowAckModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Technician / User Name</label>
                <input
                  type="text"
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  placeholder="e.g. Lead Technician"
                  className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Technician Inspection Note</label>
                <textarea
                  rows={3}
                  value={technicianNote}
                  onChange={(e) => setTechnicianNote(e.target.value)}
                  placeholder="e.g. Battery inspected and temperature is being monitored."
                  className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <button
                onClick={handleAcknowledge}
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <span>Saving Acknowledgement...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>SAVE ACKNOWLEDGEMENT</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

