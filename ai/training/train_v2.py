"""
Thermion AI Core v2 - Extended Production Training Run

Configurations:
- Model: BatteryTemperatureGRU_v2 (3 GRU layers, hidden_dim 128, dropout 0.2)
- Secondary Model: BatterySOCGRU (2 GRU layers, hidden_dim 32)
- Optimizer: AdamW (lr=1e-3, weight_decay=1e-5)
- Scheduler: ReduceLROnPlateau (mode='min', factor=0.5, patience=10, min_lr=1e-6)
- Gradient Clipping: max_norm=1.0
- Batch Size: 128
- Max Epochs: 1000
- Early Stopping Patience: 50
- Seed: 42
- Exports: ai/pretrained_models/trained_model_v2.pt & thermal_pino_v2.pt
"""

import os
import sys
import time
import random
import logging
from typing import Dict, Any, Tuple
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.datasets.dataset_loader import load_raw_telemetry, PhysicsFeatureLookup, RealBatterySequenceDataset
from ai.models.temp_lstm_v2 import BatteryTemperatureGRU_v2
from ai.models.soc_gru import BatterySOCGRU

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

def create_blockwise_sequence_dataset(
    raw_dir: str,
    seq_len: int = 10,
    train_ratio: float = 0.7,
    val_ratio: float = 0.15
) -> Dict[str, Any]:
    """
    Creates sequences using contiguous cycle block splitting to prevent time-series data leakage across cycles.
    """
    df = load_raw_telemetry(raw_dir)
    lookup = PhysicsFeatureLookup(raw_dir)

    ocv = lookup.get_ocv(df['SOC'].values, df['T_surf'].values)
    rint = lookup.get_rint(df['SOC'].values, df['T_surf'].values)
    r1 = lookup.get_thevenin_r1(df['SOC'].values)
    
    q_joule = (df['Current'].values ** 2) * rint
    v_diff = np.abs(df['Voltage'].values - ocv)

    df['OCV'] = ocv
    df['Rint'] = rint
    df['R1'] = r1
    df['Q_joule'] = q_joule
    df['V_diff'] = v_diff

    feature_cols = ['Current', 'Voltage', 'T_amb', 'SOC', 'C_rate', 'OCV', 'Rint', 'Q_joule', 'V_diff']
    target_cols = ['T_surf', 'SOC']

    X_raw = df[feature_cols].values.astype(np.float32)
    y_raw = df[target_cols].values.astype(np.float32)

    # Min-Max Normalization
    x_min, x_max = X_raw.min(axis=0), X_raw.max(axis=0) + 1e-8
    y_min, y_max = y_raw.min(axis=0), y_raw.max(axis=0) + 1e-8

    X_scaled = (X_raw - x_min) / (x_max - x_min)
    y_scaled = (y_raw - y_min) / (y_max - y_min)

    num_samples = len(df) - seq_len
    X_seq = np.zeros((num_samples, seq_len, len(feature_cols)), dtype=np.float32)
    y_seq = np.zeros((num_samples, len(target_cols)), dtype=np.float32)

    for i in range(num_samples):
        X_seq[i] = X_scaled[i : i + seq_len]
        y_seq[i] = y_scaled[i + seq_len]

    # Block-wise time-series split (70% Train, 15% Val, 15% Test)
    n_train = int(num_samples * train_ratio)
    n_val = int(num_samples * val_ratio)

    X_train, y_train = X_seq[:n_train], y_seq[:n_train]
    X_val, y_val = X_seq[n_train : n_train + n_val], y_seq[n_train : n_train + n_val]
    X_test, y_test = X_seq[n_train + n_val:], y_seq[n_train + n_val:]

    return {
        'train_ds': RealBatterySequenceDataset(X_train, y_train),
        'val_ds': RealBatterySequenceDataset(X_val, y_val),
        'test_ds': RealBatterySequenceDataset(X_test, y_test),
        'feature_cols': feature_cols,
        'target_cols': target_cols,
        'norm_params': {
            'x_min': x_min, 'x_max': x_max,
            'y_min': y_min, 'y_max': y_max
        }
    }

def train_v2_models(
    max_epochs: int = 1000,
    batch_size: int = 128,
    lr: float = 0.001,
    weight_decay: float = 1e-5,
    early_stopping_patience: int = 50,
    seq_len: int = 10,
    device: str = "cpu"
) -> Dict[str, Any]:
    set_seed(42)
    start_time = time.time()

    raw_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../datasets/raw"))
    logger.info(f"=== Thermion AI Core v2 Extended Training Run ===")
    logger.info(f"Loading raw datasets from: {raw_dir}")

    data_pipeline = create_blockwise_sequence_dataset(raw_dir=raw_dir, seq_len=seq_len)
    
    train_loader = DataLoader(data_pipeline['train_ds'], batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(data_pipeline['val_ds'], batch_size=batch_size, shuffle=False)
    test_loader = DataLoader(data_pipeline['test_ds'], batch_size=batch_size, shuffle=False)

    norm_params = data_pipeline['norm_params']
    y_min, y_max = norm_params['y_min'], norm_params['y_max']

    # Instantiate Models
    temp_model = BatteryTemperatureGRU_v2(input_dim=9, hidden_dim=128, num_layers=3, dropout=0.2).to(device)
    soc_model = BatterySOCGRU(input_dim=3, hidden_dim=32).to(device)

    param_count = temp_model.get_parameter_count() + sum(p.numel() for p in soc_model.parameters() if p.requires_grad)
    logger.info(f"Model Architecture: BatteryTemperatureGRU_v2 (3 GRU layers, hidden=128, dropout=0.2)")
    logger.info(f"Total Trainable Parameters: {param_count:,}")

    # AdamW Optimizer
    optimizer_temp = optim.AdamW(temp_model.parameters(), lr=lr, weight_decay=weight_decay)
    optimizer_soc = optim.AdamW(soc_model.parameters(), lr=lr, weight_decay=weight_decay)

    # Learning Rate Scheduler: ReduceLROnPlateau
    scheduler_temp = optim.lr_scheduler.ReduceLROnPlateau(
        optimizer_temp, mode='min', factor=0.5, patience=10, min_lr=1e-6
    )

    criterion = nn.MSELoss()

    # Directories
    long_run_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../checkpoints/long_run"))
    pretrained_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../pretrained_models"))
    os.makedirs(long_run_dir, exist_ok=True)
    os.makedirs(pretrained_dir, exist_ok=True)

    best_rmse_so_far = float('inf')
    best_epoch = 0
    patience_counter = 0
    history = []

    logger.info(f"Starting extended training run for up to {max_epochs} epochs...")

    for epoch in range(1, max_epochs + 1):
        temp_model.train()
        soc_model.train()
        train_loss = 0.0

        for X_batch, y_batch in train_loader:
            X_batch, y_batch = X_batch.to(device), y_batch.to(device)
            y_temp_true = y_batch[:, 0:1]
            y_soc_true = y_batch[:, 1:2]

            optimizer_temp.zero_grad()
            optimizer_soc.zero_grad()

            pred_temp = temp_model(X_batch)
            loss_temp = criterion(pred_temp, y_temp_true)

            X_soc_in = X_batch[:, :, [0, 1, 2]]
            pred_soc = soc_model(X_soc_in)
            loss_soc = criterion(pred_soc, y_soc_true)

            # Physics loss
            q_joule = X_batch[:, -1, 7:8]
            t_amb = X_batch[:, -1, 2:3]
            dt_approx = pred_temp - t_amb
            loss_physics = torch.mean((0.1 * dt_approx - q_joule) ** 2)

            batch_loss = loss_temp + loss_soc + 0.05 * loss_physics
            batch_loss.backward()

            # Gradient Clipping
            nn.utils.clip_grad_norm_(temp_model.parameters(), max_norm=1.0)
            nn.utils.clip_grad_norm_(soc_model.parameters(), max_norm=1.0)

            optimizer_temp.step()
            optimizer_soc.step()

            train_loss += batch_loss.item()

        avg_train_loss = train_loss / len(train_loader)

        # Validation Evaluation
        temp_model.eval()
        soc_model.eval()
        val_loss = 0.0
        val_preds_temp, val_trues_temp = [], []

        with torch.no_grad():
            for X_batch, y_batch in val_loader:
                X_batch, y_batch = X_batch.to(device), y_batch.to(device)
                y_temp_true = y_batch[:, 0:1]

                pred_temp = temp_model(X_batch)
                loss_v = criterion(pred_temp, y_temp_true)
                val_loss += loss_v.item()

                val_preds_temp.append(pred_temp.cpu().numpy())
                val_trues_temp.append(y_temp_true.cpu().numpy())

        avg_val_loss = val_loss / len(val_loader)
        current_lr = optimizer_temp.param_groups[0]['lr']

        # Update Scheduler
        scheduler_temp.step(avg_val_loss)

        # Rescale Temperature metrics to physical °C
        y_val_true_scaled = np.vstack(val_trues_temp)
        y_val_pred_scaled = np.vstack(val_preds_temp)
        
        y_val_true_deg = y_val_true_scaled * (y_max[0] - y_min[0]) + y_min[0]
        y_val_pred_deg = y_val_pred_scaled * (y_max[0] - y_min[0]) + y_min[0]

        mse = float(np.mean((y_val_true_deg - y_val_pred_deg) ** 2))
        rmse = float(np.sqrt(mse))
        mae = float(np.mean(np.abs(y_val_true_deg - y_val_pred_deg)))
        r2 = calculate_r2(y_val_true_deg, y_val_pred_deg)

        if rmse < best_rmse_so_far:
            best_rmse_so_far = rmse
            best_epoch = epoch
            patience_counter = 0

            # Save best epoch checkpoint to long_run directory
            ckpt_path = os.path.join(long_run_dir, f"best_model_v2_epoch_{epoch}.pt")
            torch.save({
                'epoch': epoch,
                'temp_model_state_dict': temp_model.state_dict(),
                'soc_model_state_dict': soc_model.state_dict(),
                'norm_params': norm_params,
                'metrics': {'rmse': rmse, 'mae': mae, 'r2': r2}
            }, ckpt_path)
        else:
            patience_counter += 1

        # Checkpoint every epoch
        epoch_ckpt_path = os.path.join(long_run_dir, f"checkpoint_epoch_{epoch}.pt")
        torch.save({
            'epoch': epoch,
            'temp_model_state_dict': temp_model.state_dict(),
            'soc_model_state_dict': soc_model.state_dict(),
            'optimizer_temp_state_dict': optimizer_temp.state_dict(),
            'optimizer_soc_state_dict': optimizer_soc.state_dict(),
            'loss': avg_val_loss
        }, epoch_ckpt_path)

        logger.info(
            f"Epoch [{epoch:04d}/{max_epochs}] - Train Loss: {avg_train_loss:.6f} | "
            f"Val Loss: {avg_val_loss:.6f} | RMSE: {rmse:.4f}°C | MAE: {mae:.4f}°C | "
            f"R²: {r2:.4f} | LR: {current_lr:.6e} | Best RMSE So Far: {best_rmse_so_far:.4f}°C"
        )

        history.append({
            'epoch': epoch,
            'train_loss': avg_train_loss,
            'val_loss': avg_val_loss,
            'rmse': rmse,
            'mae': mae,
            'r2': r2,
            'lr': current_lr
        })

        if patience_counter >= early_stopping_patience:
            logger.info(f"Early stopping triggered at epoch {epoch} (patience={early_stopping_patience})!")
            break

    total_training_duration = time.time() - start_time

    # Export v2 models without overwriting v1
    export_v2_pino = os.path.join(pretrained_dir, "thermal_pino_v2.pt")
    export_v2_model = os.path.join(pretrained_dir, "trained_model_v2.pt")

    export_dict_v2 = {
        'thermal_model_state_dict': temp_model.state_dict(),
        'soc_model_state_dict': soc_model.state_dict(),
        'temp_model': temp_model,
        'norm_params': norm_params,
        'architecture': 'BatteryTemperatureGRU_v2',
        'param_count': param_count,
        'status': 'trained_v2'
    }

    torch.save(export_dict_v2, export_v2_pino)
    torch.save(export_dict_v2, export_v2_model)

    logger.info(f"Exported v2 models to:\n - {export_v2_pino}\n - {export_v2_model}")

    # Unseen Test Split Evaluation
    temp_model.eval()
    soc_model.eval()
    test_preds_temp, test_trues_temp = [], []

    with torch.no_grad():
        for X_batch, y_batch in test_loader:
            X_batch = X_batch.to(device)
            p_temp = temp_model(X_batch)
            test_preds_temp.append(p_temp.cpu().numpy())
            test_trues_temp.append(y_batch[:, 0:1].numpy())

    y_test_pred_deg = np.vstack(test_preds_temp) * (y_max[0] - y_min[0]) + y_min[0]
    y_test_true_deg = np.vstack(test_trues_temp) * (y_max[0] - y_min[0]) + y_min[0]

    test_mse = float(np.mean((y_test_true_deg - y_test_pred_deg) ** 2))
    test_rmse = float(np.sqrt(test_mse))
    test_mae = float(np.mean(np.abs(y_test_true_deg - y_test_pred_deg)))
    test_r2 = calculate_r2(y_test_true_deg, y_test_pred_deg)

    # Benchmark CPU Inference Latency
    sample_in = torch.randn(1, 10, 9, dtype=torch.float32).to(device)
    latencies = []
    for _ in range(100):
        t0 = time.time()
        with torch.no_grad():
            _ = temp_model(sample_in)
        latencies.append((time.time() - t0) * 1000.0)

    avg_latency_ms = float(np.mean(latencies))
    file_size_bytes = os.path.getsize(export_v2_model)

    logger.info("\n=== FINAL TEST EVALUATION METRICS (v2) ===")
    logger.info(f"Best Epoch: {best_epoch}")
    logger.info(f"Training Duration: {total_training_duration:.2f} seconds")
    logger.info(f"Final Test RMSE: {test_rmse:.4f} °C")
    logger.info(f"Final Test MAE: {test_mae:.4f} °C")
    logger.info(f"Final Test R²: {test_r2:.4f}")
    logger.info(f"Trainable Parameters: {param_count:,}")
    logger.info(f"Model File Size: {file_size_bytes:,} bytes")
    logger.info(f"CPU Inference Latency: {avg_latency_ms:.2f} ms")

    return {
        'best_epoch': best_epoch,
        'training_duration': total_training_duration,
        'test_rmse': test_rmse,
        'test_mae': test_mae,
        'test_r2': test_r2,
        'param_count': param_count,
        'file_size_bytes': file_size_bytes,
        'cpu_latency_ms': avg_latency_ms,
        'history': history
    }

if __name__ == "__main__":
    train_v2_models(max_epochs=1000, early_stopping_patience=50)
