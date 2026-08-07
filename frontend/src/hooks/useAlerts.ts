import { useState } from 'react';
import { AlertItem } from '../types/missionControl';
import { AlertsService } from '../services/alerts.service';

export function useAlerts() {
  const [alerts, setAlerts] = useState<AlertItem[]>(() => AlertsService.getAlerts());

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, dismissed: true } : a)));
  };

  return { alerts: alerts.filter((a) => !a.dismissed), dismissAlert };
}
