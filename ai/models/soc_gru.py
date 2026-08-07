"""
Secondary Model: Physics-Constrained Recurrent Neural Network (GRU) for State of Charge (SOC) Estimation

Architecture Justification:
State of Charge (SOC) is an unobservable internal state that evolves strictly as the integral of current over time:
SOC(t) = SOC(0) - (1/Q_nominal) * integral(I(t) dt)
Using a Gated Recurrent Unit (GRU) trained with voltage and temperature observations enables non-linear 
coulomb integration and OCV mapping while accounting for polarization voltage relaxation.

Inputs: [Current, Voltage, Temperature] (3 features)
Output: Estimated State of Charge (SOC ∈ [0, 1])
"""

import torch
import torch.nn as nn

class BatterySOCGRU(nn.Module):
    def __init__(
        self,
        input_dim: int = 3,     # [Current, Voltage, Temperature]
        hidden_dim: int = 32,
        num_layers: int = 2
    ):
        super().__init__()
        self.gru = nn.GRU(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True
        )

        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
            nn.Sigmoid()  # Constrain output strictly to [0.0, 1.0]
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        x shape: [batch_size, seq_len, input_dim]
        returns: [batch_size, 1]
        """
        gru_out, _ = self.gru(x)
        last_step = gru_out[:, -1, :]
        out = self.fc(last_step)
        return out
