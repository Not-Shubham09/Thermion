import { useState } from 'react';
import { TelemetryService, TelemetryPoint } from '../services/telemetry.service';

export function useTelemetryData() {
  const [history] = useState<TelemetryPoint[]>(() => TelemetryService.getHistory());
  return { history };
}
