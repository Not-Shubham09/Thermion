import React from 'react';
import { BatteryCell3D } from './BatteryCell3D';
import { BatteryCellData, SystemViewMode } from '../../types/twin';

interface BatteryModuleProps {
  moduleId: string;
  position: [number, number, number];
  cells: BatteryCellData[];
  selectedCellId?: string;
  onSelectCell?: (cell: BatteryCellData) => void;
  viewMode?: SystemViewMode;
  explodedOffset?: number;
}

export const BatteryModule: React.FC<BatteryModuleProps> = ({
  position,
  cells,
  selectedCellId,
  onSelectCell,
  viewMode = 'THERMAL',
  explodedOffset = 0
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
          wireframe={viewMode === 'WIREFRAME'}
        />
      </mesh>

      {/* Render Module Cells */}
      {cells.map((cell, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const posX = (c - (cols - 1) / 2) * spacingX;
        const posZ = (r - (rows - 1) / 2) * spacingZ;

        return (
          <BatteryCell3D
            key={cell.id}
            cell={cell}
            position={[posX, 0, posZ]}
            isSelected={selectedCellId === cell.id}
            onSelect={onSelectCell}
            viewMode={viewMode}
          />
        );
      })}
    </group>
  );
};

export default BatteryModule;
