import React from 'react';
import { BatteryCell } from './BatteryCell';
import { CellGeometry } from '../../types/telemetry';

interface BatteryPackProps {
  geometryType: CellGeometry;
  coreTemp: number;
  selectedCellId?: string;
  onSelectCell?: (cellId: string) => void;
}

export const BatteryPack: React.FC<BatteryPackProps> = ({
  geometryType,
  coreTemp,
  selectedCellId,
  onSelectCell
}) => {
  // 4 rows x 6 columns matrix = 24 cells
  const rows = 4;
  const cols = 6;
  const spacingX = 0.65;
  const spacingZ = 0.65;

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellId = `C_${r + 1}_${c + 1}`;
      const posX = (c - (cols - 1) / 2) * spacingX;
      const posZ = (r - (rows - 1) / 2) * spacingZ;

      // Center cells get higher PINN core temperatures
      const distFromCenter = Math.sqrt(posX * posX + posZ * posZ);
      const tempVariance = Math.max(0, (2.0 - distFromCenter) * 3.5);
      const cellTemp = Number((coreTemp - 2.5 + tempVariance).toFixed(1));

      cells.push({
        id: cellId,
        pos: [posX, 0.0, posZ] as [number, number, number],
        temp: cellTemp
      });
    }
  }

  return (
    <group position={[0, 0, 0]}>
      {/* Aluminum Pack Base Enclosure / Cold Plate */}
      <mesh position={[0, -0.7, 0]} receiveShadow>
        <boxGeometry args={[4.2, 0.15, 2.8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Busbar Interconnects top frame */}
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[4.0, 0.04, 2.6]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.15} wireframe />
      </mesh>

      {/* Render 24 Battery Cells */}
      {cells.map((cell) => (
        <BatteryCell
          key={cell.id}
          cellId={cell.id}
          position={cell.pos}
          temperature={cell.temp}
          geometryType={geometryType}
          isSelected={selectedCellId === cell.id}
          onSelectCell={() => onSelectCell && onSelectCell(cell.id)}
        />
      ))}
    </group>
  );
};

export default BatteryPack;
