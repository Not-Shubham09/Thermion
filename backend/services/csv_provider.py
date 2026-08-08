"""
Thermion — CSV Telemetry Provider

Parses recorded vehicle driving logs (CSV) and replays telemetry frames sequentially.
"""

import csv
import io
import time
from typing import Any, Dict, List, Optional
from backend.services.telemetry_provider import ITelemetryProvider


class CSVTelemetryProvider(ITelemetryProvider):
    """Replays recorded telemetry frames from an uploaded CSV driving log."""

    def __init__(self, csv_content: Optional[str] = None):
        self.frames: List[Dict[str, Any]] = []
        self.current_index = 0
        self.streaming = False
        self.filename = "default_driving_log.csv"
        if csv_content:
            self.load_csv(csv_content)

    def load_csv(self, csv_content: str, filename: str = "driving_log.csv") -> None:
        """Parse raw CSV string into telemetry frames."""
        self.filename = filename
        self.frames.clear()
        reader = csv.DictReader(io.StringIO(csv_content))
        for row in reader:
            try:
                frame = {
                    "battery_type": row.get("battery_type", "prismatic"),
                    "current": float(row.get("current", row.get("Current(A)", 4.5))),
                    "voltage": float(row.get("voltage", row.get("Voltage(V)", 3.85))),
                    "soc": float(row.get("soc", row.get("SOC(%)", 0.85))),
                    "ambient_temp": float(row.get("ambient_temp", row.get("AmbientTemp(C)", 25.0))),
                    "c_rate": float(row.get("c_rate", row.get("C-Rate", 2.5))),
                    "timestamp": row.get("timestamp", time.strftime("%H:%M:%S")),
                    "provider": "CSV",
                }
                self.frames.append(frame)
            except Exception:
                continue

        self.current_index = 0
        self.streaming = len(self.frames) > 0

    def get_provider_name(self) -> str:
        return f"CSV Log ({self.filename})"

    def get_provider_type(self) -> str:
        return "CSV"

    def is_connected(self) -> bool:
        return len(self.frames) > 0 and self.streaming

    def start_streaming(self) -> None:
        self.streaming = True

    def stop_streaming(self) -> None:
        self.streaming = False

    def get_telemetry(self) -> Dict[str, Any]:
        if not self.frames:
            return {
                "battery_type": "prismatic",
                "current": 4.5,
                "voltage": 3.85,
                "soc": 0.85,
                "c_rate": 2.5,
                "ambient_temp": 25.0,
                "timestamp": time.strftime("%H:%M:%S"),
                "provider": "CSV (Empty)",
            }

        frame = self.frames[self.current_index]
        self.current_index = (self.current_index + 1) % len(self.frames)
        return frame
