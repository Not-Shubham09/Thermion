/**
 * Thermion — Vehicle Connection Manager (Frontend Client)
 *
 * Manages active telemetry source, VIN metadata, and live streaming subscriptions.
 */

import { ApiService } from './api';
import { API_BASE_URL } from '../config';

export type TelemetrySourceType = 'SIMULATION' | 'MANUAL' | 'CSV' | 'BLUETOOTH_OBD2';

export interface VehicleStatusInfo {
  vehicle_name: string;
  vin: string;
  connection_type: TelemetrySourceType;
  provider_name: string;
  is_connected: boolean;
  signal_strength: string;
  connection_time: string;
  packet_count: number;
  hardware_ready: boolean;
  bluetooth_status: string;
}

export class VehicleConnectionManager {
  private static activeType: TelemetrySourceType = 'SIMULATION';
  private static vin = '1FTVW1EL5NW004921';
  private static vehicleName = 'Tesla Model 3 Performance (Apex Pack)';
  private static signalStrength = '-42 dBm (Excellent)';
  private static packetCount = 1420;
  private static listeners: Set<(status: VehicleStatusInfo) => void> = new Set();

  public static getStatus(): VehicleStatusInfo {
    return {
      vehicle_name: this.vehicleName,
      vin: this.vin,
      connection_type: this.activeType,
      provider_name:
        this.activeType === 'SIMULATION'
          ? 'Demo Simulation'
          : this.activeType === 'MANUAL'
          ? 'Manual Input'
          : this.activeType === 'CSV'
          ? 'CSV Driving Log'
          : 'Bluetooth OBD-II (Hardware Required)',
      is_connected: this.activeType !== 'BLUETOOTH_OBD2',
      signal_strength:
        this.activeType === 'SIMULATION'
          ? '-42 dBm (Excellent)'
          : this.activeType === 'CSV'
          ? '-58 dBm (USB Cable)'
          : this.activeType === 'BLUETOOTH_OBD2'
          ? '-82 dBm (Bluetooth Ready)'
          : 'Local Interface',
      connection_time: '2026-08-08 04:30:00',
      packet_count: this.packetCount,
      hardware_ready: true,
      bluetooth_status:
        this.activeType === 'BLUETOOTH_OBD2'
          ? 'Hardware Required — Coming Soon (Architecture Ready)'
          : 'Ready',
    };
  }

  public static subscribe(listener: (status: VehicleStatusInfo) => void): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => this.listeners.delete(listener);
  }

  private static notify(): void {
    const status = this.getStatus();
    this.listeners.forEach((fn) => fn(status));
  }

  public static async switchSource(
    sourceType: TelemetrySourceType,
    payload?: Record<string, any>
  ): Promise<VehicleStatusInfo> {
    this.activeType = sourceType;

    try {
      const res = await fetch(`${API_BASE_URL}/vehicle/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connection_type: sourceType, payload }),
      });
      if (res.ok) {
        const json = await res.json();
        this.packetCount = json.packet_count ?? this.packetCount;
      }
    } catch {
      // Fallback
    }

    this.notify();
    return this.getStatus();
  }

  public static getStatusBadgeLabel(): { label: string; color: string } {
    switch (this.activeType) {
      case 'SIMULATION':
        return { label: '● Connected (Simulation)', color: 'text-[#00D27A] bg-[#00D27A]/10 border-[#00D27A]/30' };
      case 'MANUAL':
        return { label: '● Connected (Manual)', color: 'text-[#FFB84D] bg-[#FFB84D]/10 border-[#FFB84D]/30' };
      case 'CSV':
        return { label: '● Connected (CSV Log)', color: 'text-[#3FD8FF] bg-[#3FD8FF]/10 border-[#3FD8FF]/30' };
      case 'BLUETOOTH_OBD2':
        return { label: '● Bluetooth Ready (Hardware Req.)', color: 'text-amber-400 bg-amber-400/10 border-amber-400/30' };
    }
  }
}
