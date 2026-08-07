export type AlertPriority = 'EMERGENCY' | 'CRITICAL' | 'WARNING' | 'NORMAL';

export interface BatteryTelemetry {
  packId: string;
  selectedCellId?: string;
  totalPowerKw: number;
  voltage: number;
  current: number;
  socPct: number;
  sohPct: number;
  cRate: number;
  ambientTemp: number;
  measuredSurfaceTemp: number;
  pinnCoreTemp: number;
  coolingConvectionH: number;
  activeMitigation: boolean;
}

export interface PredictionResult {
  currentTemp: number;
  predictedCoreTemp: number;
  maxExpectedTemp: number;
  riskScore: number;         // 0 to 100
  confidenceScore: number;   // 0 to 100 %
  recommendedAction: string;
  predictionHorizonMin: number;
  hotspots: string[];
}

export interface AlertItem {
  id: string;
  timestamp: string;
  cellId?: string;
  description: string;
  priority: AlertPriority;
  recommendedAction?: string;
  dismissed: boolean;
}

export interface HealthReport {
  batteryScore: number;     // 0-100
  thermalScore: number;     // 0-100
  electricalScore: number;  // 0-100
  predictionScore: number;  // 0-100
  overallHealth: number;    // 0-100
}

export interface DashboardSummary {
  telemetry: BatteryTelemetry;
  prediction: PredictionResult;
  health: HealthReport;
  activeAlertsCount: number;
}
