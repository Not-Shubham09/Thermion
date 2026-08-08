import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, AlertTriangle, CheckCircle2, Filter, X, Zap, Terminal, Check, UserCheck, MessageSquare } from 'lucide-react';
import { useTelemetry } from '../hooks/useTelemetry';
import { RiskLevel, ThermalAlertLog, AlertAcknowledgement } from '../types/telemetry';
import { ApiService } from '../services/api';

export const AlertsPage: React.FC = () => {
  const telemetry = useTelemetry();
  const [filterRisk, setFilterRisk] = useState<'ALL' | RiskLevel>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<ThermalAlertLog | null>(null);
  const [acknowledgements, setAcknowledgements] = useState<Record<string, AlertAcknowledgement>>({});
  const [technicianNote, setTechnicianNote] = useState<string>('');
  const [technicianName, setTechnicianName] = useState<string>('Lead Technician');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Load persistent acknowledgements from backend API on mount
  useEffect(() => {
    let isMounted = true;
    const fetchAcknowledgements = async () => {
      try {
        const acks = await ApiService.getAlertAcknowledgements();
        if (isMounted && acks) {
          setAcknowledgements(acks);
        }
      } catch (err) {
        console.error('Failed to load alert acknowledgements:', err);
      }
    };
    fetchAcknowledgements();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredLogs = telemetry.alertLogs.filter(
    (log) => filterRisk === 'ALL' || log.risk_level === filterRisk
  );

  const handleAcknowledge = async (log: ThermalAlertLog) => {
    if (!log.id) return;
    setIsSubmitting(true);
    try {
      const ack = await ApiService.acknowledgeAlert(
        log.id,
        log.cell_id || 'cell_18650_001',
        log.risk_level || 'THERMAL_RISK',
        technicianNote,
        technicianName
      );
      if (ack) {
        setAcknowledgements((prev) => ({
          ...prev,
          [log.id]: ack,
        }));
      }
    } catch (err) {
      console.error('Error submitting alert acknowledgement:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <Bell className="w-5 h-5" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              THERMAL ALERT NOTIFICATION CENTER
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Real-time thermal anomaly logs, critical threshold events, and persistent alert acknowledgements
          </p>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center space-x-2 bg-[#0a0f14] p-1.5 rounded-xl border border-white/10 text-xs">
          <Filter className="w-3.5 h-3.5 text-[#3FD8FF]" />
          {(['ALL', 'CRITICAL', 'WARNING', 'SAFE'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setFilterRisk(r)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer font-bold ${
                filterRisk === r
                  ? 'bg-[#3FD8FF] text-black shadow-lg shadow-[#3FD8FF]/20'
                  : 'text-[#9DA8B5] hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Alert Feed */}
      <div className="space-y-3">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => {
            const isCritical = log.risk_level === 'CRITICAL';
            const isWarning = log.risk_level === 'WARNING';
            const ack = acknowledgements[log.id];
            const isAck = !!ack;

            return (
              <div
                key={log.id}
                onClick={() => {
                  setSelectedAlert(log);
                  setTechnicianNote(ack?.technician_note || '');
                  setTechnicianName(ack?.technician_name || 'Lead Technician');
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isCritical
                    ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/60'
                    : isWarning
                    ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/60'
                    : 'bg-[#0a0f14]/85 border-white/5 hover:border-[#3FD8FF]/30'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isCritical
                        ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                        : isWarning
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-[#00D27A]/20 text-[#00D27A] border border-[#00D27A]/40'
                    }`}
                  >
                    {isCritical ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white uppercase font-outfit">
                        {log.risk_level ?? 'LOG'} EVENT #{log.id}
                      </span>
                      <span className="text-[10px] text-[#9DA8B5]">{log.timestamp}</span>

                      {/* Visible Acknowledgement Badge */}
                      {isAck && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                          <Check className="w-3 h-3" />
                          <span>✓ Acknowledged</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/90 mt-1">{log.message}</p>
                    
                    {isAck && ack.technician_note && (
                      <p className="text-[11px] text-emerald-300/90 mt-1 font-mono italic">
                        Note: "{ack.technician_note}" — {ack.technician_name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right text-xs">
                  {log.max_temp && (
                    <span className="text-[#FF4D5A] font-bold block">{log.max_temp}°C Peak</span>
                  )}
                  {isAck ? (
                    <span className="text-emerald-400 font-semibold text-[10px] block">Acknowledged</span>
                  ) : (
                    <span className="text-amber-400 text-[10px] block font-bold">Unacknowledged</span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-12 text-center text-[#9DA8B5] text-xs rounded-2xl bg-[#0a0f14]/85 border border-white/5">
            No thermal alert log events match the selected filter.
          </div>
        )}
      </div>

      {/* Alert Inspector & Acknowledgement Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg p-6 bg-[#0a0f14] border border-white/10 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2 text-[#3FD8FF]">
                <Terminal className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white">ALERT DETAIL #{selectedAlert.id}</h3>
              </div>
              <button onClick={() => setSelectedAlert(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p><span className="text-[#9DA8B5]">Timestamp:</span> {selectedAlert.timestamp}</p>
              <p><span className="text-[#9DA8B5]">Severity Risk:</span> {selectedAlert.risk_level}</p>
              <p><span className="text-[#9DA8B5]">Description:</span> {selectedAlert.message}</p>
              {selectedAlert.anomaly_coordinate && (
                <p><span className="text-[#9DA8B5]">3D Voxel Coordinate:</span> {selectedAlert.anomaly_coordinate}</p>
              )}
            </div>

            {/* Acknowledgement Status Panel */}
            {acknowledgements[selectedAlert.id] ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                  <div className="flex items-center space-x-1.5">
                    <Check className="w-4 h-4" />
                    <span>✓ ACKNOWLEDGED BY TECHNICIAN</span>
                  </div>
                  <span className="text-[10px] text-emerald-300/70 font-mono">
                    {new Date(acknowledgements[selectedAlert.id].acknowledged_at).toLocaleString()}
                  </span>
                </div>
                <div className="text-xs text-slate-200 space-y-1">
                  <p><span className="text-slate-400">Technician / User:</span> {acknowledgements[selectedAlert.id].technician_name}</p>
                  {acknowledgements[selectedAlert.id].technician_note && (
                    <p><span className="text-slate-400">Inspection Note:</span> "{acknowledgements[selectedAlert.id].technician_note}"</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#121922] border border-white/10 space-y-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400">
                  <UserCheck className="w-4 h-4" />
                  <span>ACKNOWLEDGE ALERT & ADD TECHNICIAN NOTE</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Technician / User Name</label>
                    <input
                      type="text"
                      value={technicianName}
                      onChange={(e) => setTechnicianName(e.target.value)}
                      placeholder="e.g. Lead Technician"
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Technician Inspection Note</label>
                    <textarea
                      rows={3}
                      value={technicianNote}
                      onChange={(e) => setTechnicianNote(e.target.value)}
                      placeholder="e.g. Battery inspected and temperature is being monitored."
                      className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
                    />
                  </div>

                  <button
                    onClick={() => handleAcknowledge(selectedAlert)}
                    disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <span>Saving Acknowledgement...</span>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>ACKNOWLEDGE ALERT</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedAlert(null)}
              className="w-full py-2 rounded-xl bg-[#171D25] text-slate-300 hover:text-white hover:bg-white/10 text-xs font-bold cursor-pointer"
            >
              CLOSE INSPECTOR
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsPage;

