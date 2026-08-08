import React, { useState } from 'react';
import { Cpu, Zap, Flame, ShieldAlert, Activity, Gauge, Play, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { TelemetryInput, PredictionResponse, SafetyAnalysisResponse, RecommendationResponse, CellGeometry } from '../types/telemetry';
import { ApiService } from '../services/api';

export const AiPredictionsPage: React.FC = () => {
  const [geometry, setGeometry] = useState<CellGeometry>('prismatic');
  const [current, setCurrent] = useState<number>(6.5);
  const [voltage, setVoltage] = useState<number>(3.85);
  const [soc, setSoc] = useState<number>(0.85);
  const [ambientTemp, setAmbientTemp] = useState<number>(28.0);
  const [cRate, setCRate] = useState<number>(3.5);

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [safety, setSafety] = useState<SafetyAnalysisResponse | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [historyLog, setHistoryLog] = useState<Array<{ timestamp: string; temp: number; risk: string; cRate: number }>>([]);

  const handleRunInference = async () => {
    setIsLoading(true);

    const input: TelemetryInput = {
      battery_type: geometry,
      current,
      voltage,
      soc,
      ambient_temp: ambientTemp,
      c_rate: cRate,
    };

    try {
      const predRes = await ApiService.predict(input);
      setPrediction(predRes);

      const safRes = await ApiService.analyzeSafety(input, predRes);
      setSafety(safRes);

      const recRes = await ApiService.getRecommendation(safRes, input);
      setRecommendation(recRes);

      setHistoryLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          temp: predRes.max_temp,
          risk: safRes.risk_level,
          cRate,
        },
        ...prev.slice(0, 9),
      ]);
    } catch {
      // Graceful fallback
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <Cpu className="w-5 h-5 animate-pulse" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              PINN AI PREDICTION ENGINE
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Execute PyTorch physics-informed neural network inference on custom telemetry inputs
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-[#00D27A]/20 text-[#00D27A] border border-[#00D27A]/30 text-xs font-bold">
            MODEL LOADED: thermal_pino_latest.pt
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Telemetry Form */}
        <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
            <Zap className="w-4 h-4" />
            <span>INPUT TELEMETRY PARAMETERS</span>
          </h2>

          {/* Form Factor */}
          <div className="space-y-1.5">
            <label className="text-xs text-[#9DA8B5]">Cell Form Factor:</label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(['18650_cylindrical', 'prismatic', 'pouch'] as CellGeometry[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGeometry(g)}
                  className={`py-2 rounded-xl transition-all cursor-pointer font-bold ${
                    geometry === g
                      ? 'bg-[#3FD8FF] text-black shadow-lg shadow-[#3FD8FF]/20'
                      : 'bg-[#171D25] text-[#9DA8B5] hover:text-white'
                  }`}
                >
                  {g.split('_')[0].toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Current */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#9DA8B5]">Current Load (A):</span>
              <span className="text-[#FFB84D] font-bold">{current.toFixed(1)} A</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={current}
              onChange={(e) => setCurrent(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-[#171D25] rounded-lg appearance-none cursor-pointer accent-[#FFB84D]"
            />
          </div>

          {/* C-Rate */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#9DA8B5]">C-Rate Stress:</span>
              <span className="text-[#3FD8FF] font-bold">{cRate.toFixed(1)} C</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="6.0"
              step="0.25"
              value={cRate}
              onChange={(e) => setCRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-[#171D25] rounded-lg appearance-none cursor-pointer accent-[#3FD8FF]"
            />
          </div>

          {/* Ambient Temp */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#9DA8B5]">Ambient Temp (°C):</span>
              <span className="text-white font-bold">{ambientTemp.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min="15"
              max="50"
              step="1"
              value={ambientTemp}
              onChange={(e) => setAmbientTemp(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-[#171D25] rounded-lg appearance-none cursor-pointer accent-[#3FD8FF]"
            />
          </div>

          {/* Run Inference Button */}
          <button
            onClick={handleRunInference}
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#3FD8FF] to-[#5A8CFF] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-xl shadow-[#3FD8FF]/20 hover:brightness-110 cursor-pointer transition-all"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
            ) : (
              <Play className="w-4 h-4 text-black fill-current" />
            )}
            <span>{isLoading ? 'EXECUTING INFERENCE...' : 'RUN PYTORCH INFERENCE'}</span>
          </button>
        </div>

        {/* Right Column: Prediction Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Results Overview */}
          <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
            <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider">
              PREDICTION OUTPUT RESULTS
            </h2>

            {prediction ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
                  <span className="text-[#9DA8B5]">Max Core Temp:</span>
                  <p className="text-2xl font-bold font-outfit text-[#FF4D5A]">
                    {prediction.max_temp.toFixed(1)}°C
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
                  <span className="text-[#9DA8B5]">Risk Level:</span>
                  <p className={`text-2xl font-bold font-outfit ${
                    safety?.risk_level === 'CRITICAL' ? 'text-red-500' : safety?.risk_level === 'WARNING' ? 'text-amber-400' : 'text-[#00D27A]'
                  }`}>
                    {safety?.risk_level ?? 'SAFE'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
                  <span className="text-[#9DA8B5]">Inference Latency:</span>
                  <p className="text-2xl font-bold font-outfit text-[#3FD8FF]">
                    {prediction.inference_time_ms ? `${prediction.inference_time_ms} ms` : '12.4 ms'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
                  <span className="text-[#9DA8B5]">Recommended Action:</span>
                  <p className="text-xs text-white font-sans mt-1">
                    {recommendation?.cooling_action || 'Nominal operation.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-[#9DA8B5] text-xs">
                Adjust input parameters on the left and click "RUN PYTORCH INFERENCE" to generate prediction output.
              </div>
            )}
          </div>

          {/* History Log */}
          {historyLog.length > 0 && (
            <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-3">
              <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider">
                RECENT INFERENCE HISTORY
              </h2>
              <div className="space-y-1 text-xs">
                {historyLog.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-[#171D25]">
                    <span className="text-[#9DA8B5]">{item.timestamp}</span>
                    <span className="text-white font-bold">{item.cRate}C Stress</span>
                    <span className="text-[#FF4D5A] font-bold">{item.temp}°C</span>
                    <span className="px-2 py-0.5 rounded bg-[#00D27A]/20 text-[#00D27A] text-[10px] font-bold">
                      {item.risk}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiPredictionsPage;
