"""
Thermion AI Core - Training & Export Pipeline

Executes the training loop combining:
1. Data Loss (Surface Temperature MSE, SOC MSE, Voltage MSE)
2. Lumped Thermal Physics Loss (Core & Surface Bernardi Heat Balance PDEs)
3. SOC Physics Loss (Coulomb Conservation PDE & OCV Voltage Physical Law)

Saves epoch checkpoints to `ai/checkpoints/` and exports production PyTorch model weights to:
- `ai/pretrained_models/thermal_pino_latest.pt`
- `ai/pretrained_models/trained_model.pt`
"""

import os
import sys
import logging
import torch
import torch.optim as optim

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.datasets.dataset_loader import get_telemetry_dataloader
from ai.models.lumped_thermal_pinn import LumpedThermalPINN
from ai.models.soc_pinn import SOCPINN
from ai.physics.lumped_thermal import LumpedThermalLoss
from ai.physics.soc_physics import SOCPhysicsLoss

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

def train_thermion_ai(
    epochs: int = 10,
    batch_size: int = 64,
    lr: float = 1e-3,
    device: str = "cpu"
) -> str:
    """
    Executes model training, checkpoint saving, and production weight export.
    """
    logger.info("Initializing Thermion AI Core Training Pipeline...")
    
    # 1. Load Data
    dataloader = get_telemetry_dataloader(batch_size=batch_size, num_samples=1000)
    
    # 2. Instantiate Models
    thermal_model = LumpedThermalPINN().to(device)
    soc_model = SOCPINN().to(device)

    # 3. Instantiate Physics Loss Engines
    thermal_physics_loss = LumpedThermalLoss().to(device)
    soc_physics_loss = SOCPhysicsLoss().to(device)

    # 4. Optimizer
    optimizer = optim.Adam(
        list(thermal_model.parameters()) + list(soc_model.parameters()),
        lr=lr
    )

    # Output Directory Setup
    checkpoint_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../checkpoints"))
    pretrained_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../pretrained_models"))
    os.makedirs(checkpoint_dir, exist_ok=True)
    os.makedirs(pretrained_dir, exist_ok=True)

    # 5. Training Loop
    logger.info(f"Starting training for {epochs} epochs on {device}...")
    thermal_model.train()
    soc_model.train()

    for epoch in range(1, epochs + 1):
        total_loss = 0.0
        data_loss_accum = 0.0
        pde_loss_accum = 0.0

        for batch in dataloader:
            t = batch['t'].to(device).requires_grad_(True)
            current = batch['current'].to(device)
            voltage_obs = batch['voltage'].to(device)
            t_surf_obs = batch['t_surf'].to(device)
            t_amb = batch['t_amb'].to(device)
            soc_obs = batch['soc'].to(device)

            optimizer.zero_grad()

            # Model Forward Passes
            t_core_pred, t_surf_pred = thermal_model(t, current, voltage_obs, soc_obs, t_amb)
            soc_pred, voltage_pred = soc_model(t, current, voltage_obs, t_amb)

            # Data Loss Component
            loss_t_surf_data = torch.mean((t_surf_pred - t_surf_obs) ** 2)
            loss_soc_data = torch.mean((soc_pred - soc_obs) ** 2)
            loss_v_data = torch.mean((voltage_pred - voltage_obs) ** 2)
            loss_data = loss_t_surf_data + loss_soc_data + loss_v_data

            # Physics PDE Residual Loss Component
            loss_core_pde, loss_surf_pde = thermal_physics_loss(t, t_core_pred, t_surf_pred, current, t_amb)
            loss_soc_pde, loss_v_pde = soc_physics_loss(t, soc_pred, voltage_pred, current)
            loss_physics = loss_core_pde + loss_surf_pde + loss_soc_pde + loss_v_pde

            # Total Combined Loss
            batch_loss = loss_data + 0.1 * loss_physics
            batch_loss.backward()
            optimizer.step()

            total_loss += batch_loss.item()
            data_loss_accum += loss_data.item()
            pde_loss_accum += loss_physics.item()

        avg_loss = total_loss / len(dataloader)
        logger.info(f"Epoch [{epoch}/{epochs}] - Total Loss: {avg_loss:.6f} | Data Loss: {data_loss_accum/len(dataloader):.6f} | PDE Loss: {pde_loss_accum/len(dataloader):.6f}")

        # Save Epoch Checkpoint
        if epoch % 5 == 0 or epoch == epochs:
            ckpt_path = os.path.join(checkpoint_dir, f"checkpoint_epoch_{epoch}.pt")
            torch.save({
                'epoch': epoch,
                'thermal_model_state_dict': thermal_model.state_dict(),
                'soc_model_state_dict': soc_model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'loss': avg_loss
            }, ckpt_path)

    # 6. Export Production Weights
    export_path_pino = os.path.join(pretrained_dir, "thermal_pino_latest.pt")
    export_path_model = os.path.join(pretrained_dir, "trained_model.pt")

    export_dict = {
        'thermal_model_state_dict': thermal_model.state_dict(),
        'soc_model_state_dict': soc_model.state_dict(),
        'architecture': 'LumpedThermalPINN+SOCPINN',
        'status': 'trained'
    }

    torch.save(export_dict, export_path_pino)
    torch.save(export_dict, export_path_model)

    logger.info(f"Successfully exported production model weights to:\n - {export_path_pino}\n - {export_path_model}")
    return export_path_pino

if __name__ == "__main__":
    train_thermion_ai(epochs=10)
