import { useState, useEffect } from 'react';
import { PredictionResult } from '../types/missionControl';
import { PredictionService } from '../services/prediction.service';

export function usePrediction(selectedCellId?: string) {
  const [prediction, setPrediction] = useState<PredictionResult>(() =>
    PredictionService.getPrediction(selectedCellId)
  );

  useEffect(() => {
    setPrediction(PredictionService.getPrediction(selectedCellId));
  }, [selectedCellId]);

  return { prediction };
}
