export type CellStatus = 'SAFE' | 'WARNING' | 'CRITICAL';
export type CellFault = 'NONE' | 'OVERHEAT' | 'VOLTAGE_DROP' | 'SOH_DEGRADATION';

export interface BatteryCellState {
  id: string;
  moduleId: string;
  temperature: number;      // °C surface
  pinnCoreTemp: number;     // °C predicted core
  voltage: number;          // V
  current: number;          // A
  health: number;           // SOH %
  socPct: number;           // SOC %
  status: CellStatus;
  fault?: CellFault;
  prediction: string;
  remainingCycles: number;
}
