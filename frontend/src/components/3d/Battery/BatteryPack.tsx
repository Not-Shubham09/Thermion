import React from 'react';
import { BatteryModule } from './BatteryModule';
import { CoolingPlate } from './CoolingPlate';
import { Busbar } from './Busbar';
import { Sensor } from './Sensor';
import { BatteryCellState } from '../../../types/Cell';

interface BatteryPackProps {
  explodedFactor?: number;
  hideCase?: boolean;
  showCooling?: boolean;
  showBusbars?: boolean;
  wireframe?: boolean;
  selectedCellId?: string;
  onSelectCell?: (cell: BatteryCellState) => void;
}

export const BatteryPack: React.FC<BatteryPackProps> = ({
  explodedFactor = 0,
  hideCase = false,
  showCooling = true,
  showBusbars = true,
  wireframe = false,
  selectedCellId,
  onSelectCell
}) => {
  // Generate 2x3 module grid (6 modules, 48 cells total)
  const modules = [
    { id: 'MOD_1', pos: [-1.3 - explodedFactor * 0.6, 0, -0.7 - explodedFactor * 0.4] as [number, number, number] },
    { id: 'MOD_2', pos: [0, 0, -0.7 - explodedFactor * 0.4] as [number, number, number] },
    { id: 'MOD_3', pos: [1.3 + explodedFactor * 0.6, 0, -0.7 - explodedFactor * 0.4] as [number, number, number] },
    { id: 'MOD_4', pos: [-1.3 - explodedFactor * 0.6, 0, 0.7 + explodedFactor * 0.4] as [number, number, number] },
    { id: 'MOD_5', pos: [0, 0, 0.7 + explodedFactor * 0.4] as [number, number, number] },
    { id: 'MOD_6', pos: [1.3 + explodedFactor * 0.6, 0, 0.7 + explodedFactor * 0.4] as [number, number, number] }
  ];

  return (
    <group position={[0, 0, 0]}>
      
      {/* Transparent Polycarbonate Cover Lid (Lifts on Exploded View) */}
      {!hideCase && (
        <mesh position={[0, 0.85 + explodedFactor * 1.2, 0]} castShadow>
          <boxGeometry args={[5.2, 0.15, 2.8]} />
          <meshPhysicalMaterial
            color="#06b6d4"
            transparent
            opacity={0.35}
            roughness={0.05}
            metalness={0.9}
            transmission={0.85}
            thickness={0.5}
            clearcoat={1.0}
            wireframe={wireframe}
          />
        </mesh>
      )}

      {/* Top Busbar Circuit */}
      {showBusbars && <Busbar explodedOffsetY={explodedFactor} wireframe={wireframe} />}

      {/* Thermocouple Sensor Pins */}
      <Sensor />

      {/* Battery Modules Array */}
      {modules.map((mod, modIdx) => {
        const moduleCells: BatteryCellState[] = Array.from({ length: 8 }).map((_, cIdx) => {
          const cellId = `${mod.id}_C_${cIdx + 1}`;
          const isHot = (modIdx === 1 || modIdx === 4) && (cIdx === 2 || cIdx === 3);
          const cellTemp = isHot ? 38.4 : 31.2;
          return {
            id: cellId,
            moduleId: mod.id,
            temperature: cellTemp,
            pinnCoreTemp: cellTemp + 9.8,
            voltage: 3.84,
            current: 4.2,
            health: 98.2,
            socPct: 78,
            status: isHot ? 'WARNING' : 'SAFE',
            fault: isHot ? 'OVERHEAT' : 'NONE',
            prediction: isHot ? 'Core temperature elevated under 4C fast charge.' : 'Nominal parameters.',
            remainingCycles: 320
          };
        });

        return (
          <BatteryModule
            key={mod.id}
            moduleId={mod.id}
            position={mod.pos}
            cells={moduleCells}
            selectedCellId={selectedCellId}
            onSelectCell={onSelectCell}
            explodedOffset={explodedFactor}
            wireframe={wireframe}
          />
        );
      })}

      {/* Bottom Aluminum Cooling Cold Plate */}
      {showCooling && <CoolingPlate explodedOffsetY={explodedFactor} wireframe={wireframe} />}

    </group>
  );
};

export default BatteryPack;
