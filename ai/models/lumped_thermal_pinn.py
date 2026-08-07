"""
Physics-Informed Neural Network (PINN) for Lumped 2-Node Thermal Core & Surface Temperature Estimation

Network Architecture:
Inputs: [time t, current I, voltage V, soc SOC, ambient_temp T_amb]
Outputs: [predicted_T_core, predicted_T_surf]
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Tuple, Dict, Any

class LumpedThermalPINN(nn.Module):
    def __init__(
        self,
        in_dim: int = 5,        # [t, current, voltage, soc, t_amb]
        hidden_dim: int = 64,
        num_layers: int = 4
    ):
        super().__init__()
        layers = []
        layers.append(nn.Linear(in_dim, hidden_dim))
        layers.append(nn.Tanh())  # Smooth Tanh activation for continuous higher-order derivatives

        for _ in range(num_layers - 1):
            layers.append(nn.Linear(hidden_dim, hidden_dim))
            layers.append(nn.Tanh())

        layers.append(nn.Linear(hidden_dim, 2))  # Outputs: [T_core, T_surf]
        self.net = nn.Sequential(*layers)

    def forward(
        self,
        t: torch.Tensor,
        current: torch.Tensor,
        voltage: torch.Tensor,
        soc: torch.Tensor,
        t_amb: torch.Tensor
    ) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Forward pass predicting core and surface temperature.

        Args:
            t: Time tensor [N, 1]
            current: Current tensor [N, 1]
            voltage: Voltage tensor [N, 1]
            soc: State of Charge tensor [N, 1]
            t_amb: Ambient temperature tensor [N, 1]

        Returns:
            Tuple of (t_core, t_surf)
        """
        x = torch.cat([t, current, voltage, soc, t_amb], dim=-1)
        raw_out = self.net(x)

        # Enforce physical temperature constraints: T_surf >= T_amb, T_core >= T_surf
        t_surf = t_amb + F.softplus(raw_out[:, 1:2])
        delta_t = F.softplus(raw_out[:, 0:1])
        t_core = t_surf + delta_t

        return t_core, t_surf

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inference wrapper compatibility interface for backend loading.
        """
        self.eval()
        with torch.no_grad():
            t_val = torch.tensor([[0.0]], dtype=torch.float32)
            cur_val = torch.tensor([[float(telemetry_data.get('current', 4.5))]], dtype=torch.float32)
            volt_val = torch.tensor([[float(telemetry_data.get('voltage', 3.82))]], dtype=torch.float32)
            soc_val = torch.tensor([[float(telemetry_data.get('soc', 0.90))]], dtype=torch.float32)
            tamb_val = torch.tensor([[float(telemetry_data.get('ambient_temp', 25.0))]], dtype=torch.float32)

            t_core, t_surf = self.forward(t_val, cur_val, volt_val, soc_val, tamb_val)

            core_temp = float(t_core.item())
            surf_temp = float(t_surf.item())

            # Synthesize grid distribution matching backend visualization interface
            grid_points = [
                {"x": 0.0, "y": 0.0, "z": 0.0, "temp": round(core_temp, 2)},
                {"x": 0.5, "y": 0.5, "z": 0.5, "temp": round((core_temp + surf_temp) / 2.0, 2)},
                {"x": 1.0, "y": 1.0, "z": 1.0, "temp": round(surf_temp, 2)}
            ]

            return {
                "max_temp": round(core_temp, 2),
                "avg_temp": round((core_temp + surf_temp) / 2.0, 2),
                "temp_distribution": grid_points,
                "status": "success"
            }
