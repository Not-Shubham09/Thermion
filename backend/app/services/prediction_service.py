"""
Prediction Service Module

Responsible for running real-time inference on battery telemetry values 
to predict 3D spatial temperature distributions using physics-based calculations.
"""

import logging
import math
from typing import Dict, Any, List
from datetime import datetime

try:
    from backend.app.models.schemas import TelemetryInput, PredictionResponse, VoxelNode, CellGeometry
except ImportError:
    from app.models.schemas import TelemetryInput, PredictionResponse, VoxelNode, CellGeometry

logger = logging.getLogger(__name__)

# Physics parameters for heat generation
HEAT_GENERATION_COEFF = {
    CellGeometry.CYLINDRICAL: 1.4,
    CellGeometry.PRISMATIC: 1.1,
    CellGeometry.POUCH: 0.95,
}


class PredictionService:
    def __init__(self, model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"):
        self.model_path = model_path
        self.model = None
        self.device = "cpu"
        self.simulation_step = 0
        logger.info(f"PredictionService initialized with model path: {model_path}")

    def predict(self, input_data: TelemetryInput) -> PredictionResponse:
        """Run prediction on telemetry data"""
        self.simulation_step += 1
        
        current = input_data.current
        c_rate = input_data.c_rate
        battery_type = input_data.battery_type
        ambient_temp = input_data.ambient_temp
        soc = input_data.soc
        
        geom_factor = HEAT_GENERATION_COEFF.get(battery_type, 1.2)

        # Joule heating + internal resistance heat term
        joule_heat = math.pow(current, 1.8) * 0.15 * geom_factor
        c_rate_stress = math.pow(c_rate, 1.4) * 2.8
        soc_factor = 1.0 + math.sin(soc * math.pi) * 0.25

        # Base temperature calculation
        surface_temp = round(ambient_temp + (joule_heat + c_rate_stress) * 0.6 * soc_factor, 1)
        
        # Core PINN prediction is 4°C to 18°C higher depending on C-rate
        core_temp_delta = (c_rate * 3.8 + current * 0.8) * (1.3 if battery_type == CellGeometry.CYLINDRICAL else 1.0)
        core_temp = round(surface_temp + core_temp_delta, 1)
        max_temp = max(core_temp, surface_temp)
        avg_temp = round((core_temp + surface_temp) / 2, 1)

        # Build 3D Voxel Node Grid
        voxel_grid: List[VoxelNode] = []
        steps = 5

        if battery_type == CellGeometry.CYLINDRICAL:
            # Cylindrical coordinates (r, theta, z) mapped to (x, y, z)
            for r_idx in range(steps):
                r = r_idx / (steps - 1) if steps > 1 else 0  # 0 (core) to 1 (surface)
                for a_idx in range(8):
                    angle = (a_idx / 8) * math.pi * 2
                    for z_idx in range(steps):
                        z = z_idx / (steps - 1) if steps > 1 else 0  # 0 (bottom) to 1 (top terminal)
                        x = round(r * math.cos(angle), 2)
                        y = round(r * math.sin(angle), 2)

                        # Core (r close to 0) and Top Terminal (z close to 1) are hottest
                        radial_thermal_gradient = math.pow(1 - r, 1.6)
                        axial_thermal_gradient = math.pow(z, 1.2) * 0.4
                        node_temp = round(surface_temp + (core_temp - surface_temp) * radial_thermal_gradient + axial_thermal_gradient * 5, 1)

                        is_hotspot = node_temp >= max_temp - 1.5 and node_temp > 45

                        voxel_grid.append(VoxelNode(
                            x=x,
                            y=y,
                            z=z,
                            temp=node_temp,
                            is_hotspot=is_hotspot
                        ))
        else:
            # Rectangular Voxel Mesh (Prismatic / Pouch)
            for x_idx in range(steps):
                x = round((x_idx / (steps - 1)) - 0.5, 2) if steps > 1 else 0
                for y_idx in range(steps):
                    y = round((y_idx / (steps - 1)) - 0.5, 2) if steps > 1 else 0
                    for z_idx in range(steps):
                        z = round(z_idx / (steps - 1), 2) if steps > 1 else 0

                        # Core center distance
                        dist_from_center = math.sqrt(x * x + y * y)
                        core_gradient = max(0, 1 - dist_from_center * 1.5)
                        tab_effect = 0.3 if z > 0.8 else 0.0
                        node_temp = round(surface_temp + (core_temp - surface_temp) * core_gradient + tab_effect * 8, 1)

                        is_hotspot = node_temp >= max_temp - 1.5 and node_temp > 45

                        voxel_grid.append(VoxelNode(
                            x=x,
                            y=y,
                            z=z,
                            temp=node_temp,
                            is_hotspot=is_hotspot
                        ))

        return PredictionResponse(
            max_temp=max_temp,
            avg_temp=avg_temp,
            surface_temp=surface_temp,
            core_temp=core_temp,
            temp_distribution=voxel_grid,
            status="success",
            timestamp=datetime.utcnow().isoformat() + "Z"
        )