import React from 'react';
import { BatteryModule } from './BatteryModule';
import { CoolingPlates } from './CoolingPlates';
import { Busbars } from './Busbars';
import { Sensors } from './Sensors';
import { EnergyFlow3D } from './EnergyFlow3D';
import { BatteryCellData, SystemViewMode, EnergyFlowMode } from '../../types/twin';

interface BatteryPackContainerProps {
  explodedFactor?: number; // 0.0 (assembled) to 1.0 (fully exploded)
  viewMode?: SystemViewMode;
  energyFlowMode?: EnergyFlowMode;
  selectedCellId?: string;
  onSelectCell?: (cell: BatteryCellData) => void;
  hideCase?: boolean;
  hideVehicle?: boolean;
  coreTemp?: number;
}

export const BatteryPackContainer: React.FC<BatteryPackContainerProps> = ({
  explodedFactor = 0,
  viewMode = 'THERMAL',
  energyFlowMode = 'CHARGING',
  selectedCellId,
  onSelectCell,
  hideCase = false,
  coreTemp = 36.5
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
      
      {/* Transparent Polycarbonate Top Enclosure Lid (Lifts on Exploded View) */}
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
            wireframe={viewMode === 'WIREFRAME'}
          />
        </mesh>
      )}

      {/* Top Busbar Interconnect Circuit */}
      <Busbars explodedOffsetY={explodedFactor} />

      {/* Thermocouple Sensor Pins */}
      <Sensors />

      {/* Animated Charging / Discharging Energy Flow Pulse Particles */}
      <EnergyFlow3D mode={energyFlowMode} />

      {/* Battery Modules Array */}
      {modules.map((mod, modIdx) => {
        // Generate mock cells for each module
        const moduleCells: BatteryCellData[] = Array.from({ length: 8 }).map((_, cIdx) => {
          const cellId = `${mod.id}_C_${cIdx + 1}`;
          const isCore = (modIdx === 1 || modIdx === 4) && (cIdx === 2 || cIdx === 3);
          const cellTemp = isCore ? coreTemp + 6.5 : coreTemp + (Math.random() - 0.5) * 3;
          return {
            id: cellId,
            moduleId: mod.id,
            temperature: Number(cellTemp.toFixed(1)),
            pinnCoreTemp: Number((cellTemp + 4.2).toFixed(1)),
            voltage: 3.84,
            current: 4.2,
            health: 98.2,
            status: cellTemp > 45 ? 'WARNING' : 'SAFE',
            prediction: cellTemp > 45 ? 'Hotspot risk under 4C fast charge' : 'Nominal operation',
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
            viewMode={viewMode}
            explodedOffset={explodedFactor}
          />
        );
      })}

      {/* Bottom Aluminum Cooling Cold Plate */}
      <CoolingPlates explodedOffsetY={explodedFactor} />

    </group>
  );
};

export default BatteryPackContainer;
