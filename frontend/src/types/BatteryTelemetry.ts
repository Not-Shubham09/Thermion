/**
 * BatteryTelemetry — centralized frontend data model for battery state.
 *
 * This is the SINGLE SOURCE OF TRUTH for battery data in the frontend.
 * All components must read from this model; never scatter raw values.
 *
 * Backend API integration: replace the DEFAULT_TELEMETRY values with
 * live data fetched from the API. The structure is intentionally flat
 * so it maps 1:1 to the backend TelemetryInput/PredictionResponse shapes.
 */

export interface BatteryTelemetry {
  // Pack-level electrical
  packVoltageV: number;       // Total pack voltage (V)
  packCurrentA: number;       // Pack current (A, positive = discharge)
  powerKw: number;            // Computed: V * A / 1000

  // State
  socPct: number;             // State of Charge (%)
  sohPct: number;             // State of Health / Battery Health (%)
  cRate: number;              // C-rate (ratio of current to capacity)

  // Thermal
  avgTempC: number;           // Average cell temperature (°C)
  maxTempC: number;           // Peak cell temperature (°C)
  ambientTempC: number;       // Ambient/environment temperature (°C)

  // User-configurable inputs (for future wizard/form)
  capacityAh: number;         // Nominal capacity (Ah)
  vehicleLoad: string;        // Descriptive load mode, e.g. "NORMAL" | "HIGH_DRAIN"
  coolingStatus: string;      // Cooling loop state, e.g. "ACTIVE" | "STANDBY"

  // Metadata
  batteryId: string;
  timestamp: string;
}

/**
 * Default telemetry — used when no backend data is available.
 * Replace values here or override with API response.
 */
export const DEFAULT_TELEMETRY: BatteryTelemetry = {
  packVoltageV: 400.8,
  packCurrentA: 210.4,
  powerKw: 84.3,
  socPct: 78,
  sohPct: 98.2,
  cRate: 1.4,
  avgTempC: 31.2,
  maxTempC: 38.4,
  ambientTempC: 24.0,
  capacityAh: 150,
  vehicleLoad: 'NORMAL',
  coolingStatus: 'ACTIVE',
  batteryId: 'PACK_001',
  timestamp: new Date().toISOString()
};

/**
 * Shape required for the future configuration wizard / user inputs.
 * These fields map directly to TelemetryInput in the backend.
 */
export interface BatteryInputConfig {
  capacityAh: number;
  voltageV: number;
  currentA: number;
  ambientTempC: number;
  socPct: number;
  sohPct: number;
  vehicleLoad: string;
  coolingStatus: string;
}

export const DEFAULT_INPUT_CONFIG: BatteryInputConfig = {
  capacityAh: 150,
  voltageV: 400,
  currentA: 210,
  ambientTempC: 24,
  socPct: 78,
  sohPct: 98,
  vehicleLoad: 'NORMAL',
  coolingStatus: 'ACTIVE'
};
