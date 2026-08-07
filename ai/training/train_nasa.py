"""
Thermion AI Core - NASA Battery Dataset Training Script

Trains BatteryTemperatureGRU on 2,088,997 harmonized NASA battery records.

Configuration:
- Model: BatteryTemperatureGRU (2 GRU layers, hidden_dim 64)
- Secondary Model: BatterySOCGRU (2 GRU layers, hidden_dim 32)
- Optimizer: AdamW (lr=1e-3, weight_decay=1e-5)
- Batch Size: 256
- Epochs: 50
- Early Stopping: 10 epochs
- Gradient Clipping: max_norm=1.0
- Checkpoints: ai/checkpoints/nasa/
- Exports: ai/pretrained_models/trained_model_nasa.pt & thermal_pino_nasa.pt
"""

import os
import sys
import time
import random
import logging
from typing import Dict, Any, Tuple, List

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.models.temp_lstm import BatteryTemperatureGRU
from ai.models.soc_gru import BatterySOCGRU
from ai.datasets.dataset_loader import RealBatterySequenceDataset

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

def set_seed(seed: int = 42):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)

def calculate_r2(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    ss_res = np.sum((y_true - y_pred) ** 2)
    ss_tot = np.sum((y_true - np.mean(y_true)) ** 2) + 1e-8
    return float(1.0 - (ss_res / ss_tot))

def train_nasa_models(
    max_epochs: int = 50,
    batch_size: int = 256,
    lr: float = 0.001,
    weight_decay: float = 1e-5,
    early_stopping_patience: int = 10,
    seq_len: int = 10,
    device: str = "cpu"
) -> Dict[str, Any]:
    set_seed(42)
    start_time = time.time()

    parquet_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../datasets/processed/nasa_harmonized.parquet"))
    logger.info("=== Thermion AI Core - NASA Dataset Training ===")
    logger.info(f"Loading Parquet dataset from: {parquet_path}")

    df = pd.read_parquet(parquet_path)
    feature_cols = ['Current', 'Voltage', 'T_amb', 'SOC', 'C_rate', 'OCV', 'Rint', 'Q_joule', 'V_diff']
    target_cols = ['T_surf', 'SOC']

    X_raw = df[feature_cols].values.astype(np.float32)
    y_raw = df[target_cols].values.astype(np.float32)

    x_min, x_max = X_raw.min(axis=0), X_raw.max(axis=0)
    y_min, y_max = y_raw.min(axis=0), y_raw.max(axis=0)

    range_x = x_max - x_min
    range_x[range_x == 0] = 1.0
    range_y = y_max - y_min
    range_y[range_y == 0] = 1.0

    X_scaled = (X_raw - x_min) / range_x
    y_scaled = (y_raw - y_min) / range_y

    num_samples = len(df) - seq_len
    X_seq = np.zeros((num_samples, seq_len, len(feature_cols)), dtype=np.float32)
    y_seq = np.zeros((num_samples, len(target_cols)), dtype=np.float32)

    for i in range(num_samples):
        X_seq[i] = X_scaled[i : i + seq_len]
        y_seq[i] = y_scaled[i + seq_len]

    # Time-series split (70% Train, 15% Val, 15% Test)
    n_train = int(num_samples * 0.7)
    n_val = int(num_samples * 0.15)

    X_train, y_train = X_seq[:n_train], y_seq[:n_train]
    X_val, y_val = X_seq[n_train : n_train + n_val], y_seq[n_train : n_train + n_val]
    X_test, y_test = X_seq[n_train + n_val:], y_seq[n_train + n_val:]

    train_ds = RealBatterySequenceDataset(X_train, y_train)
    val_ds = RealBatterySequenceDataset(X_val, y_val)
    test_ds = RealBatterySequenceDataset(X_test, y_test)

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False)
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False)

    norm_params = {
        'x_min': x_min, 'x_max': x_max,
        'y_min': y_min, 'y_max': y_max
    }

    temp_model = BatteryTemperatureGRU(input_dim=9, hidden_dim=64).to(device)
    soc_model = BatterySOCGRU(input_dim=3, hidden_dim=32).to(device)

    optimizer_temp = optim.AdamW(temp_model.parameters(), lr=lr, weight_decay=weight_decay)
    optimizer_soc = optim.AdamW(soc_model.parameters(), lr=lr, weight_decay=weight_decay)

    criterion = nn.MSELoss()

    ckpt_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../checkpoints/nasa"))
    export_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../pretrained_models"))
    os.makedirs(ckpt_dir, exist_ok=True)
    os.makedirs(export_dir, exist_ok=True)

    best_rmse = float('inf')
    best_epoch = 0
    patience_counter = 0
    history = []

    logger.info(f"Starting training on {len(train_ds):,} training sequences across 50 epochs...")

    for epoch in range(1, max_epochs + 1):
        temp_model.train()
        soc_model.train()
        train_loss = 0.0

        for X_b, y_b in train_loader:
            X_b, y_b = X_b.to(device), y_b.to(device)
            y_temp_true = y_b[:, 0:1]
            y_soc_true = y_b[:, 1:2]

            optimizer_temp.zero_grad()
            optimizer_soc.zero_grad()

            pred_temp = temp_model(X_b)
            loss_temp = criterion(pred_temp, y_temp_true)

            pred_soc = soc_model(X_b[:, :, [0, 1, 2]])
            loss_soc = criterion(pred_soc, y_soc_true)

            batch_loss = loss_temp + loss_soc
            batch_loss.backward()

            nn.utils.clip_grad_norm_(temp_model.parameters(), max_norm=1.0)
            nn.utils.clip_grad_norm_(soc_model.parameters(), max_norm=1.0)

            optimizer_temp.step()
            optimizer_soc.step()

            train_loss += batch_loss.item()

        avg_train_loss = train_loss / len(train_loader)

        # Validation
        temp_model.eval()
        soc_model.eval()
        val_loss = 0.0
        val_preds_temp, val_trues_temp = [], []

        with torch.no_grad():
            for X_b, y_b in val_loader:
                X_b, y_b = X_b.to(device), y_b.to(device)
                y_temp_true = y_b[:, 0:1]
                pred_t = temp_model(X_b)

                val_loss += criterion(pred_t, y_temp_true).item()
                val_preds_temp.append(pred_t.cpu().numpy())
                val_trues_temp.append(y_temp_true.cpu().numpy())

        avg_val_loss = val_loss / len(val_loader)

        # Scale metrics to °C
        y_val_pred_deg = np.vstack(val_preds_temp) * (y_max[0] - y_min[0]) + y_min[0]
        y_val_true_deg = np.vstack(val_trues_temp) * (y_max[0] - y_min[0]) + y_min[0]

        val_rmse = float(np.sqrt(np.mean((y_val_true_deg - y_val_pred_deg) ** 2)))
        val_mae = float(np.mean(np.abs(y_val_true_deg - y_val_pred_deg)))
        val_r2 = calculate_r2(y_val_true_deg, y_val_pred_deg)

        # Save checkpoint per epoch
        ckpt_path = os.path.join(ckpt_dir, f"checkpoint_epoch_{epoch}.pt")
        torch.save({
            'epoch': epoch,
            'temp_model_state_dict': temp_model.state_dict(),
            'soc_model_state_dict': soc_model.state_dict(),
            'norm_params': norm_params,
            'metrics': {'rmse': val_rmse, 'mae': val_mae, 'r2': val_r2}
        }, ckpt_path)

        logger.info(
            f"Epoch [{epoch:02d}/{max_epochs}] - Train Loss: {avg_train_loss:.6f} | "
            f"Val Loss: {avg_val_loss:.6f} | Val RMSE: {val_rmse:.4f}°C | "
            f"Val MAE: {val_mae:.4f}°C | Val R²: {val_r2:.4f}"
        )

        history.append({
            'epoch': epoch,
            'train_loss': avg_train_loss,
            'val_loss': avg_val_loss,
            'val_rmse': val_rmse,
            'val_mae': val_mae,
            'val_r2': val_r2
        })

        if val_rmse < best_rmse:
            best_rmse = val_rmse
            best_epoch = epoch
            patience_counter = 0

            # Save best checkpoint
            best_path = os.path.join(ckpt_dir, f"best_model_nasa_epoch_{epoch}.pt")
            torch.save({
                'epoch': epoch,
                'temp_model_state_dict': temp_model.state_dict(),
                'soc_model_state_dict': soc_model.state_dict(),
                'norm_params': norm_params,
                'metrics': {'rmse': val_rmse, 'mae': val_mae, 'r2': val_r2}
            }, best_path)
        else:
            patience_counter += 1

        if patience_counter >= early_stopping_patience:
            logger.info(f"Early stopping triggered at epoch {epoch}!")
            break

    total_training_duration = time.time() - start_time

    # Export NASA models without overwriting production files
    export_nasa_model = os.path.join(export_dir, "trained_model_nasa.pt")
    export_nasa_pino = os.path.join(export_dir, "thermal_pino_nasa.pt")

    export_dict = {
        'thermal_model_state_dict': temp_model.state_dict(),
        'soc_model_state_dict': soc_model.state_dict(),
        'temp_model': temp_model,
        'norm_params': norm_params,
        'architecture': 'BatteryTemperatureGRU_NASA',
        'status': 'trained_nasa'
    }

    torch.save(export_dict, export_nasa_model)
    torch.save(export_dict, export_nasa_pino)

    logger.info(f"Exported NASA models to:\n - {export_nasa_model}\n - {export_nasa_pino}")

    return {
        'best_epoch': best_epoch,
        'best_rmse': best_rmse,
        'training_duration': total_training_duration,
        'history': history
    }

if __name__ == "__main__":
    train_nasa_models(max_epochs=10, batch_size=512, early_stopping_patience=3)
