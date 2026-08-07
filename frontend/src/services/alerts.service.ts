import { AlertItem } from '../types/missionControl';

export class AlertsService {
  public static getAlerts(): AlertItem[] {
    return [
      {
        id: 'ALT_001',
        timestamp: '10:08:24',
        cellId: 'CELL_2_3',
        description: 'PINN core temperature exceeded 48°C under 3.5C charge pulse.',
        priority: 'CRITICAL',
        recommendedAction: 'Throttle C-rate cap to 1.5C.',
        dismissed: false
      },
      {
        id: 'ALT_002',
        timestamp: '10:04:12',
        cellId: 'CELL_1_4',
        description: 'Localized thermal gradient delta (+8.4°C core vs surface) detected.',
        priority: 'WARNING',
        recommendedAction: 'Ramp convective fan speed.',
        dismissed: false
      },
      {
        id: 'ALT_003',
        timestamp: '09:55:00',
        cellId: 'CELL_3_1',
        description: 'Nominal discharge cycle completed.',
        priority: 'NORMAL',
        dismissed: false
      }
    ];
  }
}
