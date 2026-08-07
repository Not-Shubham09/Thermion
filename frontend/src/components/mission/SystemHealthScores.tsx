import React from 'react';
import { HealthReport } from '../../types/missionControl';
import { ShieldCheck } from 'lucide-react';

interface SystemHealthScoresProps {
  health: HealthReport;
}

const ScoreRing: React.FC<{ label: string; score: number; color: string }> = ({ label, score, color }) => {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center space-y-1">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-16 h-16 transform -rotate-90">
          <circle cx="32" cy="32" r={radius} stroke="#27272a" strokeWidth="4.5" fill="transparent" />
          <circle
            cx="32"
            cy="32"
            r={radius}
            stroke={color}
            strokeWidth="4.5"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <span className="absolute font-mono font-extrabold text-sm text-white">{score}%</span>
      </div>
      <span className="text-[10px] font-mono text-slate-400 uppercase">{label}</span>
    </div>
  );
};

export const SystemHealthScores: React.FC<SystemHealthScoresProps> = ({ health }) => {
  return (
    <div className="p-5 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">
            SYSTEM HEALTH AUDIT
          </h3>
        </div>
        <span className="text-[10px] font-mono text-emerald-400">OVERALL: {health.overallHealth}%</span>
      </div>

      <div className="grid grid-cols-4 gap-2 pt-1">
        <ScoreRing label="Battery" score={health.batteryScore} color="#06b6d4" />
        <ScoreRing label="Thermal" score={health.thermalScore} color="#f59e0b" />
        <ScoreRing label="Electrical" score={health.electricalScore} color="#10b981" />
        <ScoreRing label="Predictive" score={health.predictionScore} color="#3b82f6" />
      </div>
    </div>
  );
};

export default SystemHealthScores;
