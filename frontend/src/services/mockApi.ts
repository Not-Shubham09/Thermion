import {
  TelemetryInput,
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HealthResponse,
  VoxelNode,
  RiskLevel,
  CellGeometry,
  CyclingPreset,
  ThermalAlertLog
} from '../types/telemetry';

// Physics parameters for heat generation
const HEAT_GENERATION_COEFF = {
  '18650_cylindrical': 1.4,
  'prismatic': 1.1,
  'pouch': 0.95
};

export class MockApiService {
  private static simulationStep = 0;

  /**
   * Generates a 3D thermal voxel mesh grid based on physical equations:
   * Q_gen = I^2 * R_int + I * T * (dU/dT)
   * PINN core calculation predicts peak temperature at internal center / positive terminal tab.
   */
  public static generatePrediction(input: TelemetryInput): PredictionResponse {
    this.simulationStep++;
    const { current, c_rate, battery_type, ambient_temp, soc } = input;
    const geomFactor = HEAT_GENERATION_COEFF[battery_type] || 1.2;

    // Joule heating + internal resistance heat term
    const jouleHeat = Math.pow(current, 1.8) * 0.15 * geomFactor;
    const cRateStress = Math.pow(c_rate, 1.4) * 2.8;
    const socFactor = 1.0 + Math.sin(soc * Math.PI) * 0.25;

    // Base temperature calculation
    const surfaceTemp = Number((ambient_temp + (jouleHeat + cRateStress) * 0.6 * socFactor).toFixed(1));
    // Core PINN prediction is 4°C to 18°C higher depending on C-rate
    const coreTempDelta = (c_rate * 3.8 + current * 0.8) * (battery_type === '18650_cylindrical' ? 1.3 : 1.0);
    const coreTemp = Number((surfaceTemp + coreTempDelta).toFixed(1));
    const maxTemp = Math.max(coreTemp, surfaceTemp);
    const avgTemp = Number(((coreTemp + surfaceTemp) / 2).toFixed(1));

    // Build 3D Voxel Node Grid (5x5x5 grid or cylindrical radius/height layout)
    const voxelGrid: VoxelNode[] = [];
    const steps = 5;

    if (battery_type === '18650_cylindrical') {
      // Cylindrical coordinates (r, theta, z) mapped to (x, y, z)
      for (let rIdx = 0; rIdx < steps; rIdx++) {
        const r = rIdx / (steps - 1); // 0 (core) to 1 (surface)
        for (let aIdx = 0; aIdx < 8; aIdx++) {
          const angle = (aIdx / 8) * Math.PI * 2;
          for (let zIdx = 0; zIdx < steps; zIdx++) {
            const z = zIdx / (steps - 1); // 0 (bottom) to 1 (top terminal)
            const x = Number((r * Math.cos(angle)).toFixed(2));
            const y = Number((r * Math.sin(angle)).toFixed(2));

            // Core (r close to 0) and Top Terminal (z close to 1) are hottest
            const radialThermalGradient = Math.pow(1 - r, 1.6);
            const axialThermalGradient = Math.pow(z, 1.2) * 0.4;
            const nodeTemp = Number((surfaceTemp + (coreTemp - surfaceTemp) * radialThermalGradient + axialThermalGradient * 5).toFixed(1));

            const isHotspot = nodeTemp >= maxTemp - 1.5 && nodeTemp > 45;

            voxelGrid.push({
              x,
              y,
              z,
              temp: nodeTemp,
              isHotspot
            });
          }
        }
      }
    } else {
      // Rectangular Voxel Mesh (Prismatic / Pouch)
      for (let xIdx = 0; xIdx < steps; xIdx++) {
        const x = Number(((xIdx / (steps - 1)) - 0.5).toFixed(2));
        for (let yIdx = 0; yIdx < steps; yIdx++) {
          const y = Number(((yIdx / (steps - 1)) - 0.5).toFixed(2));
          for (let zIdx = 0; zIdx < steps; zIdx++) {
            const z = Number((zIdx / (steps - 1)).toFixed(2));

            // Core center distance
            const distFromCenter = Math.sqrt(x * x + y * y);
            const coreGradient = Math.max(0, 1 - distFromCenter * 1.5);
            const tabEffect = z > 0.8 ? 0.3 : 0.0;
            const nodeTemp = Number((surfaceTemp + (coreTemp - surfaceTemp) * coreGradient + tabEffect * 8).toFixed(1));

            const isHotspot = nodeTemp >= maxTemp - 1.5 && nodeTemp > 45;

            voxelGrid.push({
              x,
              y,
              z,
              temp: nodeTemp,
              isHotspot
            });
          }
        }
      }
    }

    return {
      max_temp: maxTemp,
      avg_temp: avgTemp,
      core_temp: coreTemp,
      surface_temp: surfaceTemp,
      temp_distribution: voxelGrid,
      status: 'success',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Battery Safety Agent analysis based on predicted core thermography
   */
  public static generateSafetyAnalysis(input: TelemetryInput, prediction: PredictionResponse): SafetyAnalysisResponse {
    const { max_temp, core_temp } = prediction;
    const { c_rate, battery_type } = input;

    let risk_level: RiskLevel = 'SAFE';
    let safety_status = 'Cell thermal parameters within nominal operating bounds (15°C - 35°C).';
    const anomalies: string[] = [];
    let recommended_action = 'Continue baseline monitoring.';

    if (max_temp >= 55.0 || core_temp >= 58.0) {
      risk_level = 'CRITICAL';
      safety_status = 'CRITICAL THERMAL RUNAWAY RISK: Core temperature exceeded threshold limit (55°C)! Immediate cooling and current reduction required.';
      anomalies.push(`Severe localized hotspot detected at positive terminal tab core (${max_temp}°C).`);
      anomalies.push(`PINN residual gradient indicates accelerated core heat production under ${c_rate}C rate.`);
      recommended_action = 'Emergency current limit throttle to 0.5C. Maximize cooling fan convection to 25 W/m²K.';
    } else if (max_temp >= 42.0 || c_rate >= 3.0) {
      risk_level = 'WARNING';
      safety_status = 'THERMAL ELEVATION WARNING: Core temperature approaching upper threshold limit.';
      anomalies.push(`Internal core temperature (${core_temp}°C) exceeds surface temperature by ${(core_temp - prediction.surface_temp).toFixed(1)}°C.`);
      anomalies.push(`High charge rate (${c_rate}C) inducing localized thermal gradient across ${battery_type} geometry.`);
      recommended_action = 'Reduce charging rate cap to 1.5C and ramp convective cooling fan speed.';
    }

    return {
      risk_level,
      safety_status,
      anomalies,
      recommended_action,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Recommendation Engine feedback controls
   */
  public static generateRecommendation(safety: SafetyAnalysisResponse, input: TelemetryInput): RecommendationResponse {
    const { risk_level } = safety;
    const { c_rate } = input;

    if (risk_level === 'CRITICAL') {
      return {
        recommended_c_rate: 0.5,
        cooling_action: 'CRITICAL OVERRIDE: Ramp convective fan to 100% capacity (Target h: 28 W/m²K) and engage liquid cooling loop.',
        estimated_temp_decrease: 12.5,
        target_fan_h: 28,
        active_mitigation: true
      };
    } else if (risk_level === 'WARNING') {
      return {
        recommended_c_rate: Math.min(1.5, c_rate * 0.5),
        cooling_action: 'Increase convective cooling fan speed (Target h: 18 W/m²K).',
        estimated_temp_decrease: 4.8,
        target_fan_h: 18,
        active_mitigation: true
      };
    }

    return {
      recommended_c_rate: c_rate,
      cooling_action: 'Maintain active nominal fan speed (Target h: 8 W/m²K).',
      estimated_temp_decrease: 0,
      target_fan_h: 8,
      active_mitigation: false
    };
  }

  /**
   * Health Agent Arrhenius degradation metrics
   */
  public static generateHealthData(batteryId: string = 'cell_18650_001', cycleCount: number = 450, avgTemp: number = 38.5): HealthResponse {
    // Arrhenius degradation math: k = A * exp(-Ea / (R * T))
    const tempKelvin = avgTemp + 273.15;
    const degradationRate = Math.exp(-4200 / tempKelvin) * 8500;
    
    const capacityFade = (cycleCount / 1000) * degradationRate * 10.5;
    const sohPct = Math.max(60.0, Number((100 - capacityFade).toFixed(1)));
    const irGrowth = Number((1.0 + (100 - sohPct) * 0.012).toFixed(2));
    const rulCycles = Math.max(0, Math.round((sohPct - 70) * 22));

    return {
      battery_id: batteryId,
      cumulative_cycles: cycleCount,
      average_operating_temp: avgTemp,
      state_of_health_pct: sohPct,
      internal_resistance_growth: irGrowth,
      remaining_useful_life_cycles: rulCycles,
      capacity_ah: Number((3.0 * (sohPct / 100)).toFixed(2)),
      nominal_capacity_ah: 3.0
    };
  }

  /**
   * Presets configuration for quick telemetry triggers
   */
  public static getPresetInput(preset: CyclingPreset, geometry: CellGeometry): TelemetryInput {
    switch (preset) {
      case 'fast_charge_4c':
        return {
          current: 12.0,
          voltage: 4.15,
          soc: 0.78,
          ambient_temp: 28.0,
          c_rate: 4.0,
          battery_type: geometry
        };
      case 'high_drain':
        return {
          current: 15.0,
          voltage: 3.65,
          soc: 0.45,
          ambient_temp: 30.0,
          c_rate: 5.0,
          battery_type: geometry
        };
      case 'thermal_stress':
        return {
          current: 18.0,
          voltage: 4.20,
          soc: 0.92,
          ambient_temp: 42.0,
          c_rate: 6.0,
          battery_type: geometry
        };
      case 'normal':
      default:
        return {
          current: 3.0,
          voltage: 3.85,
          soc: 0.65,
          ambient_temp: 25.0,
          c_rate: 1.0,
          battery_type: geometry
        };
    }
  }

  /**
   * Sample alert history log entries
   */
  public static getInitialAlertLogs(): ThermalAlertLog[] {
    return [
      {
        id: 'alt_001',
        timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString(),
        risk_level: 'WARNING',
        max_temp: 46.8,
        message: 'Core temperature elevated under 3.5C charge pulse.',
        anomaly_coordinate: '(0.2, 0.1, 0.8)',
        mitigation_applied: true
      },
      {
        id: 'alt_002',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toLocaleTimeString(),
        risk_level: 'SAFE',
        max_temp: 34.2,
        message: 'Nominal discharge cycle completed.',
        mitigation_applied: false
      }
    ];
  }
}
