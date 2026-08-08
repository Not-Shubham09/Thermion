import React, { useState, useEffect } from 'react';
import { HealthResponse, AlertAcknowledgement } from '../types/telemetry';
import { ApiService } from '../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Battery, Zap, RefreshCw, Activity, ShieldCheck, AlertTriangle, Check, UserCheck, X } from 'lucide-react';

interface HealthProps {
  health: HealthResponse | null;
}

export const HealthDegradationView: React.FC<HealthProps> = ({ health }) => {
  const batteryId = health?.battery_id || 'cell_18650_001';
  const soh = health?.state_of_health_pct || 88.4;
  const cycles = health?.cumulative_cycles || 450;
  const irGrowth = health?.internal_resistance_growth || 1.12;
  const rul = health?.remaining_useful_life_cycles || 320;
  const ahRemaining = health?.capacity_ah || 2.65;

  const degAlertId = `warn_deg_${batteryId}`;
  const rulAlertId = `warn_rul_${batteryId}`;

  const isDegradationWarning = soh < 90.0;
  const isRulWarning = rul < 400;

  const [degAck, setDegAck] = useState<AlertAcknowledgement | null>(null);
  const [rulAck, setRulAck] = useState<AlertAcknowledgement | null>(null);

  const [activeModal, setActiveModal] = useState<'DEGRADATION' | 'RUL' | null>(null);
  const [technicianNote, setTechnicianNote] = useState<string>('');
  const [technicianName, setTechnicianName] = useState<string>('Lead Reliability Engineer');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const fetchAcks = async () => {
      try {
        const acks = await ApiService.getAlertAcknowledgements();
        if (isMounted && acks) {
          if (acks[degAlertId]) setDegAck(acks[degAlertId]);
          if (acks[rulAlertId]) setRulAck(acks[rulAlertId]);
        }
      } catch (err) {
        console.error('Error fetching health acknowledgements:', err);
      }
    };
    fetchAcks();
    return () => {
      isMounted = false;
    };
  }, [degAlertId, rulAlertId]);

  const handleSaveAcknowledgement = async (type: 'DEGRADATION' | 'RUL') => {
    setIsSubmitting(true);
    const alertId = type === 'DEGRADATION' ? degAlertId : rulAlertId;
    const warningType = type === 'DEGRADATION' ? 'DEGRADATION' : 'RUL_WARNING';
    const defaultNote = type === 'DEGRADATION'
      ? `State of Health degradation (${soh}%) inspected; re-balancing scheduled.`
      : `Remaining Useful Life warning (${rul} cycles) verified; cell replacement planned.`;

    try {
      const ack = await ApiService.acknowledgeAlert(
        alertId,
        batteryId,
        warningType,
        technicianNote || defaultNote,
        technicianName
      );
      if (ack) {
        if (type === 'DEGRADATION') setDegAck(ack);
        if (type === 'RUL') setRulAck(ack);
        setActiveModal(null);
        setTechnicianNote('');
      }
    } catch (err) {
      console.error(`Error acknowledging ${type} warning:`, err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate degradation curve forecast data (Cycles 0 to 1000)
  const degradationData = Array.from({ length: 11 }).map((_, idx) => {
    const cycle = idx * 100;
    const capSoh = Math.max(60, 100 - (cycle / 1000) * 22);
    const ir = 1.0 + (cycle / 1000) * 0.3;
    return {
      cycle,
      soh: Number(capSoh.toFixed(1)),
      ir: Number(ir.toFixed(2))
    };
  });

  return (
    <div className="space-y-6 font-mono">
      
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* SOH Metric Card */}
        <div className={`p-4 rounded-2xl glass-panel border flex flex-col justify-between ${isDegradationWarning ? 'border-amber-500/40 bg-amber-500/5' : 'border-cyan-500/30'}`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>State of Health (SOH)</span>
            <Battery className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{soh}%</span>
            <span className={`text-xs font-mono ${isDegradationWarning ? 'text-amber-400 font-bold' : 'text-cyan-400'}`}>
              {isDegradationWarning ? 'Capacity Warning' : 'Nominal'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Capacity: {ahRemaining} Ah / 3.00 Ah
          </p>

          {/* Degradation Acknowledgement Badge / Trigger */}
          {isDegradationWarning && (
            <div className="mt-3 pt-2 border-t border-white/10">
              {degAck ? (
                <div className="text-[11px] text-emerald-400 space-y-0.5">
                  <div className="flex items-center space-x-1 font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>✓ Acknowledged</span>
                  </div>
                  {degAck.technician_note && (
                    <p className="text-[10px] text-emerald-300/80 truncate italic">
                      "{degAck.technician_note}"
                    </p>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setActiveModal('DEGRADATION');
                    setTechnicianNote('');
                  }}
                  className="w-full py-1 px-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-[10px] font-bold cursor-pointer transition-all"
                >
                  Acknowledge Warning
                </button>
              )}
            </div>
          )}
        </div>

        {/* Cumulative Cycles */}
        <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Cumulative Cycling</span>
            <RefreshCw className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{cycles}</span>
            <span className="text-xs font-mono text-amber-400">Cycles</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Avg Temp: {health?.average_operating_temp || 38.5}°C
          </p>
        </div>

        {/* Internal Resistance Growth */}
        <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Impedance Growth</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{irGrowth}x</span>
            <span className="text-xs font-mono text-emerald-400">R_int</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Lithium Plating Risk: Low
          </p>
        </div>

        {/* Remaining Useful Life */}
        <div className={`p-4 rounded-2xl glass-panel border flex flex-col justify-between ${isRulWarning ? 'border-blue-500/40 bg-blue-500/5' : 'border-white/10'}`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Remaining Useful Life</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{rul}</span>
            <span className={`text-xs font-mono ${isRulWarning ? 'text-blue-400 font-bold' : 'text-slate-400'}`}>
              Cycles (RUL)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Until 70% EOL Threshold
          </p>

          {/* RUL Acknowledgement Badge / Trigger */}
          {isRulWarning && (
            <div className="mt-3 pt-2 border-t border-white/10">
              {rulAck ? (
                <div className="text-[11px] text-emerald-400 space-y-0.5">
                  <div className="flex items-center space-x-1 font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>✓ Acknowledged</span>
                  </div>
                  {rulAck.technician_note && (
                    <p className="text-[10px] text-emerald-300/80 truncate italic">
                      "{rulAck.technician_note}"
                    </p>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setActiveModal('RUL');
                    setTechnicianNote('');
                  }}
                  className="w-full py-1 px-2 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 text-[10px] font-bold cursor-pointer transition-all"
                >
                  Acknowledge Warning
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Persistent Warning Banners & Acknowledgements Bar */}
      {(isDegradationWarning || isRulWarning) && (
        <div className="space-y-3">
          
          {/* Degradation Warning Banner */}
          {isDegradationWarning && (
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${degAck ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>
              <div className="flex items-center space-x-3">
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${degAck ? 'text-emerald-400' : 'text-amber-400'}`} />
                <div>
                  <span className="text-xs font-bold uppercase font-outfit block">
                    DEGRADATION WARNING: SOH CAPACITY FADE ({soh}%)
                  </span>
                  <p className="text-xs text-slate-300 mt-0.5">
                    State of Health capacity fade has exceeded normal 10% operating threshold.
                  </p>
                  {degAck && degAck.technician_note && (
                    <p className="text-xs text-emerald-300 font-mono mt-1 italic">
                      Inspection Note: "{degAck.technician_note}" — {degAck.technician_name} ({new Date(degAck.acknowledged_at).toLocaleTimeString()})
                    </p>
                  )}
                </div>
              </div>

              {degAck ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">
                  ✓ Acknowledged
                </span>
              ) : (
                <button
                  onClick={() => {
                    setActiveModal('DEGRADATION');
                    setTechnicianNote('');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-bold whitespace-nowrap cursor-pointer transition-all"
                >
                  Acknowledge Warning
                </button>
              )}
            </div>
          )}

          {/* RUL Warning Banner */}
          {isRulWarning && (
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${rulAck ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-blue-500/10 border-blue-500/30 text-blue-300'}`}>
              <div className="flex items-center space-x-3">
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${rulAck ? 'text-emerald-400' : 'text-blue-400'}`} />
                <div>
                  <span className="text-xs font-bold uppercase font-outfit block">
                    RUL WARNING: REMAINING USEFUL LIFE LOW ({rul} CYCLES)
                  </span>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Estimated remaining useful life cycles is below 400 cycle maintenance baseline.
                  </p>
                  {rulAck && rulAck.technician_note && (
                    <p className="text-xs text-emerald-300 font-mono mt-1 italic">
                      Inspection Note: "{rulAck.technician_note}" — {rulAck.technician_name} ({new Date(rulAck.acknowledged_at).toLocaleTimeString()})
                    </p>
                  )}
                </div>
              </div>

              {rulAck ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">
                  ✓ Acknowledged
                </span>
              ) : (
                <button
                  onClick={() => {
                    setActiveModal('RUL');
                    setTechnicianNote('');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 text-xs font-bold whitespace-nowrap cursor-pointer transition-all"
                >
                  Acknowledge Warning
                </button>
              )}
            </div>
          )}

        </div>
      )}

      {/* Degradation Forecast Curve & Impedance Chart */}
      <div className="p-6 rounded-2xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">
              Arrhenius Capacity Decay & Impedance Growth Forecast
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              SOH Fade Trajectory under continuous 45°C thermal stress
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-xl border border-cyan-500/20">
            PREDICTIVE SOH ENGINE
          </span>
        </div>

        <div className="h-[320px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={degradationData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis dataKey="cycle" stroke="#64748b" label={{ value: 'Cycling Count', position: 'insideBottom', offset: -5 }} />
              <YAxis yAxisId="left" domain={[50, 100]} stroke="#06b6d4" label={{ value: 'SOH (%)', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" domain={[0.8, 1.5]} stroke="#f59e0b" label={{ value: 'IR Multiplier', angle: 90, position: 'insideRight' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#09090b',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px'
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />

              <Line yAxisId="left" type="monotone" dataKey="soh" name="State of Health (%)" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} />
              <Line yAxisId="right" type="monotone" dataKey="ir" name="Internal Resistance Growth (x)" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Acknowledgement Modal Dialog */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-md p-6 bg-[#0a0f14] border border-white/10 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2 text-cyan-400">
                <UserCheck className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white uppercase">
                  Acknowledge {activeModal === 'DEGRADATION' ? 'Degradation' : 'RUL'} Warning
                </h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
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
                  placeholder="e.g. Lead Reliability Engineer"
                  className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Technician Inspection Note</label>
                <textarea
                  rows={3}
                  value={technicianNote}
                  onChange={(e) => setTechnicianNote(e.target.value)}
                  placeholder={
                    activeModal === 'DEGRADATION'
                      ? 'e.g. Cell capacity degradation inspected; re-balancing scheduled.'
                      : 'e.g. RUL threshold verified; cell replacement planned at cycle 750.'
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
                />
              </div>

              <button
                onClick={() => handleSaveAcknowledgement(activeModal)}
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

export default HealthDegradationView;

