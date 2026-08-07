import React from 'react';
import { BatteryCell } from './BatteryCell';
import { BatteryCellState } from '../../../types/Cell';

interface BatteryModuleProps {
  moduleId: string;
  position: [number, number, number];
  cells: BatteryCellState[];
  selectedCellId?: string;
  onSelectCell?: (cell: BatteryCellState) => void;
  explodedOffset?: number;
  wireframe?: boolean;
}

export const BatteryModule: React.FC<BatteryModuleProps> = ({
  position,
  cells,
  selectedCellId,
  onSelectCell,
  explodedOffset = 0,
  wireframe = false
}) => {
  const rows = 2;
  const cols = 4;
  const spacingX = 0.55 + explodedOffset * 0.15;
  const spacingZ = 0.55 + explodedOffset * 0.15;

  return (
    <group position={position}>
      {/* Aluminum Module Frame Enclosure */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[2.3 + explodedOffset * 0.4, 1.15, 1.2 + explodedOffset * 0.3]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.2}
          wireframe={wireframe}
        />
      </mesh>

      {/* Render Module Cells */}
      {cells.map((cell, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const posX = (c - (cols - 1) / 2) * spacingX;
        const posZ = (r - (rows - 1) / 2) * spacingZ;

        return (
          <BatteryCell
            key={cell.id}
            cell={cell}
            position={[posX, 0, posZ]}
            isSelected={selectedCellId === cell.id}
            onSelect={onSelectCell}
            wireframe={wireframe}
          />
        );
      })}
    </group>
  );
};

export default BatteryModule;
