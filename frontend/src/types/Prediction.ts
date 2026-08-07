export interface HotspotDiagnosis {
  nodeId: string;
  predictedTemp: number;
  timeToCriticalMin: number;
}

export interface PredictionState {
  riskScore: number;
  confidencePct: number;
  hotspots: HotspotDiagnosis[];
  recommendedAction: string;
}
