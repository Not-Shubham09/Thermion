import React from 'react';
import { BatteryTelemetry } from '../../types/missionControl';
import { MetricCard } from '../MetricCard';
import { Zap, Flame, Gauge, Activity, Thermometer, ShieldAlert } from 'lucide-react';

interface KpiCardsGridProps {
  telemetry: BatteryTelemetry;
}

export const KpiCardsGrid: React.FC<KpiCardsGridProps> = ({ telemetry }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
      <MetricCard
        label="Pack Power"
        value={telemetry.totalPowerKw}
        unit="kW"
        icon={Zap}
        subtitle={`V: ${telemetry.voltage}V | I: ${telemetry.current}A`}
        statusColor="amber"
      />

      <MetricCard
        label="PINN Peak Core"
        value={telemetry.pinnCoreTemp}
        unit="°C"
        icon={Flame}
        subtitle={`Surface: ${telemetry.measuredSurfaceTemp}°C`}
        statusColor={telemetry.pinnCoreTemp > 45 ? 'red' : 'cyan'}
        highlight={telemetry.pinnCoreTemp > 45}
      />

      <MetricCard
        label="State of Charge"
        value={telemetry.socPct}
        unit="%"
        icon={Gauge}
        subtitle="Lithium Ion Density"
        statusColor="emerald"
      />

      <MetricCard
        label="C-Rate Ceiling"
        value={telemetry.cRate}
        unit="C"
        icon={Activity}
        subtitle="Dynamic Pulse Bounds"
        statusColor={telemetry.cRate > 3.0 ? 'amber' : 'cyan'}
      />

      <MetricCard
        label="Coolant Convection"
        value={telemetry.coolingConvectionH}
        unit="W/m²K"
        icon={Thermometer}
        subtitle="Active Fan Convection"
        statusColor="blue"
      />

      <MetricCard
        label="State of Health"
        value={telemetry.sohPct}
        unit="%"
        icon={ShieldAlert}
        subtitle="RUL: 320 Cycles"
        statusColor="emerald"
      />
    </div>
  );
};

export default KpiCardsGrid;
