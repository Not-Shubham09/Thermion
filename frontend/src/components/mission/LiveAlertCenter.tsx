import React from 'react';
import { AlertItem } from '../../types/missionControl';
import { ShieldAlert, AlertTriangle, CheckCircle, X, Bell } from 'lucide-react';

interface LiveAlertCenterProps {
  alerts: AlertItem[];
  onDismiss: (id: string) => void;
  onSelectCell?: (cellId: string) => void;
}

export const LiveAlertCenter: React.FC<LiveAlertCenterProps> = ({ alerts, onDismiss, onSelectCell }) => {
  return (
    <div className="p-5 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between space-y-3 font-mono">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">
            LIVE SYSTEM ALERT CENTER ({alerts.length})
          </h3>
        </div>
        <span className="text-[10px] text-slate-500">Real-time Feed</span>
      </div>

      {/* Alert Feed List */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {alerts.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">
            No active safety alerts. System operating nominally.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-xs ${
                alert.priority === 'CRITICAL' || alert.priority === 'EMERGENCY'
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : alert.priority === 'WARNING'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/40">
                    {alert.priority}
                  </span>
                  <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                  {alert.cellId && (
                    <button
                      onClick={() => onSelectCell && onSelectCell(alert.cellId!)}
                      className="text-[10px] font-bold text-cyan-400 hover:underline cursor-pointer"
                    >
                      [{alert.cellId}]
                    </button>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-200">
                  {alert.description}
                </p>
              </div>

              <button
                onClick={() => onDismiss(alert.id)}
                className="text-slate-400 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default LiveAlertCenter;
