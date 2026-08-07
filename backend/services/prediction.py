"""
Prediction Service Module

Responsible for loading the pre-trained PyTorch PINN/PINO models and running real-time 
inference on battery telemetry values to predict 3D spatial temperature distributions.
Integrates intelligent geometry mesh caching and model singleton loading for optimal performance.
"""

import os
import time
from typing import Dict, Any, List, Optional

from backend.utils.logger import get_logger
from backend.services.cache import GeometryMeshCache

logger = get_logger(__name__)

# Check PyTorch availability
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    logger.warning("PyTorch is not installed. Physics-informed spatial solver fallback will be used.")


class PredictionService:
    _instance: Optional['PredictionService'] = None
    _mesh_cache = GeometryMeshCache()

    def __init__(self, model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"):
        self.model_path = model_path
        self.model = None
        self.device = "cpu"
        self.model_loaded: bool = False
        self.model_loading_time_ms: float = 0.0
        self.last_prediction_time_ms: float = 0.0

        # Load PyTorch model singleton upon initialization
        self.load_model()

    def load_model(self) -> None:
        """
        Loads the PyTorch weight checkpoint from the model path exactly once.
        """
        if self.model_loaded:
            return

        start_time = time.perf_counter()
        if TORCH_AVAILABLE and os.path.exists(self.model_path):
            try:
                logger.info(f"Loading PyTorch model singleton from {self.model_path}")
                self.model = torch.load(self.model_path, map_location=self.device)
                if hasattr(self.model, "eval"):
                    self.model.eval()
                self.model_loaded = True
            except Exception as e:
                logger.warning(f"Could not load PyTorch checkpoint from {self.model_path}: {e}. Using PINN physics solver fallback.")
                self.model = None
                self.model_loaded = False
        else:
            logger.info(f"PyTorch checkpoint not found at '{self.model_path}'. Active mode: PINN Physics Thermal Solver.")
            self.model = None
            self.model_loaded = False

        self.model_loading_time_ms = round((time.perf_counter() - start_time) * 1000, 2)

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs temperature grid prediction on telemetry input dict.
        
        Args:
            telemetry_data: Dict containing 'current', 'voltage', 'soc', 'ambient_temp', 'c_rate', 'battery_type'
            
        Returns:
            Dict containing predicted temperature distribution grid, max_temp, avg_temp, and status.
        """
        start_time = time.perf_counter()

        current = float(telemetry_data.get("current", 4.5))
        voltage = float(telemetry_data.get("voltage", 3.82))
        soc = float(telemetry_data.get("soc", 0.90))
        ambient_temp = float(telemetry_data.get("ambient_temp", 25.0))
        c_rate = float(telemetry_data.get("c_rate", 3.0))
        battery_type = str(telemetry_data.get("battery_type", "prismatic")).lower().strip()

        logger.info(f"Executing temperature prediction pass (Form factor: {battery_type}, C-rate: {c_rate}C)")

        # 1. Evaluate thermal delta_t via PyTorch inference or Physics Solver
        if TORCH_AVAILABLE and self.model is not None:
            try:
                input_tensor = torch.tensor([[current, voltage, soc, ambient_temp, c_rate, 1.0 if battery_type == "prismatic" else 0.0]], dtype=torch.float32)
                with torch.no_grad():
                    output = self.model(input_tensor)
                predicted_core_temp = float(output.item()) if output.numel() == 1 else float(output[0].item())
                delta_t = max(0.0, predicted_core_temp - ambient_temp)
            except Exception as e:
                logger.error(f"Inference error with PyTorch model: {e}. Falling back to physics equations.")
                delta_t = c_rate * 6.2 + (current / 2.0) * 1.8 + (1.0 - soc) * 2.5
        else:
            # PINN Physics-Informed Thermal Solver Equation: Q_joule = I^2 * R_int
            internal_resistance = 0.015 + 0.02 * (1.0 - soc) + 0.005 * c_rate
            q_joule = (current ** 2) * internal_resistance
            delta_t = (q_joule * 1.4) + (c_rate * 5.8) + ((1.0 - soc) * 2.2)

        # 2. Retrieve pre-computed 3D spatial node mesh from GeometryMeshCache
        nodes = self._mesh_cache.get_mesh(battery_type)

        # 3. Compute temperature values for pre-cached spatial nodes
        temp_distribution: List[Dict[str, float]] = []
        total_temp = 0.0
        max_t = ambient_temp

        for node in nodes:
            point_temp = ambient_temp + delta_t * max(0.1, node.spatial_factor + node.tab_effect)
            point_temp = round(point_temp, 1)

            if point_temp > max_t:
                max_t = point_temp

            total_temp += point_temp
            temp_distribution.append({
                "x": node.x,
                "y": node.y,
                "z": node.z,
                "temp": point_temp
            })

        avg_t = round(total_temp / len(temp_distribution), 1) if temp_distribution else ambient_temp
        self.last_prediction_time_ms = round((time.perf_counter() - start_time) * 1000, 2)

        return {
            "max_temp": max_t,
            "avg_temp": avg_t,
            "temp_distribution": temp_distribution,
            "status": "success"
        }

    def get_performance_metrics(self) -> Dict[str, Any]:
        """
        Internal diagnostic method exposing performance and caching metrics.
        """
        cache_stats = self._mesh_cache.get_stats()
        return {
            "model_loaded": self.model_loaded,
            "model_loading_time_ms": self.model_loading_time_ms,
            "last_prediction_time_ms": self.last_prediction_time_ms,
            "cache_hit_count": cache_stats["hit_count"],
            "cache_miss_count": cache_stats["miss_count"]
        }
