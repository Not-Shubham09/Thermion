import React, { useState } from 'react';
import { Bell, ShieldAlert, AlertTriangle, CheckCircle2, Filter, X, Zap, Terminal } from 'lucide-react';
import { useTelemetry } from '../hooks/useTelemetry';
import { RiskLevel, ThermalAlertLog } from '../types/telemetry';

export const AlertsPage: React.FC = () => {
  const telemetry = useTelemetry();
  const [filterRisk, setFilterRisk] = useState<'ALL' | RiskLevel>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<ThermalAlertLog | null>(null);

  const filteredLogs = telemetry.alertLogs.filter(
    (log) => filterRisk === 'ALL' || log.risk_level === filterRisk
  );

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
            Real-time thermal anomaly logs, critical threshold events, and feedback mitigation audit trail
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
            return (
              <div
                key={log.id}
                onClick={() => setSelectedAlert(log)}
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
                        {log.risk_level ?? 'LOG'} EVENT
                      </span>
                      <span className="text-[10px] text-[#9DA8B5]">{log.timestamp}</span>
                    </div>
                    <p className="text-xs text-white/90 mt-1">{log.message}</p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  {log.max_temp && (
                    <span className="text-[#FF4D5A] font-bold block">{log.max_temp}°C Peak</span>
                  )}
                  {log.mitigation_applied && (
                    <span className="text-[#00D27A] text-[10px] block">Mitigation Active</span>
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

      {/* Alert Inspector Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-lg p-6 bg-[#0a0f14] border border-white/10 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2 text-[#3FD8FF]">
                <Terminal className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white">EVENT DETAIL #{selectedAlert.id}</h3>
              </div>
              <button onClick={() => setSelectedAlert(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p><span className="text-[#9DA8B5]">Timestamp:</span> {selectedAlert.timestamp}</p>
              <p><span className="text-[#9DA8B5]">Severity:</span> {selectedAlert.risk_level}</p>
              <p><span className="text-[#9DA8B5]">Description:</span> {selectedAlert.message}</p>
              {selectedAlert.anomaly_coordinate && (
                <p><span className="text-[#9DA8B5]">3D Voxel Coordinate:</span> {selectedAlert.anomaly_coordinate}</p>
              )}
            </div>

            <button
              onClick={() => setSelectedAlert(null)}
              className="w-full py-2 rounded-xl bg-[#171D25] text-white hover:bg-white/10 text-xs font-bold cursor-pointer"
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
