"""
Thermion AI Core - Production Training Pipeline

Trains:
1. Primary Model: BatteryTemperatureGRU (Predicts Cell Surface Temperature)
2. Secondary Model: BatterySOCGRU (Estimates State of Charge)

Integrates:
- Real battery datasets (BC_5.xlsx, BC_15.xlsx, BC_22.xlsx, BC_25.xlsx, BC_35.xlsx, A123-20Ah...xlsx, etc.)
- OCV, R_int, and Thevenin ECM physics feature lookup tables
- Physics-informed thermal energy balance loss regularization
- Early stopping & epoch checkpoint management
- Evaluation metrics: MSE, RMSE, MAE, R²
- Production PyTorch model weight export to ai/pretrained_models/
"""

import os
import sys
import logging
from typing import Dict, Any, Tuple
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.datasets.dataset_loader import create_sequence_dataset
from ai.models.temp_lstm import BatteryTemperatureGRU
from ai.models.soc_gru import BatterySOCGRU

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

def calculate_r2(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    """Calculates Coefficient of Determination (R² Score)."""
    ss_res = np.sum((y_true - y_pred) ** 2)
    ss_tot = np.sum((y_true - np.mean(y_true)) ** 2) + 1e-8
    return float(1.0 - (ss_res / ss_tot))

def train_thermion_models(
    epochs: int = 20,
    batch_size: int = 64,
    lr: float = 1e-3,
    seq_len: int = 10,
    patience: int = 5,
    device: str = "cpu"
) -> Dict[str, Any]:
    raw_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../datasets/raw"))
    logger.info(f"Loading real battery datasets from: {raw_dir}")

    data_pipeline = create_sequence_dataset(raw_dir=raw_dir, seq_len=seq_len)
    
    train_loader = DataLoader(data_pipeline['train_ds'], batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(data_pipeline['val_ds'], batch_size=batch_size, shuffle=False)
    test_loader = DataLoader(data_pipeline['test_ds'], batch_size=batch_size, shuffle=False)

    norm_params = data_pipeline['norm_params']
    y_min, y_max = norm_params['y_min'], norm_params['y_max']

    # Instantiate Models
    temp_model = BatteryTemperatureGRU(input_dim=9, hidden_dim=64).to(device)
    soc_model = BatterySOCGRU(input_dim=3, hidden_dim=32).to(device)

    criterion = nn.MSELoss()
    optimizer_temp = optim.Adam(temp_model.parameters(), lr=lr)
    optimizer_soc = optim.Adam(soc_model.parameters(), lr=lr)

    # Directories
    checkpoint_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../checkpoints"))
    pretrained_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../pretrained_models"))
    os.makedirs(checkpoint_dir, exist_ok=True)
    os.makedirs(pretrained_dir, exist_ok=True)

    best_val_loss = float('inf')
    patience_counter = 0
    history = []

    logger.info(f"Beginning training across {epochs} epochs...")

    for epoch in range(1, epochs + 1):
        temp_model.train()
        soc_model.train()
        train_loss = 0.0

        for X_batch, y_batch in train_loader:
            X_batch, y_batch = X_batch.to(device), y_batch.to(device)
            
            # Targets: y_batch[:, 0] = T_surf, y_batch[:, 1] = SOC
            y_temp_true = y_batch[:, 0:1]
            y_soc_true = y_batch[:, 1:2]

            optimizer_temp.zero_grad()
            optimizer_soc.zero_grad()

            pred_temp = temp_model(X_batch)
            loss_temp = criterion(pred_temp, y_temp_true)

            # Secondary model inputs: [Current, Voltage, Temperature] (features 0, 1, 2 scaled)
            X_soc_in = X_batch[:, :, [0, 1, 2]]
            pred_soc = soc_model(X_soc_in)
            loss_soc = criterion(pred_soc, y_soc_true)

            # Physics Regularization for Thermal Balance
            q_joule = X_batch[:, -1, 7:8]
            t_amb = X_batch[:, -1, 2:3]
            dt_approx = pred_temp - t_amb
            loss_physics = torch.mean((0.1 * dt_approx - q_joule) ** 2)

            total_batch_loss = loss_temp + loss_soc + 0.05 * loss_physics
            total_batch_loss.backward()

            optimizer_temp.step()
            optimizer_soc.step()

            train_loss += total_batch_loss.item()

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

        # Rescale Temperature metrics to physical °C
        y_val_true_scaled = np.vstack(val_trues_temp)
        y_val_pred_scaled = np.vstack(val_preds_temp)
        
        y_val_true_deg = y_val_true_scaled * (y_max[0] - y_min[0]) + y_min[0]
        y_val_pred_deg = y_val_pred_scaled * (y_max[0] - y_min[0]) + y_min[0]

        mse = float(np.mean((y_val_true_deg - y_val_pred_deg) ** 2))
        rmse = float(np.sqrt(mse))
        mae = float(np.mean(np.abs(y_val_true_deg - y_val_pred_deg)))
        r2 = calculate_r2(y_val_true_deg, y_val_pred_deg)

        history.append({
            'epoch': epoch,
            'train_loss': avg_train_loss,
            'val_loss': avg_val_loss,
            'mse': mse,
            'rmse': rmse,
            'mae': mae,
            'r2': r2
        })

        logger.info(
            f"Epoch [{epoch:02d}/{epochs:02d}] - Train Loss: {avg_train_loss:.6f} | "
            f"Val RMSE: {rmse:.4f}°C | MAE: {mae:.4f}°C | R²: {r2:.4f}"
        )

        # Checkpoint Saving & Early Stopping
        if avg_val_loss < best_val_loss:
            best_val_loss = avg_val_loss
            patience_counter = 0
            
            ckpt_path = os.path.join(checkpoint_dir, f"best_model_epoch_{epoch}.pt")
            torch.save({
                'epoch': epoch,
                'temp_model_state_dict': temp_model.state_dict(),
                'soc_model_state_dict': soc_model.state_dict(),
                'norm_params': norm_params,
                'metrics': {'rmse': rmse, 'mae': mae, 'r2': r2}
            }, ckpt_path)
        else:
            patience_counter += 1
            if patience_counter >= patience:
                logger.info(f"Early stopping triggered at epoch {epoch}!")
                break

    # Export Production Weights
    export_pino = os.path.join(pretrained_dir, "thermal_pino_latest.pt")
    export_model = os.path.join(pretrained_dir, "trained_model.pt")

    export_dict = {
        'thermal_model_state_dict': temp_model.state_dict(),
        'soc_model_state_dict': soc_model.state_dict(),
        'temp_model': temp_model,  # Full object serialization for simple load
        'norm_params': norm_params,
        'architecture': 'PhysicsEnhancedBatteryTemperatureGRU',
        'status': 'trained'
    }

    torch.save(export_dict, export_pino)
    torch.save(export_dict, export_model)

    logger.info(f"Production models exported to:\n - {export_pino}\n - {export_model}")

    return {
        'history': history,
        'norm_params': norm_params,
        'export_path': export_model
    }

if __name__ == "__main__":
    train_thermion_models(epochs=15)
