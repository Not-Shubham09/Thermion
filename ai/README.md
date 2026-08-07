# Thermion AI Core (PyTorch)

This directory houses the dataset, model architectures, and training code for our Physics-Informed Neural Networks (PINN) and Neural Operators (PINO).

## 📂 Structure
*   `datasets/`: Raw and processed battery cycling telemetry data.
*   `training/`: Scripts and utilities for model training loops.
*   `models/`: PyTorch neural network architectures (MLPs, FNOs).
*   `physics/`: PDE equations and boundary heat equation residual loss code.
*   `notebooks/`: Jupyter research notebooks for prototyping equations.
*   `checkpoints/`: Epoch-wise model weights saved during training.
*   `pretrained_models/`: Serialized production-ready models (`.pt` files).

## ⚡ Model Lifecycle (Native PyTorch)
1.  **Define**: PINN / PINO model in `models/`.
2.  **Train**: Run `training/train.py` which optimizes data loss + PDE physics loss.
3.  **Checkpoint**: Saved in `checkpoints/` as `.pt`.
4.  **Publish**: Final model saved to `pretrained_models/thermal_pino_latest.pt`.
5.  **Inference**: Loaded in backend via `torch.load()`.
