"""
Battery Telemetry Dataset & Data Pipeline Module

Provides PyTorch Dataset and DataLoader classes for battery cycling telemetry:
- Current (A)
- Voltage (V)
- Surface Temperature (°C)
- Ambient Temperature (°C)
- State of Charge (SOC)
"""

import numpy as np
import torch
from torch.utils.data import Dataset, DataLoader
from typing import Dict, Tuple, Optional

class TelemetryDataset(Dataset):
    def __init__(self, data_dict: Dict[str, np.ndarray]):
        """
        Args:
            data_dict: Dictionary containing numpy arrays for:
                       't', 'current', 'voltage', 't_surf', 't_amb', 'soc'
        """
        self.t = torch.tensor(data_dict['t'], dtype=torch.float32).unsqueeze(-1)
        self.current = torch.tensor(data_dict['current'], dtype=torch.float32).unsqueeze(-1)
        self.voltage = torch.tensor(data_dict['voltage'], dtype=torch.float32).unsqueeze(-1)
        self.t_surf = torch.tensor(data_dict['t_surf'], dtype=torch.float32).unsqueeze(-1)
        self.t_amb = torch.tensor(data_dict['t_amb'], dtype=torch.float32).unsqueeze(-1)
        self.soc = torch.tensor(data_dict['soc'], dtype=torch.float32).unsqueeze(-1)

    def __len__(self) -> int:
        return len(self.t)

    def __getitem__(self, idx: int) -> Dict[str, torch.Tensor]:
        return {
            't': self.t[idx],
            'current': self.current[idx],
            'voltage': self.voltage[idx],
            't_surf': self.t_surf[idx],
            't_amb': self.t_amb[idx],
            'soc': self.soc[idx]
        }

def generate_physics_telemetry(
    num_samples: int = 3600,
    dt: float = 1.0,
    c_rate: float = 2.0,
    nominal_capacity_ah: float = 3.0,
    t_amb_val: float = 25.0
) -> Dict[str, np.ndarray]:
    """
    Generates a physics-aligned battery discharge cycling telemetry profile.
    
    Returns:
        Dict containing time-series arrays for t, current, voltage, t_surf, t_amb, soc.
    """
    t = np.arange(0, num_samples * dt, dt)
    current_val = c_rate * nominal_capacity_ah  # Amps

    # Add dynamic load pulses
    current = current_val * (1.0 + 0.2 * np.sin(2 * np.pi * t / 600.0))
    
    # Coulomb counting SOC decay
    q_total = nominal_capacity_ah * 3600.0
    soc = np.clip(1.0 - (np.cumsum(current) * dt) / q_total, 0.05, 1.0)

    # Voltage approximation (OCV - I*R)
    ocv = 3.2 + 0.6 * soc + 0.2 * np.log(soc + 1e-3)
    voltage = ocv - current * 0.02 + np.random.normal(0, 0.005, size=len(t))

    # Thermal simulation (Bernardi model approximation)
    t_amb = np.full_like(t, t_amb_val)
    t_surf = t_amb_val + (current ** 2 * 0.02 * 5.0) * (1.0 - np.exp(-t / 1200.0))
    t_surf += np.random.normal(0, 0.1, size=len(t))

    return {
        't': t,
        'current': current,
        'voltage': voltage,
        't_surf': t_surf,
        't_amb': t_amb,
        'soc': soc
    }

def get_telemetry_dataloader(
    batch_size: int = 128,
    num_samples: int = 3600,
    shuffle: bool = True
) -> DataLoader:
    """
    Returns a PyTorch DataLoader yielding telemetry samples.
    """
    data = generate_physics_telemetry(num_samples=num_samples)
    dataset = TelemetryDataset(data)
    return DataLoader(dataset, batch_size=batch_size, shuffle=shuffle)
