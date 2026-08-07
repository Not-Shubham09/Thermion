export type CellGeometry = '18650_cylindrical' | 'prismatic' | 'pouch';

export type CyclingPreset = 'normal' | 'fast_charge_4c' | 'high_drain' | 'thermal_stress';

export type RiskLevel = 'SAFE' | 'WARNING' | 'CRITICAL';

export interface TelemetryInput {
  current: number;          // Amperes (e.g. 4.5)
  voltage: number;          // Volts (e.g. 3.82)
  soc: number;              // State of Charge 0.0 - 1.0 (e.g. 0.90 = 90%)
  ambient_temp: number;     // Celsius (e.g. 25.0)
  c_rate: number;           // C-rate (e.g. 3.0)
  battery_type: CellGeometry;
}

export interface VoxelNode {
  x: number;
  y: number;
  z: number;
  temp: number;             // °C
  isHotspot?: boolean;
}

export interface PredictionResponse {
  max_temp: number;         // °C
  avg_temp: number;         // °C
  core_temp: number;        // PINN predicted internal core temp °C
  surface_temp: number;     // Measured surface temp °C
  temp_distribution: VoxelNode[];
  status: string;
  timestamp: string;
}

export interface SafetyAnalysisResponse {
  risk_level: RiskLevel;
  safety_status: string;
  anomalies: string[];
  recommended_action?: string;
  timestamp: string;
}

export interface RecommendationResponse {
  recommended_c_rate: number;
  cooling_action: string;
  estimated_temp_decrease: number;
  target_fan_h: number;     // W/m²K
  active_mitigation: boolean;
}

export interface HealthResponse {
  battery_id: string;
  cumulative_cycles: number;
  average_operating_temp: number;
  state_of_health_pct: number;           // e.g. 88.4%
  internal_resistance_growth: number;    // e.g. 1.12x
  remaining_useful_life_cycles: number;  // e.g. 320 cycles
  capacity_ah: number;                   // Ah remaining
  nominal_capacity_ah: number;           // Original Ah
}

export interface HistoricalTelemetryPoint {
  time: string;
  timestampMs: number;
  current: number;
  voltage: number;
  soc: number;
  c_rate: number;
  core_temp: number;
  surface_temp: number;
  max_temp: number;
  risk_level: RiskLevel;
}

export interface ThermalAlertLog {
  id: string;
  timestamp: string;
  risk_level: RiskLevel;
  max_temp: number;
  message: string;
  anomaly_coordinate?: string;
  mitigation_applied: boolean;
}
