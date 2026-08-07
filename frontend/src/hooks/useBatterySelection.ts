import { useState } from 'react';
import { BatteryCellState } from '../types/Cell';

export function useBatterySelection() {
  const [selectedCell, setSelectedCell] = useState<BatteryCellState | null>({
    id: 'MOD_2_C_3',
    moduleId: 'MOD_2',
    temperature: 38.4,
    pinnCoreTemp: 48.2,
    voltage: 3.84,
    current: 4.2,
    health: 98.2,
    socPct: 78,
    status: 'WARNING',
    fault: 'OVERHEAT',
    prediction: 'Core temperature elevated under 4C fast charge.',
    remainingCycles: 320
  });

  const [hoveredCellId, setHoveredCellId] = useState<string | null>(null);

  const selectCell = (cell: BatteryCellState) => {
    setSelectedCell(cell);
  };

  const clearSelection = () => {
    setSelectedCell(null);
  };

  return {
    selectedCell,
    hoveredCellId,
    selectCell,
    clearSelection,
    setHoveredCellId
  };
}
