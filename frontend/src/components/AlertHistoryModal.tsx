import React, { useState } from 'react';
import { ThermalAlertLog } from '../types/telemetry';
import { ShieldAlert, Download, Filter, Search, CheckCircle } from 'lucide-react';

interface AlertHistoryProps {
  logs: ThermalAlertLog[];
}

export const AlertHistoryModal: React.FC<AlertHistoryProps> = ({ logs }) => {
  const [filterRisk, setFilterRisk] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    if (filterRisk === 'ALL') return true;
    return log.risk_level === filterRisk;
  });

  const exportCSV = () => {
    const headers = 'ID,Timestamp,Risk Level,Max Temp (°C),Message,Mitigation Applied\n';
    const rows = logs
      .map(
        (l) => `${l.id},${l.timestamp},${l.risk_level},${l.max_temp},"${l.message}",${l.mitigation_applied}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Thermion_Thermal_Alerts_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="p-6 rounded-2xl glass-panel border border-white/10 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white uppercase tracking-wider font-display">
              Thermal Safety Alert Center & Logs
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Historical anomaly audit record & autonomous agent actions
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Filter Dropdown */}
          <div className="flex items-center space-x-2 bg-space-950 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-space-950">All Severity</option>
              <option value="CRITICAL" className="bg-space-950 text-red-400">Critical Only</option>
              <option value="WARNING" className="bg-space-950 text-amber-400">Warning Only</option>
              <option value="SAFE" className="bg-space-950 text-emerald-400">Safe Logs</option>
            </select>
          </div>

          {/* Export CSV Button */}
          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 px-3.5 py-1.5 bg-cyan-500/20 text-cyan-300 rounded-xl border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/30 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Peak Temp</th>
              <th className="py-3 px-4">Agent Anomaly Diagnosis</th>
              <th className="py-3 px-4">Mitigation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs font-mono">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No thermal alerts recorded for current selection.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 text-slate-300">{log.timestamp}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.risk_level === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : log.risk_level === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      }`}
                    >
                      {log.risk_level}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-amber-400">{log.max_temp}°C</td>
                  <td className="py-3 px-4 text-slate-200 max-w-md">
                    {log.message}
                    {log.anomaly_coordinate && (
                      <span className="block text-[10px] text-cyan-400 mt-0.5">
                        Coords: {log.anomaly_coordinate}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {log.mitigation_applied ? (
                      <span className="flex items-center space-x-1 text-emerald-400 text-[11px]">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Applied</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
