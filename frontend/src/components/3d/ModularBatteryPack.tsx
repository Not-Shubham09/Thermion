import React from 'react';
import { ModularCell } from './ModularCell';

interface ModularBatteryPackProps {
  coreTemp?: number;
  selectedCellId?: string;
  onSelectCell?: (cellId: string) => void;
}

export const ModularBatteryPack: React.FC<ModularBatteryPackProps> = ({
  coreTemp = 36.5,
  selectedCellId,
  onSelectCell
}) => {
  const rows = 3;
  const cols = 8;
  const spacingX = 0.58;
  const spacingZ = 0.58;

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellId = `CELL_${r + 1}_${c + 1}`;
      const posX = (c - (cols - 1) / 2) * spacingX;
      const posZ = (r - (rows - 1) / 2) * spacingZ;

      const distFromCenter = Math.sqrt(posX * posX + posZ * posZ);
      const tempVariance = Math.max(0, (2.2 - distFromCenter) * 3.2);
      const cellTemp = Number((coreTemp - 2.0 + tempVariance).toFixed(1));

      cells.push({
        id: cellId,
        pos: [posX, 0.0, posZ] as [number, number, number],
        temp: cellTemp
      });
    }
  }

  return (
    <group position={[0, -0.2, 0]}>
      {/* Aluminum Cooling Cold Plate */}
      <mesh position={[0, -0.62, 0]} receiveShadow>
        <boxGeometry args={[5.0, 0.12, 2.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Busbar Interconnects Circuit Frame */}
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[4.8, 0.03, 2.0]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.2} wireframe />
      </mesh>

      {/* Cell Matrix Array */}
      {cells.map((cell) => (
        <ModularCell
          key={cell.id}
          id={cell.id}
          position={cell.pos}
          temperature={cell.temp}
          isSelected={selectedCellId === cell.id}
          onSelect={onSelectCell}
        />
      ))}
    </group>
  );
};

export default ModularBatteryPack;
