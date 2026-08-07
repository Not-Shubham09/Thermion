import { PredictionResult } from '../types/missionControl';

export class PredictionService {
  public static getPrediction(selectedCellId?: string): PredictionResult {
    const isHotspotCell = selectedCellId === 'CELL_2_3' || selectedCellId === 'CELL_1_4';
    
    return {
      currentTemp: isHotspotCell ? 38.4 : 31.2,
      predictedCoreTemp: isHotspotCell ? 48.6 : 35.8,
      maxExpectedTemp: isHotspotCell ? 52.4 : 38.0,
      riskScore: isHotspotCell ? 68 : 12,
      confidenceScore: 99.4,
      recommendedAction: isHotspotCell
        ? 'Throttle charge C-rate ceiling to 1.5C and ramp convective cooling fan speed.'
        : 'Nominal baseline thermal parameters.',
      predictionHorizonMin: 10,
      hotspots: isHotspotCell ? ['Positive Terminal Core Node (0.2, 0.1, 0.8)'] : []
    };
  }
}
