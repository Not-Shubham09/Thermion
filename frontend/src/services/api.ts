import {
  TelemetryInput,
  PredictionResponse,
  SafetyAnalysisResponse,
  RecommendationResponse,
  HealthResponse
} from '../types/telemetry';
import { MockApiService } from './mockApi';

const BACKEND_URL = '/api/v1';

export class ApiService {
  private static useMockMode = true;

  public static setMockMode(enable: boolean) {
    this.useMockMode = enable;
  }

  public static isMockMode(): boolean {
    return this.useMockMode;
  }

  /**
   * Fetch 3D Voxel Core Prediction
   */
  public static async predict(input: TelemetryInput): Promise<PredictionResponse> {
    if (this.useMockMode) {
      return MockApiService.generatePrediction(input);
    }

    try {
      const response = await fetch(`${BACKEND_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });
      if (!response.ok) throw new Error(`Backend error: ${response.statusText}`);
      return await response.json();
    } catch (err) {
      console.warn('Backend unavailable, falling back to Physics Mock API', err);
      return MockApiService.generatePrediction(input);
    }
  }

  /**
   * Fetch Safety Agent Analysis
   */
  public static async analyzeSafety(input: TelemetryInput, prediction: PredictionResponse): Promise<SafetyAnalysisResponse> {
    if (this.useMockMode) {
      return MockApiService.generateSafetyAnalysis(input, prediction);
    }

    try {
      const response = await fetch(`${BACKEND_URL}/analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          max_temp: prediction.max_temp,
          c_rate: input.c_rate,
          battery_type: input.battery_type
        })
      });
      if (!response.ok) throw new Error(`Backend error: ${response.statusText}`);
      return await response.json();
    } catch (err) {
      return MockApiService.generateSafetyAnalysis(input, prediction);
    }
  }

  /**
   * Fetch Control Recommendation
   */
  public static async getRecommendation(safety: SafetyAnalysisResponse, input: TelemetryInput): Promise<RecommendationResponse> {
    if (this.useMockMode) {
      return MockApiService.generateRecommendation(safety, input);
    }

    try {
      const response = await fetch(`${BACKEND_URL}/recommendation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          risk_level: safety.risk_level,
          current: input.current,
          c_rate: input.c_rate
        })
      });
      if (!response.ok) throw new Error(`Backend error: ${response.statusText}`);
      return await response.json();
    } catch (err) {
      return MockApiService.generateRecommendation(safety, input);
    }
  }

  /**
   * Fetch Health SOH Metrics
   */
  public static async getHealth(batteryId: string, cycles: number, avgTemp: number): Promise<HealthResponse> {
    if (this.useMockMode) {
      return MockApiService.generateHealthData(batteryId, cycles, avgTemp);
    }

    try {
      const response = await fetch(`${BACKEND_URL}/health`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          battery_id: batteryId,
          cumulative_cycles: cycles,
          average_operating_temp: avgTemp
        })
      });
      if (!response.ok) throw new Error(`Backend error: ${response.statusText}`);
      return await response.json();
    } catch (err) {
      return MockApiService.generateHealthData(batteryId, cycles, avgTemp);
    }
  }
}
