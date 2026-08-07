import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  statusColor?: 'cyan' | 'amber' | 'red' | 'emerald' | 'blue';
  subtitle?: string;
  highlight?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  trendDirection = 'neutral',
  statusColor = 'cyan',
  subtitle,
  highlight = false
}) => {
  const colorMap = {
    cyan: {
      border: 'border-cyan-500/30',
      glow: 'shadow-cyan-500/10',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      text: 'text-cyan-400'
    },
    amber: {
      border: 'border-amber-500/40',
      glow: 'shadow-amber-500/15',
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      text: 'text-amber-400'
    },
    red: {
      border: 'border-red-500/50',
      glow: 'shadow-red-500/20',
      iconBg: 'bg-red-500/20 text-red-400 border-red-500/40',
      text: 'text-red-400'
    },
    emerald: {
      border: 'border-emerald-500/30',
      glow: 'shadow-emerald-500/10',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      text: 'text-emerald-400'
    },
    blue: {
      border: 'border-blue-500/30',
      glow: 'shadow-blue-500/10',
      iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      text: 'text-blue-400'
    }
  };

  const style = colorMap[statusColor];

  return (
    <div
      className={`relative p-4 rounded-2xl glass-panel transition-all duration-300 hover:scale-[1.02] border ${
        highlight ? style.border : 'border-white/10'
      } ${style.glow}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <div className={`p-2 rounded-xl border ${style.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline space-x-1.5">
        <span className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-display">
          {value}
        </span>
        <span className={`text-xs font-mono font-semibold ${style.text}`}>
          {unit}
        </span>
      </div>

      {(subtitle || trend) && (
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/5 pt-2">
          {subtitle && <span>{subtitle}</span>}
          {trend && (
            <span
              className={`font-mono font-medium ${
                trendDirection === 'up'
                  ? 'text-red-400'
                  : trendDirection === 'down'
                  ? 'text-emerald-400'
                  : 'text-slate-400'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
