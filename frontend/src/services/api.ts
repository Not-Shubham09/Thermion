/**
 * Thermion — Unified API Service
 *
 * All backend communication flows through this service.
 * Falls back to MockApiService when the backend is unreachable.
 */

import {
  TelemetryInput,
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HealthResponse,
  AlertAcknowledgement,
} from '../types/telemetry';
import { SystemStatusResponse } from '../types/system';
import { MockApiService } from './mockApi';
import { API_BASE_URL } from '../config';

/** Lightweight typed fetch wrapper — never throws, returns null on failure */
async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T; ok: true } | { data: null; ok: false; error: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) {
      return { data: null, ok: false, error: `${res.status} ${res.statusText}` };
    }
    const json = (await res.json()) as T;
    return { data: json, ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { data: null, ok: false, error: message };
  }
}

export class ApiService {
  private static _useMock = false;
  private static _lastBackendOk = true;

  public static setMockMode(enable: boolean): void {
    this._useMock = enable;
  }

  public static isMockMode(): boolean {
    return this._useMock;
  }

  /** Whether the most recent backend call succeeded */
  public static get isBackendConnected(): boolean {
    return this._lastBackendOk;
  }

  // ── Prediction ──────────────────────────────────────────────────────────

  public static async predict(input: TelemetryInput): Promise<PredictionResponse> {
    if (this._useMock) return MockApiService.generatePrediction(input);

    const res = await apiFetch<PredictionResponse>('/predict', {
      method: 'POST',
      body: JSON.stringify(input),
    });

    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return MockApiService.generatePrediction(input);
  }

  // ── Safety Analysis ─────────────────────────────────────────────────────

  public static async analyzeSafety(
    input: TelemetryInput,
    prediction: PredictionResponse
  ): Promise<SafetyAnalysisResponse> {
    if (this._useMock) return MockApiService.generateSafetyAnalysis(input, prediction);

    const res = await apiFetch<SafetyAnalysisResponse>('/analysis', {
      method: 'POST',
      body: JSON.stringify({
        max_temp: prediction.max_temp,
        c_rate: input.c_rate,
        battery_type: input.battery_type,
      }),
    });

    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return MockApiService.generateSafetyAnalysis(input, prediction);
  }

  // ── Recommendation ──────────────────────────────────────────────────────

  public static async getRecommendation(
    safety: SafetyAnalysisResponse,
    input: TelemetryInput
  ): Promise<RecommendationResponse> {
    if (this._useMock) return MockApiService.generateRecommendation(safety, input);

    const res = await apiFetch<RecommendationResponse>('/recommendation', {
      method: 'POST',
      body: JSON.stringify({
        risk_level: safety.risk_level,
        current: input.current,
        c_rate: input.c_rate,
      }),
    });

    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return MockApiService.generateRecommendation(safety, input);
  }

  // ── Health (SOH) ────────────────────────────────────────────────────────

  public static async getHealth(
    batteryId: string,
    cycles: number,
    avgTemp: number
  ): Promise<HealthResponse> {
    if (this._useMock) return MockApiService.generateHealthData(batteryId, cycles, avgTemp);

    const res = await apiFetch<HealthResponse>('/health', {
      method: 'POST',
      body: JSON.stringify({
        battery_id: batteryId,
        cumulative_cycles: cycles,
        average_operating_temp: avgTemp,
      }),
    });

    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return MockApiService.generateHealthData(batteryId, cycles, avgTemp);
  }

  // ── System Status ───────────────────────────────────────────────────────

  public static async getSystemStatus(): Promise<SystemStatusResponse | null> {
    const res = await apiFetch<SystemStatusResponse>('/system/status');
    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return null;
  }

  // ── Basic Health Check ──────────────────────────────────────────────────

  public static async checkBackendHealth(): Promise<boolean> {
    try {
      const baseUrl = API_BASE_URL.replace('/api/v1', '');
      const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(3000) });
      this._lastBackendOk = res.ok;
      return res.ok;
    } catch {
      this._lastBackendOk = false;
      return false;
    }
  }

  // ── Alert Acknowledgement Endpoints ─────────────────────────────────────

  public static async acknowledgeAlert(
    alertId: string,
    batteryId: string = 'cell_18650_001',
    warningType: string = 'THERMAL_RISK',
    technicianNote: string = '',
    technicianName: string = 'Lead Technician'
  ): Promise<AlertAcknowledgement | null> {
    const res = await apiFetch<AlertAcknowledgement>('/alerts/acknowledge', {
      method: 'POST',
      body: JSON.stringify({
        alert_id: alertId,
        battery_id: batteryId,
        warning_type: warningType,
        technician_note: technicianNote,
        technician_name: technicianName,
      }),
    });

    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    this._lastBackendOk = false;
    return null;
  }

  public static async getAlertAcknowledgements(): Promise<Record<string, AlertAcknowledgement>> {
    const res = await apiFetch<Record<string, AlertAcknowledgement>>('/alerts/acknowledgements');
    if (res.ok && res.data) {
      this._lastBackendOk = true;
      return res.data;
    }
    return {};
  }

  public static async getAlertAcknowledgement(alertId: string): Promise<AlertAcknowledgement | null> {
    const res = await apiFetch<AlertAcknowledgement>(`/alerts/acknowledgements/${encodeURIComponent(alertId)}`);
    if (res.ok) {
      this._lastBackendOk = true;
      return res.data;
    }
    return null;
  }
}
