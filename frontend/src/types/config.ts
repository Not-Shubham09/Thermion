export interface BatteryConfiguration {
  name: string;
  type: '18650_cylindrical' | 'prismatic' | 'pouch';
  capacityKwh: number;
  chemistry: 'NMC_811' | 'LFP' | 'NCA' | 'SOLID_STATE';
  manufacturer: string;
  packConfig: string; // e.g., "96S4P"
}

export interface ElectricalConfiguration {
  nominalVoltageV: number;
  maxCurrentA: number;
  maxPowerKw: number;
  internalResistanceMohm: number;
  chargingCurrentA: number;
  dischargingCurrentA: number;
  chargingMode: 'NOMINAL' | 'FAST_CHARGE_4C' | 'HIGH_DRAIN_5C' | 'THERMAL_STRESS_6C';
  coolingMode: 'LIQUID_ACTIVE' | 'CONVECTIVE_AIR' | 'IMMERSION';
}

export interface EnvironmentConfiguration {
  ambientTempC: number;
  humidityPct: number;
  vehicleSpeedKmh: number;
  motorLoadKw: number;
  roadCondition: 'DRY_ASPHALT' | 'WET' | 'TRACK_RACE' | 'OFFROAD';
  coolingEfficiencyPct: number;
  drivingMode: 'ECO' | 'NORMAL' | 'SPORT' | 'TRACK';
}

export interface SimulationConfiguration {
  durationMin: number;
  predictionHorizonMin: number;
  thermalModel: 'PINN_TRANSIENT_HEAT' | 'LUMPED_CAPACITANCE' | 'FEM_VOXEL';
  refreshRateHz: number;
}

export interface FullSystemConfig {
  battery: BatteryConfiguration;
  electrical: ElectricalConfiguration;
  environment: EnvironmentConfiguration;
  simulation: SimulationConfiguration;
}
