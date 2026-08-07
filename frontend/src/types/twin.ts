export type SystemViewMode = 'THERMAL' | 'ELECTRICAL' | 'COOLING' | 'WIREFRAME';

export type EnergyFlowMode = 'CHARGING' | 'DISCHARGING' | 'IDLE';

export interface BatteryCellData {
  id: string;
  moduleId: string;
  temperature: number;      // Measured surface °C
  pinnCoreTemp: number;     // Predicted PINN core °C
  voltage: number;          // V
  current: number;          // A
  health: number;           // SOH %
  status: 'SAFE' | 'WARNING' | 'CRITICAL';
  prediction: string;       // AI text prediction
  fault?: string;
  remainingCycles: number;
}

export interface BatteryModuleData {
  id: string;
  name: string;
  cells: BatteryCellData[];
  avgTemp: number;
  maxTemp: number;
}

export interface BatteryPackData {
  id: string;
  name: string;
  modules: BatteryModuleData[];
  totalPowerKw: number;
  packVoltage: number;
  packCurrent: number;
  sohPct: number;
  coolingFlowH: number;     // W/m²K
}

export interface TelemetryData {
  timestamp: string;
  current: number;
  voltage: number;
  soc: number;
  cRate: number;
  ambientTemp: number;
}

export interface PredictionData {
  maxTemp: number;
  avgTemp: number;
  status: string;
  hotspots: string[];
}
