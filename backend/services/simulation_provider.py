"""
Thermion — Simulation Telemetry Provider

Generates continuous realistic battery telemetry frames with physical noise for Demo Mode.
"""

import math
import random
import time
from typing import Any, Dict
from backend.services.telemetry_provider import ITelemetryProvider


class SimulationTelemetryProvider(ITelemetryProvider):
    """Generates simulated telemetry frames with physics-based variations."""

    def __init__(self, battery_type: str = "prismatic"):
        self.battery_type = battery_type
        self.streaming = True
        self.start_time = time.time()
        self.step_count = 0

    def get_provider_name(self) -> str:
        return "Demo Simulation"

    def get_provider_type(self) -> str:
        return "SIMULATION"

    def is_connected(self) -> bool:
        return self.streaming

    def start_streaming(self) -> None:
        self.streaming = True

    def stop_streaming(self) -> None:
        self.streaming = False

    def get_telemetry(self) -> Dict[str, Any]:
        self.step_count += 1
        elapsed = time.time() - self.start_time

        # Generate realistic physics wave
        current = round(4.5 + math.sin(elapsed * 0.2) * 1.5 + (random.random() - 0.5) * 0.3, 2)
        voltage = round(3.85 + math.cos(elapsed * 0.1) * 0.1, 2)
        soc = round(max(0.05, 0.90 - (elapsed * 0.0005) % 0.85), 3)
        c_rate = round(max(0.5, current / 2.0), 2)
        ambient_temp = round(25.0 + math.sin(elapsed * 0.05) * 2.0, 1)

        return {
            "battery_type": self.battery_type,
            "current": max(0.5, current),
            "voltage": voltage,
            "soc": soc,
            "c_rate": c_rate,
            "ambient_temp": ambient_temp,
            "timestamp": time.strftime("%H:%M:%S"),
            "provider": self.get_provider_type(),
        }
