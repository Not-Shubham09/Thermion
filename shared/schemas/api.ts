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

// ── POST /api/v1/predict ──────────────────────────────────────────────────────

export interface PredictRequest {
  current: number;          // Cell current (A)
  voltage: number;          // Cell terminal voltage (V)
  soc: number;              // State of Charge [0, 1]
  ambient_temp: number;     // Ambient temperature (°C)
  c_rate: number;           // Charge/discharge C-rate
  battery_type: BatteryType;
}

export interface PredictResponse {
  max_temp: number;
  avg_temp: number;
  temp_distribution: TemperatureNode[];
  status: "success" | "error";
  inference_time_ms?: number;
}

// ── POST /api/v1/analysis ─────────────────────────────────────────────────────

export interface AnalysisRequest {
  max_temp: number;
  c_rate: number;
  battery_type: BatteryType;
}

export interface AnalysisResponse {
  risk_level: RiskLevel;
  safety_status: string;
  anomalies: string[];
}

// ── POST /api/v1/recommendation ──────────────────────────────────────────────

export interface RecommendationRequest {
  risk_level: RiskLevel;
  current: number;
  c_rate: number;
}

export interface RecommendationResponse {
  recommended_c_rate: number;
  cooling_action: string;
  estimated_temp_decrease: number;
  reasons: string[];
}

// ── POST /api/v1/health ───────────────────────────────────────────────────────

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
