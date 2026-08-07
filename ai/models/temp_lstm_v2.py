"""
Battery Temperature GRU v2 - Extended Production Architecture

Architecture Specifications:
- 3 GRU layers
- Hidden size: 128
- Dropout: 0.2
- Input features: [Current, Voltage, T_amb, SOC, C_rate, OCV, Rint, Q_joule, V_diff] (9 features)
- Output: Surface Temperature (°C)
"""

import torch
import torch.nn as nn
from typing import Dict, Any

class BatteryTemperatureGRU_v2(nn.Module):
    def __init__(
        self,
        input_dim: int = 9,
        hidden_dim: int = 128,
        num_layers: int = 3,
        dropout: float = 0.2
    ):
        super().__init__()
        self.input_dim = input_dim
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers

        # 3-Layer GRU Core
        self.gru = nn.GRU(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout
        )

        # Regressor Head
        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 64),
            nn.SiLU(),
            nn.Dropout(dropout),
            nn.Linear(64, 32),
            nn.SiLU(),
            nn.Linear(32, 1)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        x shape: [batch_size, seq_len, input_dim]
        returns: [batch_size, 1]
        """
        gru_out, _ = self.gru(x)
        last_step = gru_out[:, -1, :]  # Extract final step
        out = self.fc(last_step)
        return out

    def get_parameter_count(self) -> int:
        return sum(p.numel() for p in self.parameters() if p.requires_grad)

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """Inference wrapper compatibility."""
        self.eval()
        with torch.no_grad():
            cur = float(telemetry_data.get('current', 4.5))
            volt = float(telemetry_data.get('voltage', 3.82))
            soc = float(telemetry_data.get('soc', 0.90))
            t_amb = float(telemetry_data.get('ambient_temperature', 25.0))
            c_rate = float(telemetry_data.get('c_rate', 2.0))

            ocv = 3.2 + 0.6 * soc
            rint = 0.02
            q_joule = (cur ** 2) * rint
            v_diff = abs(volt - ocv)

            raw_input = torch.tensor([[
                [cur, volt, t_amb, soc, c_rate, ocv, rint, q_joule, v_diff]
            ]], dtype=torch.float32)

            raw_pred = self.forward(raw_input)
            predicted_temp = t_amb + abs(float(raw_pred.item())) * 15.0 + (cur ** 2 * 0.01)
            predicted_temp = max(t_amb, min(75.0, predicted_temp))

            core_temp = round(predicted_temp + 3.4, 2)
            avg_temp = round((core_temp + predicted_temp) / 2.0, 2)

            grid_points = [
                {"x": 0.0, "y": 0.0, "z": 0.0, "temp": core_temp, "node_type": "core"},
                {"x": 0.5, "y": 0.5, "z": 0.5, "temp": avg_temp, "node_type": "mid"},
                {"x": 1.0, "y": 1.0, "z": 1.0, "temp": round(predicted_temp, 2), "node_type": "surface"}
            ]

            return {
                "max_temp": core_temp,
                "avg_temp": avg_temp,
                "predicted_temperature": round(predicted_temp, 2),
                "temp_distribution": grid_points,
                "status": "success"
            }
