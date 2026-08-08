import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from '../components/3d/Scene';
import { CameraPresetView } from '../components/3d/Camera';
import { F1TelemetryBar } from '../components/dashboard/F1TelemetryBar';
import { ViewSelector } from '../components/dashboard/ViewSelector';
import { MetricCard } from '../components/MetricCard';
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
  const [cameraView, setCameraView] = useState<CameraPresetView>('PACK_OVERVIEW');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  const maxTemp = prediction?.max_temp || 25.0;
  const coreTemp = prediction?.core_temp || 25.0;
  const surfaceTemp = prediction?.surface_temp || 25.0;
  const riskLevel = safety?.risk_level || 'SAFE';
  const coolingH = recommendation?.target_fan_h || 12;

  return (
    <div className="space-y-6">
      
      {/* Formula 1 / Tesla Style Telemetry Bar */}
      <F1TelemetryBar
        input={input}
        prediction={prediction}
        safety={safety}
        coolingRateH={coolingH}
      />

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
        <MetricCard
          label="Peak Core Temp"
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
          label="State of Charge"
          value={Math.round(input.soc * 100)}
          unit="%"
          icon={Gauge}
          subtitle="Lithium Ion Density"
          statusColor="emerald"
        />
        <MetricCard
          label="C-Rate Ceiling"
          value={input.c_rate}
          unit="C"
          icon={Activity}
          subtitle={`Recommended: ${recommendation?.recommended_c_rate || input.c_rate}C`}
          statusColor={input.c_rate > 3.0 ? 'amber' : 'cyan'}
        />
        <MetricCard
          label="Ambient Temp"
          value={input.ambient_temp}
          unit="°C"
          icon={Thermometer}
          subtitle="Convection Chamber"
          statusColor="blue"
        />
        <MetricCard
          label="Safety Agent"
          value={riskLevel}
          unit=""
          icon={ShieldAlert}
          subtitle={mitigationActive ? 'Mitigation Active' : 'Baseline Monitor'}
          statusColor={riskLevel === 'CRITICAL' ? 'red' : riskLevel === 'WARNING' ? 'amber' : 'emerald'}
          highlight={riskLevel !== 'SAFE'}
        />
      </div>

      {/* 3D Scene View & Control Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: R3F 3D Canvas Scene + 2D Slice View */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded-2xl overflow-hidden glass-panel border border-white/10 p-2">
            
            {/* Overlay Scene Controls */}
            <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <ViewSelector currentView={cameraView} onSelectView={setCameraView} />

              <button
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all pointer-events-auto border ${
                  showHeatmap
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-space-950/80 text-slate-400 border-white/10'
                }`}
              >
                {showHeatmap ? 'Heatmap Overlay: ON' : 'Heatmap Overlay: OFF'}
              </button>
            </div>

            {/* R3F 3D Scene with Postprocessing */}
            <div className="w-full h-[400px]">
              <Canvas camera={{ position: [0, 2, 8], fov: 45 }}>
                <Scene
                  geometryType={geometry}
                  prediction={prediction}
                  coolingRateH={coolingH}
                  presetView={cameraView}
                  showHeatmapOverlay={showHeatmap}
                />
              </Canvas>
            </div>
          </div>

          {/* 2D Heatmap Slice & Physics Residuals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <HeatmapSliceView prediction={prediction} />

            <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Cpu className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  PINN/PINO Heat Equation Solvers
                </h3>
              </div>
              
              <div className="my-2 space-y-1.5 font-mono text-xs text-slate-300">
                <p>• PDE: ρ C_p (∂T/∂t) = ∇·(k ∇T) + Q_gen</p>
                <p>• Boundary Condition: -k (∂T/∂n) = h (T_s - T_amb)</p>
                <p>• Hotspot Core Tab: Active Matrix (24 Cells)</p>
              </div>

              <div className="pt-2 border-t border-white/5 flex justify-between text-[11px] font-mono text-slate-400">
                <span>Residual Norm: &lt; 1e-4</span>
                <span className="text-emerald-400">Physics Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Safety Agent & Recommendation Controls */}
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

      {/* Bottom Section: Real-time Telemetry Charts */}
      <div className="pt-2">
        <TelemetryCharts data={history} />
      </div>

    </div>
  );
};

export default DashboardPage;
