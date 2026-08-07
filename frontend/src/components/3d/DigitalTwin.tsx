import React, { useState } from 'react';
import { BatteryPack } from './BatteryPack';
import { ThermalHeatMap } from './ThermalHeatMap';
import { ParticleSystem } from './ParticleSystem';
import { CellGeometry, PredictionResponse } from '../../types/telemetry';

interface DigitalTwinProps {
  geometryType: CellGeometry;
  prediction: PredictionResponse | null;
  coolingRateH?: number;
  showHeatmapOverlay?: boolean;
}

export const DigitalTwin: React.FC<DigitalTwinProps> = ({
  geometryType,
  prediction,
  coolingRateH = 12,
  showHeatmapOverlay = true
}) => {
  const [selectedCellId, setSelectedCellId] = useState<string | undefined>('C_2_3');

  const coreTemp = prediction?.core_temp || 25.0;
  const nodes = prediction?.temp_distribution || [];

  return (
    <group position={[0, 0, 0]}>
      {/* 3D Multi-cell Pack Assembly */}
      <BatteryPack
        geometryType={geometryType}
        coreTemp={coreTemp}
        selectedCellId={selectedCellId}
        onSelectCell={(id) => setSelectedCellId(id)}
      />

      {/* Spatial 3D Voxel Thermal Heatmap */}
      <ThermalHeatMap nodes={nodes} visible={showHeatmapOverlay} />

      {/* Animated Coolant Liquid Flow Particle System */}
      <ParticleSystem coolingRateH={coolingRateH} />
    </group>
  );
};

export default DigitalTwin;
