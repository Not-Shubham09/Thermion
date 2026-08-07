/**
 * Thermion — TypeScript API Types
 *
 * Mirrors backend/models/schemas.py exactly.
 * ⚠️  Any change to backend schemas MUST be reflected here.
 *
 * Hardik imports these for all API calls in frontend/src/services/
 * and for component prop typing.
 *
 * Owned by: Project Lead (Shubham) — shared integration concern.
 */

import type { BatteryType, RiskLevel } from "../constants/thresholds";

// ── Shared sub-types ──────────────────────────────────────────────────────────

export interface TemperatureNode {
  x: number;    // Normalised x-coordinate [0, 1]
  y: number;    // Normalised y-coordinate [0, 1]
  z: number;    // Normalised z-coordinate [0, 1]
  temp: number; // Predicted temperature at node (°C)
}

// ── 1. Prediction Models ──────────────────────────────────────────────────────

export interface PredictionRequest {
  current: number;          // Cell current (A)
  voltage: number;          // Cell terminal voltage (V)
  soc: number;              // State of Charge [0, 1]
  ambient_temp: number;     // Ambient temperature (°C)
  c_rate: number;           // Charge/discharge C-rate
  battery_type: BatteryType;
  is_charging?: boolean;
}

export type PredictRequest = PredictionRequest;

export interface PredictionResponse {
  max_temp: number;
  avg_temp: number;
  temp_distribution: TemperatureNode[];
  status: "success" | "error";
  inference_time_ms?: number;
}

export type PredictResponse = PredictionResponse;

// ── 2. Safety Agent Result ────────────────────────────────────────────────────

export interface SafetyResult {
  safety_level: "NORMAL" | "WARNING" | "CRITICAL";
  risk_score: number;
  reason: string;
  action: string;
}

// ── 3. Recommendation Result ──────────────────────────────────────────────────

export interface Recommendation {
  title: string;
  description: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
}

// ── 4. Combined Response ─────────────────────────────────────────────────────

export interface CombinedResponse {
  prediction: PredictionResponse;
  safety: SafetyResult;
  recommendation: Recommendation;
}

// ── Legacy / Extended API Endpoint Types ─────────────────────────────────────

export interface AnalysisRequest {
  max_temp: number;
  c_rate: number;
  battery_type: BatteryType;
}

export interface AnalysisResponse {
  risk_level: RiskLevel | "NORMAL";
  safety_status: string;
  anomalies: string[];
}

export interface RecommendationRequest {
  risk_level: RiskLevel | "NORMAL";
  current: number;
  c_rate: number;
}

export interface RecommendationResponse {
  recommended_c_rate: number;
  cooling_action: string;
  estimated_temp_decrease: number;
  reasons: string[];
  title?: string;
  description?: string;
  priority?: string;
}

export interface HealthRequest {
  battery_id: string;
  cumulative_cycles: number;
  average_operating_temp: number;
}

export interface HealthResponse {
  state_of_health_pct: number;
  internal_resistance_growth: number;
  remaining_useful_life_cycles: number;
}
