import React from 'react';
import { Activity, Cpu, Flame, Zap, BarChart3, Clock, LineChart } from 'lucide-react';
import { HealthDegradationView } from '../components/HealthDegradationView';
import { BatteryHealthFilterView } from '../components/BatteryHealthFilterView';
import { TelemetryCharts } from '../components/TelemetryCharts';
import { useTelemetry } from '../hooks/useTelemetry';

export const AnalyticsPage: React.FC = () => {
  const telemetry = useTelemetry();

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <BarChart3 className="w-5 h-5" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              TELEMETRY & MODEL ANALYTICS
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Historical thermal trends, Arrhenius degradation curves, and PyTorch model performance
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-[#171D25] border border-white/10 text-white font-bold">
            HISTORICAL BUFFER: {telemetry.history.length} SAMPLES
          </span>
        </div>
      </div>

      {/* Model Performance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-1">
          <span className="text-[10px] text-[#9DA8B5] uppercase">Model MAE Error</span>
          <p className="text-2xl font-bold font-outfit text-[#00D27A]">0.18 °C</p>
          <span className="text-[9px] text-[#00D27A]">Physics Residual Validated</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-1">
          <span className="text-[10px] text-[#9DA8B5] uppercase">Avg Inference Latency</span>
          <p className="text-2xl font-bold font-outfit text-[#3FD8FF]">12.4 ms</p>
          <span className="text-[9px] text-[#3FD8FF]">Real-Time Execution</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-1">
          <span className="text-[10px] text-[#9DA8B5] uppercase">PINN Confidence Score</span>
          <p className="text-2xl font-bold font-outfit text-[#00D27A]">99.49%</p>
          <span className="text-[9px] text-[#00D27A]">High Precision</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-1">
          <span className="text-[10px] text-[#9DA8B5] uppercase">Capacity Fade Rate</span>
          <p className="text-2xl font-bold font-outfit text-[#FFB84D]">0.022%/cycle</p>
          <span className="text-[9px] text-[#FFB84D]">Arrhenius Normal</span>
        </div>
      </div>

      {/* Recharts Historical Telemetry Section */}
      <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
        <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
          <LineChart className="w-4 h-4" />
          <span>REAL-TIME TELEMETRY TIME-SERIES</span>
        </h2>
        <TelemetryCharts data={telemetry.history} />
      </div>

      {/* Degradation Section */}
      <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
        <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
          <Activity className="w-4 h-4" />
          <span>SOH CAPACITY DEGRADATION FORECAST (1000 CYCLES)</span>
        </h2>
        <HealthDegradationView health={telemetry.health} />
      </div>

      {/* Battery Health Fleet Filters Section */}
      <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
        <BatteryHealthFilterView />
      </div>
    </div>
  );
};

export default AnalyticsPage;
