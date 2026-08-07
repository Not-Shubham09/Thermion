"""
Physics-Informed Neural Network (PINN) for State of Charge (SOC) & Voltage Estimation

Network Architecture:
Inputs: [time t, current I, voltage V, ambient_temp T_amb]
Outputs: [predicted_SOC, predicted_Voltage]
"""

import torch
import torch.nn as nn
from typing import Tuple

class FourierFeatureEncoding(nn.Module):
    def __init__(self, in_features: int, mapping_size: int = 16, scale: float = 10.0):
        super().__init__()
        self.b = nn.Parameter(torch.randn(in_features, mapping_size) * scale, requires_grad=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x_proj = 2 * torch.pi * torch.matmul(x, self.b)
        return torch.cat([torch.sin(x_proj), torch.cos(x_proj)], dim=-1)

class SOCPINN(nn.Module):
    def __init__(
        self,
        in_dim: int = 4,        # [t, current, voltage, t_amb]
        hidden_dim: int = 64,
        num_layers: int = 4,
        use_fourier: bool = True
    ):
        super().__init__()
        self.use_fourier = use_fourier
        
        if use_fourier:
            self.fourier = FourierFeatureEncoding(in_features=in_dim, mapping_size=16)
            input_features = 32
        else:
            input_features = in_dim

        layers = []
        layers.append(nn.Linear(input_features, hidden_dim))
        layers.append(nn.SiLU())

        for _ in range(num_layers - 1):
            layers.append(nn.Linear(hidden_dim, hidden_dim))
            layers.append(nn.SiLU())

        layers.append(nn.Linear(hidden_dim, 2))  # Outputs: [SOC, Voltage]
        self.net = nn.Sequential(*layers)

    def forward(self, t: torch.Tensor, current: torch.Tensor, voltage: torch.Tensor, t_amb: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Forward pass predicting SOC and Voltage.

        Args:
            t: Time tensor [N, 1]
            current: Current tensor [N, 1]
            voltage: Voltage tensor [N, 1]
            t_amb: Ambient temperature tensor [N, 1]

        Returns:
            Tuple of (predicted_soc, predicted_voltage)
        """
        x = torch.cat([t, current, voltage, t_amb], dim=-1)
        
        if self.use_fourier:
            x_encoded = self.fourier(x)
            out = self.net(x_encoded)
        else:
            out = self.net(x)

        soc_pred = torch.sigmoid(out[:, 0:1])          # Constrain SOC to [0, 1]
        voltage_pred = 2.5 + 1.8 * torch.sigmoid(out[:, 1:2])  # Constrain Voltage to [2.5, 4.3] V

        return soc_pred, voltage_pred
