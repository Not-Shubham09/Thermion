export type ExplodedMode = 'ASSEMBLED' | 'MODULES' | 'CELLS' | 'FULL_EXPLODED';

export interface BatteryModuleConfig {
  id: string;
  name: string;
  position: [number, number, number];
  cellCount: number;
}

export interface BatteryPackConfig {
  id: string;
  name: string;
  totalModules: number;
  totalCells: number;
  packVoltage: number;
  packCurrent: number;
}
