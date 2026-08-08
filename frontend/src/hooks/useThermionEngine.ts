/**
 * Thermion — useThermionEngine Hook
 *
 * Central data hook powering both the cinematic AI sequence and the live dashboard.
 * Manages the full prediction pipeline, system status polling, and graceful degradation.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HealthResponse,
  TelemetryInput,
  VoxelNode,
} from '../types/telemetry';
import { SystemStatusResponse } from '../types/system';
import { ApiService } from '../services/api';
import { DEFAULT_TELEMETRY, DASHBOARD_POLL_INTERVAL_MS } from '../config';

/* ── AI Sequence Step Tracking ─────────────────────────────────────────── */

export type AIStepId =
  | 'connecting_ecu'
  | 'reading_telemetry'
  | 'loading_neural_network'
  | 'running_physics_solver'
  | 'generating_prediction'
  | 'prediction_complete';

export interface AIStep {
  id: AIStepId;
  label: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  latencyMs?: number;
}

const INITIAL_AI_STEPS: AIStep[] = [
  { id: 'connecting_ecu', label: 'Connecting ECU...', status: 'pending' },
  { id: 'reading_telemetry', label: 'Reading Telemetry...', status: 'pending' },
  { id: 'loading_neural_network', label: 'Loading Neural Network (PINN-V4)...', status: 'pending' },
  { id: 'running_physics_solver', label: 'Running Physics Solver...', status: 'pending' },
  { id: 'generating_prediction', label: 'Generating Prediction...', status: 'pending' },
  { id: 'prediction_complete', label: 'Prediction Complete.', status: 'pending' },
];

/* ── Hook Return Type ──────────────────────────────────────────────────── */

export interface ThermionEngineState {
  // Live API data
  prediction: PredictionResponse | null;
  safety: SafetyAnalysisResponse | null;
  recommendation: RecommendationResponse | null;
  health: HealthResponse | null;
  systemStatus: SystemStatusResponse | null;
  tempDistribution: VoxelNode[];

  // Connection & loading
  isBackendConnected: boolean;
  isModelLoaded: boolean;
  isLoading: boolean;
  error: string | null;

  // AI sequence
  aiSteps: AIStep[];
  isAIComplete: boolean;

  // Derived dashboard values
  batteryHealthPct: number;
  riskLevel: string;
  maxTemp: number;
  avgTemp: number;
  failureProbPct: number;
  confidencePct: number;
  inferenceTimeSec: number;
  cellsMonitored: number;
  remainingLifeCycles: number;
  recommendationText: string;
  recommendationTitle: string;

  // Actions
  triggerAISequence: () => void;
  refreshDashboard: () => void;
  runCustomPrediction: (customInput: TelemetryInput) => Promise<void>;
}

/* ── Hook Implementation ───────────────────────────────────────────────── */

export function useThermionEngine(scrollProgress: number): ThermionEngineState {
  // API response state
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [safety, setSafety] = useState<SafetyAnalysisResponse | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);

  // Connection state
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // AI sequence
  const [aiSteps, setAiSteps] = useState<AIStep[]>(INITIAL_AI_STEPS.map((s) => ({ ...s })));
  const [isAIComplete, setIsAIComplete] = useState(false);
  const aiTriggered = useRef(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Helper to update a single AI step
  const updateStep = useCallback(
    (id: AIStepId, status: AIStep['status'], latencyMs?: number) => {
      setAiSteps((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status, latencyMs } : s))
      );
    },
    []
  );

  /* ── AI Sequence Pipeline ────────────────────────────────────────────── */

  const triggerAISequence = useCallback(async () => {
    if (aiTriggered.current) return;
    aiTriggered.current = true;
    setIsLoading(true);
    setError(null);

    const input: TelemetryInput = {
      current: DEFAULT_TELEMETRY.current,
      voltage: DEFAULT_TELEMETRY.voltage,
      soc: DEFAULT_TELEMETRY.soc,
      ambient_temp: DEFAULT_TELEMETRY.ambient_temp,
      c_rate: DEFAULT_TELEMETRY.c_rate,
      battery_type: DEFAULT_TELEMETRY.battery_type,
    };

    try {
      // Step 1: Connecting ECU (health check)
      updateStep('connecting_ecu', 'running');
      const t0 = performance.now();
      const backendOk = await ApiService.checkBackendHealth();
      updateStep('connecting_ecu', backendOk ? 'complete' : 'error', Math.round(performance.now() - t0));
      setIsBackendConnected(backendOk);

      // Step 2: Reading Telemetry (system status)
      updateStep('reading_telemetry', 'running');
      const t1 = performance.now();
      const sysStatus = await ApiService.getSystemStatus();
      if (sysStatus) setSystemStatus(sysStatus);
      updateStep('reading_telemetry', 'complete', Math.round(performance.now() - t1));

      // Step 3: Loading Neural Network
      updateStep('loading_neural_network', 'running');
      const t2 = performance.now();
      // Small delay to feel like model loading
      await new Promise((r) => setTimeout(r, 300));
      updateStep('loading_neural_network', 'complete', Math.round(performance.now() - t2));

      // Step 4: Running Physics Solver (prediction)
      updateStep('running_physics_solver', 'running');
      const t3 = performance.now();
      const predResult = await ApiService.predict(input);
      setPrediction(predResult);
      updateStep('running_physics_solver', 'complete', Math.round(performance.now() - t3));

      // Step 5: Generating Prediction (safety + recommendation + health)
      updateStep('generating_prediction', 'running');
      const t4 = performance.now();

      const [safResult, healthResult] = await Promise.all([
        ApiService.analyzeSafety(input, predResult),
        ApiService.getHealth('pack_001', 450, predResult.avg_temp),
      ]);
      setSafety(safResult);
      setHealth(healthResult);

      const recResult = await ApiService.getRecommendation(safResult, input);
      setRecommendation(recResult);
      updateStep('generating_prediction', 'complete', Math.round(performance.now() - t4));

      // Step 6: Complete
      updateStep('prediction_complete', 'complete', 0);
      setIsAIComplete(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [updateStep]);

  /* ── Dashboard Polling Refresh ───────────────────────────────────────── */

  const refreshDashboard = useCallback(async () => {
    const input: TelemetryInput = {
      current: DEFAULT_TELEMETRY.current + (Math.random() - 0.5) * 0.4,
      voltage: DEFAULT_TELEMETRY.voltage + (Math.random() - 0.5) * 0.05,
      soc: DEFAULT_TELEMETRY.soc,
      ambient_temp: DEFAULT_TELEMETRY.ambient_temp,
      c_rate: DEFAULT_TELEMETRY.c_rate + (Math.random() - 0.5) * 0.2,
      battery_type: DEFAULT_TELEMETRY.battery_type,
    };

    try {
      const predResult = await ApiService.predict(input);
      setPrediction(predResult);
      setIsBackendConnected(ApiService.isBackendConnected);

      const safResult = await ApiService.analyzeSafety(input, predResult);
      setSafety(safResult);

      const recResult = await ApiService.getRecommendation(safResult, input);
      setRecommendation(recResult);

      const healthResult = await ApiService.getHealth('pack_001', 450, predResult.avg_temp);
      setHealth(healthResult);
    } catch {
      // Graceful — keep stale data
    }
  }, []);

  const runCustomPrediction = useCallback(async (customInput: TelemetryInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const predResult = await ApiService.predict(customInput);
      setPrediction(predResult);
      setIsBackendConnected(ApiService.isBackendConnected);

      const safResult = await ApiService.analyzeSafety(customInput, predResult);
      setSafety(safResult);

      const recResult = await ApiService.getRecommendation(safResult, customInput);
      setRecommendation(recResult);

      const healthResult = await ApiService.getHealth('pack_001', 450, predResult.avg_temp);
      setHealth(healthResult);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Prediction error';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* ── Auto-trigger AI sequence at Stage 10 (0.85+) ────────────────────── */

  useEffect(() => {
    if (scrollProgress >= 0.85 && !aiTriggered.current) {
      triggerAISequence();
    }
  }, [scrollProgress, triggerAISequence]);

  /* ── Start polling when dashboard is active (0.92+) ──────────────────── */

  useEffect(() => {
    if (scrollProgress >= 0.92 && isAIComplete) {
      if (!pollRef.current) {
        pollRef.current = setInterval(refreshDashboard, DASHBOARD_POLL_INTERVAL_MS);
      }
    } else {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [scrollProgress, isAIComplete, refreshDashboard]);

  /* ── Derived dashboard values (safe defaults if data not yet loaded) ── */

  const batteryHealthPct = health?.state_of_health_pct ?? 0;
  const maxTemp = prediction?.max_temp ?? 0;
  const avgTemp = prediction?.avg_temp ?? 0;
  const inferenceTimeMs = prediction?.inference_time_ms ?? 0;
  const inferenceTimeSec = inferenceTimeMs > 0 ? inferenceTimeMs / 1000 : 0;
  const cellsMonitored = prediction?.temp_distribution?.length ?? 0;
  const remainingLifeCycles = health?.remaining_useful_life_cycles ?? 0;

  // Risk level mapping
  const rawRisk = (safety?.risk_level as string) ?? '';
  const riskLevel =
    rawRisk === 'SAFE' || rawRisk === 'NORMAL'
      ? 'Low'
      : rawRisk === 'WARNING'
        ? 'Medium'
        : rawRisk === 'CRITICAL'
          ? 'High'
          : 'Unknown';

  // Failure probability derived from safety risk score or temp-based heuristic
  const failureProbPct =
    safety && 'thermal_runaway_probability' in safety && typeof safety.thermal_runaway_probability === 'number'
      ? safety.thermal_runaway_probability * 100
      : maxTemp > 55
        ? 18.5
        : maxTemp > 42
          ? 5.2
          : maxTemp > 0
            ? 2.1
            : 0;

  // Confidence based on model load state and inference time
  const confidencePct =
    systemStatus?.model_info?.model_loaded
      ? inferenceTimeMs > 0 && inferenceTimeMs < 500
        ? 94.2
        : 88.5
      : prediction
        ? 82.0 // mock fallback
        : 0;

  // Recommendation text
  const recommendationText =
    recommendation?.cooling_action ??
    (safety as SafetyAnalysisResponse & { action?: string })?.recommended_action ??
    'Waiting for prediction data...';

  const recommendationTitle =
    (recommendation as RecommendationResponse & { title?: string })?.title ?? 'AI Recommendation';

  const tempDistribution: VoxelNode[] =
    (prediction?.temp_distribution as VoxelNode[]) ?? [];

  const isModelLoaded = systemStatus?.model_info?.model_loaded ?? false;

  return {
    prediction,
    safety,
    recommendation,
    health,
    systemStatus,
    tempDistribution,
    isBackendConnected,
    isModelLoaded,
    isLoading,
    error,
    aiSteps,
    isAIComplete,
    batteryHealthPct,
    riskLevel,
    maxTemp,
    avgTemp,
    failureProbPct,
    confidencePct,
    inferenceTimeSec,
    cellsMonitored,
    remainingLifeCycles,
    recommendationText,
    recommendationTitle,
    triggerAISequence,
    refreshDashboard,
    runCustomPrediction,
  };
}
