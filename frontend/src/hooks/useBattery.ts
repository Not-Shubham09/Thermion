import { useState, useEffect } from 'react';
import { BatteryTelemetry, HealthReport } from '../types/missionControl';
import { BatteryService } from '../services/battery.service';

export function useBattery(selectedCellId?: string) {
  const [telemetry, setTelemetry] = useState<BatteryTelemetry>(() =>
    BatteryService.getTelemetry(selectedCellId)
  );
  const [healthReport, setHealthReport] = useState<HealthReport>(() =>
    BatteryService.getHealthReport()
  );

  useEffect(() => {
    setTelemetry(BatteryService.getTelemetry(selectedCellId));
  }, [selectedCellId]);

  return { telemetry, healthReport, setTelemetry };
}
