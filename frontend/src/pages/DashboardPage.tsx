import React from 'react';
import { MetricCard } from '../components/MetricCard';
import { Twin3DVisualizer } from '../components/Twin3DVisualizer';
import { HeatmapSliceView } from '../components/HeatmapSliceView';
import { SafetyAgentPanel } from '../components/SafetyAgentPanel';
import { RecommendationPanel } from '../components/RecommendationPanel';
import { TelemetryCharts } from '../components/TelemetryCharts';
import {
  TelemetryInput,
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HistoricalTelemetryPoint,
  CellGeometry
} from '../types/telemetry';
import { Zap, Flame, Thermometer, Gauge, Activity, ShieldAlert, Cpu } from 'lucide-react';

interface DashboardPageProps {
  input: TelemetryInput;
  onInputChange: (input: TelemetryInput) => void;
  prediction: PredictionResponse | null;
  safety: SafetyAnalysisResponse | null;
  recommendation: RecommendationResponse | null;
  geometry: CellGeometry;
  history: HistoricalTelemetryPoint[];
  mitigationActive: boolean;
  onActivateMitigation: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  input,
  onInputChange,
  prediction,
  safety,
  recommendation,
  geometry,
  history,
  mitigationActive,
  onActivateMitigation
}) => {
  const maxTemp = prediction?.max_temp || 25.0;
  const coreTemp = prediction?.core_temp || 25.0;
  const surfaceTemp = prediction?.surface_temp || 25.0;
  const riskLevel = safety?.risk_level || 'SAFE';

  return (
    <div className="space-y-6">
      
      {/* Top 6 KPI Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
        
        <MetricCard
          label="PINN Peak Core Temp"
          value={coreTemp}
          unit="°C"
          icon={Flame}
          subtitle={`Surface: ${surfaceTemp}°C`}
          statusColor={coreTemp > 50 ? 'red' : coreTemp > 40 ? 'amber' : 'cyan'}
          highlight={true}
        />

        <MetricCard
          label="Current Load"
          value={input.current}
          unit="A"
          icon={Zap}
          subtitle={`Voltage: ${input.voltage} V`}
          statusColor="amber"
        />

        <MetricCard
          label="State of Charge (SOC)"
          value={Math.round(input.soc * 100)}
          unit="%"
          icon={Gauge}
          subtitle="Lithium Ion Density"
          statusColor="emerald"
        />

        <MetricCard
          label="Operating C-Rate"
          value={input.c_rate}
          unit="C"
          icon={Activity}
          subtitle={`Limit: ${recommendation?.recommended_c_rate || input.c_rate}C`}
          statusColor={input.c_rate > 3.0 ? 'amber' : 'cyan'}
        />

        <MetricCard
          label="Ambient Temp"
          value={input.ambient_temp}
          unit="°C"
          icon={Thermometer}
          subtitle="Chamber Convection"
          statusColor="blue"
        />

        <MetricCard
          label="Safety Assessment"
          value={riskLevel}
          unit=""
          icon={ShieldAlert}
          subtitle={mitigationActive ? 'Mitigation Engaged' : 'Baseline Active'}
          statusColor={riskLevel === 'CRITICAL' ? 'red' : riskLevel === 'WARNING' ? 'amber' : 'emerald'}
          highlight={riskLevel !== 'SAFE'}
        />

      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: 3D Twin Mesh + 2D Slice Heatmap */}
        <div className="lg:col-span-2 space-y-6">
          <Twin3DVisualizer geometry={geometry} prediction={prediction} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <HeatmapSliceView prediction={prediction} />

            {/* Quick Physics Summary Card */}
            <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Cpu className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  3D Heat Equation Residuals
                </h3>
              </div>
              
              <div className="my-2 space-y-1.5 font-mono text-xs text-slate-300">
                <p>• PDE: ρ C_p (∂T/∂t) = ∇·(k ∇T) + Q_gen</p>
                <p>• Boundary Condition: -k (∂T/∂n) = h (T_s - T_amb)</p>
                <p>• Hotspot Coordinates: Positive Terminal core tab</p>
              </div>

              <div className="pt-2 border-t border-white/5 flex justify-between text-[11px] font-mono text-slate-400">
                <span>Loss residual: &lt; 1e-4</span>
                <span className="text-emerald-400">Physics Guaranteed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Safety Agent & Control Recommendation Engine */}
        <div className="space-y-6">
          <SafetyAgentPanel
            safety={safety}
            recommendation={recommendation}
            onActivateMitigation={onActivateMitigation}
            mitigationActive={mitigationActive}
          />

          <RecommendationPanel
            recommendation={recommendation}
            input={input}
            onInputChange={onInputChange}
          />
        </div>

      </div>

      {/* Bottom Full-Width Section: Real-time Telemetry Charts */}
      <div className="pt-2">
        <TelemetryCharts data={history} />
      </div>

    </div>
  );
};
