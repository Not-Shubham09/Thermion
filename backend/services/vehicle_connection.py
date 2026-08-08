"""
Thermion — Centralized Vehicle Connection Manager

Manages the active telemetry data provider, vehicle VIN metadata, streaming status,
and signal strength across the entire Thermion platform.

Owner: Commercial Vehicle Integration Lead
"""

import time
from typing import Any, Dict, Optional

from backend.services.telemetry_provider import ITelemetryProvider
from backend.services.simulation_provider import SimulationTelemetryProvider
from backend.services.csv_provider import CSVTelemetryProvider
from backend.services.bluetooth_provider import BluetoothTelemetryProvider
from backend.utils.logger import get_logger

logger = get_logger(__name__)


class VehicleConnectionManager:
    """Singleton manager tracking active vehicle telemetry source & connection state."""

    _instance: Optional["VehicleConnectionManager"] = None

    def __new__(cls) -> "VehicleConnectionManager":
        if cls._instance is None:
            cls._instance = super(VehicleConnectionManager, cls).__new__(cls)
            cls._instance._init_manager()
        return cls._instance

    def _init_manager(self) -> None:
        self.vin = "1FTVW1EL5NW004921"
        self.vehicle_name = "Tesla Model 3 Performance (Apex Pack)"
        self.connection_time = time.strftime("%Y-%m-%d %H:%M:%S")
        self.packet_count = 0

        # Instantiate providers
        self.simulation_provider = SimulationTelemetryProvider()
        self.csv_provider = CSVTelemetryProvider()
        self.bluetooth_provider = BluetoothTelemetryProvider()

        # Active provider reference (default: Simulation)
        self.active_provider: ITelemetryProvider = self.simulation_provider
        self.manual_telemetry: Dict[str, Any] = {
            "battery_type": "prismatic",
            "current": 4.5,
            "voltage": 3.85,
            "soc": 0.85,
            "c_rate": 2.5,
            "ambient_temp": 25.0,
            "timestamp": time.strftime("%H:%M:%S"),
            "provider": "MANUAL",
        }

    def set_connection_type(self, provider_type: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Switch active telemetry provider."""
        provider_type = provider_type.upper().strip()
        logger.info(f"Switching Vehicle Telemetry Data Source to: {provider_type}")

        if provider_type == "SIMULATION":
            self.active_provider = self.simulation_provider
            self.simulation_provider.start_streaming()
        elif provider_type == "CSV":
            if payload and "csv_content" in payload:
                self.csv_provider.load_csv(
                    payload["csv_content"],
                    payload.get("filename", "driving_log.csv")
                )
            self.active_provider = self.csv_provider
            self.csv_provider.start_streaming()
        elif provider_type == "MANUAL":
            if payload:
                self.manual_telemetry.update(payload)
            self.active_provider = None  # Uses static manual_telemetry
        elif provider_type in ("BLUETOOTH", "BLUETOOTH_OBD2"):
            # Hardware required — set bluetooth provider
            mac = payload.get("mac_address", "00:11:22:33:44:55") if payload else "00:11:22:33:44:55"
            self.bluetooth_provider.connect(mac)
            self.active_provider = self.bluetooth_provider
        else:
            raise ValueError(f"Unknown provider type: {provider_type}")

        return self.get_vehicle_status()

    def get_vehicle_status(self) -> Dict[str, Any]:
        """Returns connection status summary."""
        provider_type = (
            self.active_provider.get_provider_type()
            if self.active_provider
            else "MANUAL"
        )
        provider_name = (
            self.active_provider.get_provider_name()
            if self.active_provider
            else "Manual Engineering Input"
        )
        is_connected = (
            self.active_provider.is_connected()
            if self.active_provider
            else True
        )

        signal_strength = (
            "-42 dBm (Excellent)"
            if provider_type == "SIMULATION"
            else "-58 dBm (USB Cable)"
            if provider_type == "CSV"
            else "-82 dBm (Bluetooth Ready)"
            if provider_type == "BLUETOOTH_OBD2"
            else "Local Interface"
        )

        return {
            "vehicle_name": self.vehicle_name,
            "vin": self.vin,
            "connection_type": provider_type,
            "provider_name": provider_name,
            "is_connected": is_connected,
            "signal_strength": signal_strength,
            "connection_time": self.connection_time,
            "packet_count": self.packet_count,
            "hardware_ready": True,
            "bluetooth_status": (
                "Hardware Required — Coming Soon (Architecture Ready)"
                if provider_type == "BLUETOOTH_OBD2"
                else "Ready"
            ),
        }

    def get_telemetry_frame(self) -> Dict[str, Any]:
        """Fetch latest telemetry frame from active provider."""
        self.packet_count += 1
        if self.active_provider:
            frame = self.active_provider.get_telemetry()
        else:
            frame = dict(self.manual_telemetry)
            frame["timestamp"] = time.strftime("%H:%M:%S")
        return frame


# Singleton instance
vehicle_manager = VehicleConnectionManager()
