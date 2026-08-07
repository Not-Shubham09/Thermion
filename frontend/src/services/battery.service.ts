import { BatteryTelemetry, HealthReport } from '../types/missionControl';

export class BatteryService {
  public static getTelemetry(selectedCellId?: string): BatteryTelemetry {
    return {
      packId: 'PACK_NMC_811_001',
      selectedCellId: selectedCellId || 'CELL_2_3',
      totalPowerKw: 42.5,
      voltage: 3.84,
      current: 4.5,
      socPct: 78,
      sohPct: 98.2,
      cRate: 2.5,
      ambientTemp: 26.0,
      measuredSurfaceTemp: 34.2,
      pinnCoreTemp: 44.8,
      coolingConvectionH: 14,
      activeMitigation: false
    };
  }

  public static getHealthReport(): HealthReport {
    return {
      batteryScore: 96,
      thermalScore: 88,
      electricalScore: 94,
      predictionScore: 99,
      overallHealth: 94
    };
  }
}
