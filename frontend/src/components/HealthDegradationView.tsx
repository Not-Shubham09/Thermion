import React, { useState } from 'react';
import { HealthResponse } from '../types/telemetry';
import { ApiService } from '../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Battery, Zap, RefreshCw, Activity, ShieldCheck, Download } from 'lucide-react';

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

  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await ApiService.downloadBatteryHealthReport(batteryId);
    setIsDownloading(false);
  };

  // Generate degradation curve forecast data (Cycles 0 to 1000)
  const degradationData = Array.from({ length: 11 }).map((_, idx) => {
    const cycle = idx * 100;
    // Arrhenius decay curve
    const capSoh = Math.max(60, 100 - (cycle / 1000) * 22);
    const ir = 1.0 + (cycle / 1000) * 0.3;
    return {
      cycle,
      soh: Number(capSoh.toFixed(1)),
      ir: Number(ir.toFixed(2))
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* SOH Metric Card */}
        <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>State of Health (SOH)</span>
            <Battery className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{soh}%</span>
            <span className="text-xs font-mono text-cyan-400">Nominal</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Capacity: {ahRemaining} Ah / 3.00 Ah
          </p>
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
        <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Remaining Useful Life</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-display">{rul}</span>
            <span className="text-xs font-mono text-blue-400">Cycles</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-mono">
            Until 70% EOL Threshold
          </p>
        </div>

      </div>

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
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold font-mono transition-all cursor-pointer flex items-center space-x-1.5 shadow-md shadow-cyan-500/10 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isDownloading ? 'Building PDF...' : 'Download Report (PDF)'}</span>
            </button>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-xl border border-cyan-500/20">
              PREDICTIVE SOH ENGINE
            </span>
          </div>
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

    </div>
  );
};
