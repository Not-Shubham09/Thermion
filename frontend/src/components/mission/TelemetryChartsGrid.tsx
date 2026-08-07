import React from 'react';
import { TelemetryPoint } from '../../services/telemetry.service';
import { TelemetryCharts } from '../TelemetryCharts';

interface TelemetryChartsGridProps {
  history: TelemetryPoint[];
}

export const TelemetryChartsGrid: React.FC<TelemetryChartsGridProps> = ({ history }) => {
  // Map points to HistoricalTelemetryPoint structure expected by TelemetryCharts
  const mappedData = history.map((pt, idx) => ({
    time: pt.time,
    timestampMs: Date.now() - (10 - idx) * 60000,
    current: pt.current,
    voltage: pt.voltage,
    soc: 78,
    c_rate: pt.cRate,
    core_temp: pt.coreTemp,
    surface_temp: pt.surfaceTemp,
    max_temp: pt.coreTemp,
    risk_level: (pt.coreTemp > 45 ? 'WARNING' : 'SAFE') as any
  }));

  return (
    <div className="w-full">
      <TelemetryCharts data={mappedData} />
    </div>
  );
};

export default TelemetryChartsGrid;
