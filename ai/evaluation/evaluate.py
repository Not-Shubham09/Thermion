"""
Thermion AI Core - Evaluation Suite

Evaluates trained Battery Temperature GRU and SOC GRU models on unseen test dataset split.
Calculates test metrics:
- Mean Squared Error (MSE)
- Root Mean Squared Error (RMSE)
- Mean Absolute Error (MAE)
- R² Score (Coefficient of Determination)
"""

import os
import sys
import logging
import numpy as np
import torch
from torch.utils.data import DataLoader

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.datasets.dataset_loader import create_sequence_dataset
from ai.models.temp_lstm import BatteryTemperatureGRU
from ai.models.soc_gru import BatterySOCGRU

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

def evaluate_thermion_models(
    model_path: str = "ai/pretrained_models/trained_model.pt",
    device: str = "cpu"
) -> dict:
    raw_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../datasets/raw"))
    data_pipeline = create_sequence_dataset(raw_dir=raw_dir)
    test_loader = DataLoader(data_pipeline['test_ds'], batch_size=64, shuffle=False)

    norm_params = data_pipeline['norm_params']
    y_min, y_max = norm_params['y_min'], norm_params['y_max']

    # Load model
    checkpoint = torch.load(model_path, map_location=device, weights_only=False)
    
    temp_model = BatteryTemperatureGRU(input_dim=9, hidden_dim=64).to(device)
    temp_model.load_state_dict(checkpoint['thermal_model_state_dict'])
    temp_model.eval()

    soc_model = BatterySOCGRU(input_dim=3, hidden_dim=32).to(device)
    soc_model.load_state_dict(checkpoint['soc_model_state_dict'])
    soc_model.eval()

    preds_temp, trues_temp = [], []
    preds_soc, trues_soc = [], []

    with torch.no_grad():
        for X_batch, y_batch in test_loader:
            X_batch = X_batch.to(device)
            
            p_temp = temp_model(X_batch)
            preds_temp.append(p_temp.cpu().numpy())
            trues_temp.append(y_batch[:, 0:1].numpy())

            X_soc_in = X_batch[:, :, [0, 1, 2]]
            p_soc = soc_model(X_soc_in)
            preds_soc.append(p_soc.cpu().numpy())
            trues_soc.append(y_batch[:, 1:2].numpy())

    # De-normalize outputs
    y_temp_pred_deg = np.vstack(preds_temp) * (y_max[0] - y_min[0]) + y_min[0]
    y_temp_true_deg = np.vstack(trues_temp) * (y_max[0] - y_min[0]) + y_min[0]

    y_soc_pred = np.vstack(preds_soc) * (y_max[1] - y_min[1]) + y_min[1]
    y_soc_true = np.vstack(trues_soc) * (y_max[1] - y_min[1]) + y_min[1]

    # Calculate Test Metrics
    mse_temp = float(np.mean((y_temp_true_deg - y_temp_pred_deg) ** 2))
    rmse_temp = float(np.sqrt(mse_temp))
    mae_temp = float(np.mean(np.abs(y_temp_true_deg - y_temp_pred_deg)))
    
    ss_res_t = np.sum((y_temp_true_deg - y_temp_pred_deg) ** 2)
    ss_tot_t = np.sum((y_temp_true_deg - np.mean(y_temp_true_deg)) ** 2) + 1e-8
    r2_temp = float(1.0 - (ss_res_t / ss_tot_t))

    mse_soc = float(np.mean((y_soc_true - y_soc_pred) ** 2))
    rmse_soc = float(np.sqrt(mse_soc))
    mae_soc = float(np.mean(np.abs(y_soc_true - y_soc_pred)))

    metrics = {
        'test_temp_mse': mse_temp,
        'test_temp_rmse': rmse_temp,
        'test_temp_mae': mae_temp,
        'test_temp_r2': r2_temp,
        'test_soc_rmse': rmse_soc,
        'test_soc_mae': mae_soc
    }

    logger.info("=== EVALUATION TEST METRICS ===")
    logger.info(f"Temperature Prediction - RMSE: {rmse_temp:.4f} °C | MAE: {mae_temp:.4f} °C | R²: {r2_temp:.4f}")
    logger.info(f"SOC Estimation        - RMSE: {rmse_soc:.4f} | MAE: {mae_soc:.4f}")

    return metrics

if __name__ == "__main__":
    evaluate_thermion_models()
