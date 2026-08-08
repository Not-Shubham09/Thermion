export type CellGeometry = '18650_cylindrical' | 'prismatic' | 'pouch';
export type CyclingPreset =
  | 'fast_charge_4c'
  | 'high_drain'
  | 'thermal_stress'
  | 'normal'
  | 'NOMINAL'
  | 'FAST_CHARGE_4C'
  | 'HIGH_DRAIN_5C'
  | 'THERMAL_STRESS_6C';

export type RiskLevel = 'SAFE' | 'WARNING' | 'CRITICAL';

export interface TelemetryInput {
  battery_type: CellGeometry;
  cell_geometry?: CellGeometry;
  ambient_temp: number;
  ambient_temp_c?: number;
  current: number;
  current_load_a?: number;
  voltage: number;
  voltage_v?: number;
  coolant_flow_rate_h?: number;
  c_rate: number;
  soc: number;
  preset?: CyclingPreset;
}

export interface VoxelNode {
  id?: string;
  x: number;
  y: number;
  z: number;
  temp: number;
  temp_c?: number;
  isHotspot?: boolean;
}

export interface PredictionResponse {
  max_temp: number;
  max_temp_c?: number;
  avg_temp: number;
  avg_temp_c?: number;
  surface_temp: number;
  surface_temp_c?: number;
  core_temp: number;
  pinn_core_temp_c?: number;
  heat_flux_w_m2?: number;
  physics_residual_norm?: number;
  status?: string;
  timestamp?: string;
  temp_distribution?: VoxelNode[];
  hotspots?: VoxelNode[];
  voxel_grid?: VoxelNode[];
  risk_level?: RiskLevel;
  inference_time_ms?: number;
}

export interface SafetyAnalysisResponse {
  overall_risk?: RiskLevel;
  risk_level: RiskLevel;
  safety_status?: RiskLevel | string;
  thermal_runaway_probability?: number;
  time_to_critical_sec?: number;
  reasoning_summary?: string;
  recommended_action?: string;
  timestamp?: string;
  detected_anomalies?: string[];
  anomalies: string[];
}

export interface RecommendationResponse {
  cooling_flow_h_override?: number;
  c_rate_limit_override?: number;
  recommended_c_rate?: number;
  target_fan_h?: number;
  cooling_action?: string;
  estimated_temp_decrease?: number;
  action_summary?: string;
  active_mitigation?: boolean | string;
}

export interface HealthResponse {
  battery_id?: string;
  soh_percentage?: number;
  state_of_health_pct?: number;
  cumulative_cycles?: number;
  internal_resistance_growth?: number;
  remaining_useful_life_cycles?: number;
  capacity_ah?: number;
  nominal_capacity_ah?: number;
  average_operating_temp?: number;
  estimated_remaining_cycles?: number;
  capacity_fade_rate?: number;
  internal_resistance_increase_pct?: number;
}

export interface HistoricalTelemetryPoint {
  timestampMs: number;
  time: string;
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
  cell_id?: string;
  description?: string;
  severity?: RiskLevel;
  risk_level?: RiskLevel;
  max_temp?: number;
  message?: string;
  anomaly_coordinate?: string;
  mitigation_applied?: string | boolean;
  active_mitigation?: boolean | string;
}

export interface TelemetryFrame {
  timestamp: string;
  packVoltage: number;
  packCurrent: number;
  powerKw: number;
  cRate: number;
  coolingFlowH: number;
}

export interface ModuleTelemetry {
  moduleId: string;
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
}

export interface BatteryFleetItem {
  battery_id: string;
  battery_type: string;
  state_of_health_pct: number;
  soh_status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  risk_level: 'NORMAL' | 'SAFE' | 'WARNING' | 'CRITICAL';
  remaining_useful_life_cycles: number;
  rul_category: 'HIGH' | 'MEDIUM' | 'LOW';
  voltage: number;
  current: number;
  max_temp: number;
  cumulative_cycles: number;
}

export interface FleetFilterResponse {
  total_count: number;
  filtered_count: number;
  batteries: BatteryFleetItem[];
  status: string;
}

