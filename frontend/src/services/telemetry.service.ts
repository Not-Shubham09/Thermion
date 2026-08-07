export interface TelemetryPoint {
  time: string;
  coreTemp: number;
  surfaceTemp: number;
  current: number;
  voltage: number;
  cRate: number;
}

export class TelemetryService {
  public static getHistory(): TelemetryPoint[] {
    const times = ['10:00', '10:01', '10:02', '10:03', '10:04', '10:05', '10:06', '10:07', '10:08', '10:09', '10:10'];
    return times.map((t, idx) => ({
      time: t,
      coreTemp: Number((32 + idx * 1.6).toFixed(1)),
      surfaceTemp: Number((28 + idx * 0.9).toFixed(1)),
      current: Number((3.0 + (idx % 3) * 0.5).toFixed(1)),
      voltage: Number((3.7 + idx * 0.02).toFixed(2)),
      cRate: Number((1.0 + (idx > 5 ? 1.5 : 0)).toFixed(1))
    }));
  }
}
