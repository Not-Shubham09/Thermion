import { useState, useEffect, useCallback, useRef } from 'react';
import {
  TelemetryInput,
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HealthResponse,
  CellGeometry,
  CyclingPreset,
  HistoricalTelemetryPoint,
  ThermalAlertLog
} from '../types/telemetry';
import { ApiService } from '../services/api';
import { MockApiService } from '../services/mockApi';

export function useTelemetry() {
  // Current battery geometry and preset state
  const [geometry, setGeometry] = useState<CellGeometry>('18650_cylindrical');
  const [activePreset, setActivePreset] = useState<CyclingPreset>('fast_charge_4c');
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [mitigationActive, setMitigationActive] = useState<boolean>(false);

  // Input telemetry parameters
  const [input, setInput] = useState<TelemetryInput>(() =>
    MockApiService.getPresetInput('fast_charge_4c', '18650_cylindrical')
  );

  // Output response states
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [safety, setSafety] = useState<SafetyAnalysisResponse | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  // Historical data series for Recharts (up to 30 points)
  const [history, setHistory] = useState<HistoricalTelemetryPoint[]>([]);
  // Alert logs list
  const [alertLogs, setAlertLogs] = useState<ThermalAlertLog[]>(() =>
    MockApiService.getInitialAlertLogs()
  );

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Execute single telemetry tick
  const tick = useCallback(async () => {
    // Introduce dynamic realistic fluctuations
    setInput((prevInput) => {
      let currentCrate = prevInput.c_rate;
      let currentAmps = prevInput.current;

      // If active mitigation was clicked, throttle current automatically
      if (mitigationActive && currentCrate > 1.2) {
        currentCrate = Number((currentCrate * 0.85).toFixed(1));
        currentAmps = Number((currentAmps * 0.85).toFixed(1));
      }

      const noise = (Math.random() - 0.5) * 0.15;
      const currentNoise = (Math.random() - 0.5) * 0.2;
      const socDrain = 0.002; // gradual charge/discharge shift

      return {
        ...prevInput,
        c_rate: Math.max(0.5, Number((currentCrate + noise * 0.05).toFixed(1))),
        current: Math.max(1.0, Number((currentAmps + currentNoise).toFixed(1))),
        soc: Math.max(0.05, Math.min(0.98, Number((prevInput.soc + socDrain * (currentCrate > 0 ? 0.5 : -0.5)).toFixed(3)))),
        battery_type: geometry
      };
    });
  }, [geometry, mitigationActive]);

  // Main evaluation effect when input changes
  useEffect(() => {
    let isMounted = true;

    async function evaluateSystem() {
      const predRes = await ApiService.predict(input);
      if (!isMounted) return;
      setPrediction(predRes);

      const safRes = await ApiService.analyzeSafety(input, predRes);
      if (!isMounted) return;
      setSafety(safRes);

      const recRes = await ApiService.getRecommendation(safRes, input);
      if (!isMounted) return;
      setRecommendation(recRes);

      const healthRes = await ApiService.getHealth('cell_18650_001', 450, predRes.avg_temp);
      if (!isMounted) return;
      setHealth(healthRes);

      // Append point to historical chart buffer
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setHistory((prevHistory) => {
        const newPoint: HistoricalTelemetryPoint = {
          time: timeStr,
          timestampMs: Date.now(),
          current: input.current,
          voltage: input.voltage,
          soc: Number((input.soc * 100).toFixed(1)),
          c_rate: input.c_rate,
          core_temp: predRes.core_temp,
          surface_temp: predRes.surface_temp,
          max_temp: predRes.max_temp,
          risk_level: safRes.risk_level
        };
        const updated = [...prevHistory, newPoint];
        return updated.slice(-30); // keep last 30 data points
      });

      // Log thermal warning/critical alerts if new
      if (safRes.risk_level !== 'SAFE') {
        setAlertLogs((prevLogs) => {
          // Avoid duplicate logs within 5 seconds
          if (prevLogs.length > 0 && prevLogs[0].risk_level === safRes.risk_level && (Date.now() - new Date(prevLogs[0].timestamp).getTime() < 5000)) {
            return prevLogs;
          }
          const newLog: ThermalAlertLog = {
            id: `alt_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            risk_level: safRes.risk_level,
            max_temp: predRes.max_temp,
            message: safRes.safety_status,
            anomaly_coordinate: safRes.anomalies[0] || undefined,
            mitigation_applied: mitigationActive
          };
          return [newLog, ...prevLogs.slice(0, 19)];
        });
      }
    }

    evaluateSystem();

    return () => {
      isMounted = false;
    };
  }, [input, geometry, mitigationActive]);

  // Handle continuous streaming timer
  useEffect(() => {
    if (isStreaming) {
      timerRef.current = setInterval(tick, 1200);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStreaming, tick]);

  // Trigger Preset change
  const applyPreset = (preset: CyclingPreset) => {
    setActivePreset(preset);
    setMitigationActive(false);
    const newPresetInput = MockApiService.getPresetInput(preset, geometry);
    setInput(newPresetInput);
  };

  // Change geometry shape
  const changeGeometry = (geom: CellGeometry) => {
    setGeometry(geom);
    setInput((prev) => ({ ...prev, battery_type: geom }));
  };

  // Trigger Autonomous Mitigation Action
  const activateMitigation = () => {
    setMitigationActive(true);
    setInput((prev) => ({
      ...prev,
      c_rate: 1.2,
      current: 3.5
    }));
  };

  return {
    geometry,
    changeGeometry,
    activePreset,
    applyPreset,
    isStreaming,
    setIsStreaming,
    input,
    setInput,
    prediction,
    safety,
    recommendation,
    health,
    history,
    alertLogs,
    mitigationActive,
    activateMitigation
  };
}
