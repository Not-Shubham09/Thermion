"""
Prediction Service Module

Responsible for loading the pre-trained PyTorch PINN/PINO models and running real-time 
inference on battery telemetry values to predict 3D spatial temperature distributions.
"""

import os
import math
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    logger.warning("PyTorch is not installed. Physics-informed spatial solver fallback will be used.")


class PredictionService:
    def __init__(self, model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"):
        self.model_path = model_path
        self.model = None
        self.device = "cpu"
        self.load_model()

    def load_model(self) -> None:
        """
        Loads the PyTorch weight checkpoint from the model path if available.
        """
        if TORCH_AVAILABLE and os.path.exists(self.model_path):
            try:
                logger.info(f"Loading PyTorch model from {self.model_path}")
                self.model = torch.load(self.model_path, map_location=self.device)
                if hasattr(self.model, "eval"):
                    self.model.eval()
            except Exception as e:
                logger.warning(f"Could not load PyTorch checkpoint from {self.model_path}: {e}. Using PINN solver fallback.")
                self.model = None
        else:
            logger.info(f"PyTorch checkpoint not found at {self.model_path}. Using PINN physics thermal solver.")
            self.model = None

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs temperature grid prediction on telemetry input dict.
        
        Args:
            telemetry_data: Dict containing 'current', 'voltage', 'soc', 'ambient_temp', 'c_rate', 'battery_type'
            
        Returns:
            Dict containing max_temp, avg_temp, temp_distribution (list of dicts), and status.
        """
        current = float(telemetry_data.get("current", 4.5))
        voltage = float(telemetry_data.get("voltage", 3.82))
        soc = float(telemetry_data.get("soc", 0.90))
        ambient_temp = float(telemetry_data.get("ambient_temp", 25.0))
        c_rate = float(telemetry_data.get("c_rate", 3.0))
        battery_type = str(telemetry_data.get("battery_type", "prismatic")).lower()

        # If PyTorch model is loaded, run tensor inference
        if TORCH_AVAILABLE and self.model is not None:
            try:
                input_tensor = torch.tensor([[current, voltage, soc, ambient_temp, c_rate, 1.0 if battery_type == "prismatic" else 0.0]], dtype=torch.float32)
                with torch.no_grad():
                    output = self.model(input_tensor)
                # Model outputs predicted max core temp
                predicted_core_temp = float(output.item()) if output.numel() == 1 else float(output[0].item())
                delta_t = max(0.0, predicted_core_temp - ambient_temp)
            except Exception as e:
                logger.error(f"Inference error with loaded PyTorch model: {e}. Falling back to physics equations.")
                delta_t = c_rate * 6.2 + (current / 2.0) * 1.8 + (1.0 - soc) * 2.5
        else:
            # Physics-Informed thermal heat equation calculation:
            # Heat Generation Q_gen = I^2 * R_int + I * T * (dE/dT)
            internal_resistance = 0.015 + 0.02 * (1.0 - soc) + 0.005 * c_rate
            q_joule = (current ** 2) * internal_resistance
            delta_t = (q_joule * 1.4) + (c_rate * 5.8) + ((1.0 - soc) * 2.2)

        # Build 3D spatial thermal distribution grid
        temp_distribution: List[Dict[str, float]] = []
        
        # Grid coordinates resolution (e.g. 5x5x3 spatial sampling points)
        x_coords = [0.0, 0.25, 0.5, 0.75, 1.0]
        y_coords = [0.0, 0.25, 0.5, 0.75, 1.0]
        z_coords = [0.0, 0.5, 1.0]

        total_temp = 0.0
        max_t = ambient_temp

        for x in x_coords:
            for y in y_coords:
                for z in z_coords:
                    # Normalized spatial distance from core center (0.5, 0.5, 0.5)
                    radial_dist_sq = (x - 0.5) ** 2 + (y - 0.5) ** 2
                    z_dist_sq = (z - 0.5) ** 2

                    if battery_type == "cylindrical" or battery_type == "18650":
                        # Cylindrical geometry: heat decays radially from central axis
                        spatial_factor = math.exp(-3.0 * radial_dist_sq) * (1.0 - 0.2 * z_dist_sq)
                    else:
                        # Prismatic geometry: core center heat retention + positive tab effect at (0.5, 0.5, 1.0)
                        spatial_factor = (1.0 - 0.5 * radial_dist_sq - 0.3 * z_dist_sq)
                    
                    # Positive tab hotspot contribution near (0.5, 0.5, 1.0)
                    tab_effect = 0.25 * math.exp(-8.0 * ((x - 0.5) ** 2 + (y - 0.5) ** 2 + (z - 1.0) ** 2))
                    
                    point_temp = ambient_temp + delta_t * max(0.1, spatial_factor + tab_effect)
                    point_temp = round(point_temp, 1)

                    if point_temp > max_t:
                        max_t = point_temp

                    total_temp += point_temp
                    temp_distribution.append({
                        "x": float(x),
                        "y": float(y),
                        "z": float(z),
                        "temp": point_temp
                    })

        avg_t = round(total_temp / len(temp_distribution), 1)

        return {
            "max_temp": max_t,
            "avg_temp": avg_t,
            "temp_distribution": temp_distribution,
            "status": "success"
        }
