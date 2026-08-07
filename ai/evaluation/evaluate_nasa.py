"""
Evaluation Script for NASA Trained Battery Temperature Model

Evaluates ai/pretrained_models/trained_model_nasa.pt on 313,349 unseen test sequence samples.
Computes: Test RMSE, MAE, R2, CPU Inference Latency, Model File Size.
"""

import os
import sys
import time
import numpy as np
import pandas as pd
import torch
from torch.utils.data import DataLoader

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.models.temp_lstm import BatteryTemperatureGRU
from ai.models.soc_gru import BatterySOCGRU
from ai.datasets.dataset_loader import RealBatterySequenceDataset

def calculate_r2(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    ss_res = np.sum((y_true - y_pred) ** 2)
    ss_tot = np.sum((y_true - np.mean(y_true)) ** 2) + 1e-8
    return float(1.0 - (ss_res / ss_tot))

def evaluate_nasa_model():
    model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../pretrained_models/trained_model_nasa.pt"))
    parquet_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../datasets/processed/nasa_harmonized.parquet"))

    print("=== EVALUATING NASA TRAINED MODEL ON UNSEEN TEST SPLIT ===")
    print(f"Loading Model Checkpoint: {model_path}")
    print(f"Loading Parquet Dataset: {parquet_path}")

    checkpoint = torch.load(model_path, map_location='cpu', weights_only=False)
    norm_params = checkpoint['norm_params']
    x_min, x_max = norm_params['x_min'], norm_params['x_max']
    y_min, y_max = norm_params['y_min'], norm_params['y_max']

    range_x = x_max - x_min
    range_x[range_x == 0] = 1.0
    range_y = y_max - y_min
    range_y[range_y == 0] = 1.0

    df = pd.read_parquet(parquet_path)
    feature_cols = ['Current', 'Voltage', 'T_amb', 'SOC', 'C_rate', 'OCV', 'Rint', 'Q_joule', 'V_diff']
    target_cols = ['T_surf', 'SOC']

    X_raw = df[feature_cols].values.astype(np.float32)
    y_raw = df[target_cols].values.astype(np.float32)

    X_scaled = (X_raw - x_min) / range_x
    y_scaled = (y_raw - y_min) / range_y

    seq_len = 10
    num_samples = len(df) - seq_len
    X_seq = np.zeros((num_samples, seq_len, len(feature_cols)), dtype=np.float32)
    y_seq = np.zeros((num_samples, len(target_cols)), dtype=np.float32)

    for i in range(num_samples):
        X_seq[i] = X_scaled[i : i + seq_len]
        y_seq[i] = y_scaled[i + seq_len]

    # Test split is the final 15% (unseen time-series segment)
    n_train = int(num_samples * 0.7)
    n_val = int(num_samples * 0.15)
    X_test, y_test = X_seq[n_train + n_val:], y_seq[n_train + n_val:]

    test_ds = RealBatterySequenceDataset(X_test, y_test)
    test_loader = DataLoader(test_ds, batch_size=256, shuffle=False)

    temp_model = BatteryTemperatureGRU(input_dim=9, hidden_dim=64)
    temp_model.load_state_dict(checkpoint['thermal_model_state_dict'])
    temp_model.eval()

    preds_temp, trues_temp = [], []
    with torch.no_grad():
        for X_b, y_b in test_loader:
            p_temp = temp_model(X_b)
            preds_temp.append(p_temp.numpy())
            trues_temp.append(y_b[:, 0:1].numpy())

    y_pred_deg = np.vstack(preds_temp) * (y_max[0] - y_min[0]) + y_min[0]
    y_true_deg = np.vstack(trues_temp) * (y_max[0] - y_min[0]) + y_min[0]

    test_mse = float(np.mean((y_true_deg - y_pred_deg) ** 2))
    test_rmse = float(np.sqrt(test_mse))
    test_mae = float(np.mean(np.abs(y_true_deg - y_pred_deg)))
    test_r2 = calculate_r2(y_true_deg, y_pred_deg)

    # Measure CPU latency (100 passes)
    sample_in = torch.randn(1, 10, 9, dtype=torch.float32)
    latencies = []
    for _ in range(100):
        t0 = time.time()
        with torch.no_grad():
            _ = temp_model(sample_in)
        latencies.append((time.time() - t0) * 1000.0)

    avg_latency_ms = float(np.mean(latencies))
    file_size_bytes = os.path.getsize(model_path)

    print("\n=== NASA TEST EVALUATION METRICS ===")
    print(f"Test RMSE:             {test_rmse:.4f} °C")
    print(f"Test MAE:              {test_mae:.4f} °C")
    print(f"Test R² Score:         {test_r2:.4f}")
    print(f"CPU Inference Latency: {avg_latency_ms:.2f} ms")
    print(f"Model File Size:       {file_size_bytes:,} bytes")

    return {
        'test_rmse': test_rmse,
        'test_mae': test_mae,
        'test_r2': test_r2,
        'latency_ms': avg_latency_ms,
        'file_size_bytes': file_size_bytes
    }

if __name__ == "__main__":
    evaluate_nasa_model()
