"""
Thermion — Bluetooth OBD-II Telemetry Provider Placeholder

Production-ready architecture placeholder for future hardware Bluetooth OBD-II (ELM327) connection.

⚠️ HARDWARE REQUIRED — ARCHITECTURE READY ⚠️
This file contains the production-ready interface and socket connection stubs.
Do NOT fake a connection here. When hardware OBD-II dongles are attached,
implement PyBluez / bleak socket connections under the TODO stubs.

Owner: Commercial Telemetry Architecture Team
"""

import time
from typing import Any, Dict, Optional
from backend.services.telemetry_provider import ITelemetryProvider


class BluetoothTelemetryProvider(ITelemetryProvider):
    """
    Architecture-ready placeholder for direct Bluetooth OBD-II / CAN bus telemetry ingestion.
    Requires external Bluetooth OBD-II dongle (ELM327 / STN1110 chipsets).
    """

    def __init__(self, mac_address: Optional[str] = None):
        self.mac_address = mac_address or "00:00:00:00:00:00"
        self._connected = False
        self._streaming = False
        self.baud_rate = 38400
        self.protocol = "ISO 15765-4 CAN (11 bit ID, 500 kbaud)"

    def get_provider_name(self) -> str:
        return "Bluetooth OBD-II (Hardware Required)"

    def get_provider_type(self) -> str:
        return "BLUETOOTH_OBD2"

    def is_connected(self) -> bool:
        # Returns False until hardware Bluetooth dongle is physically paired
        return self._connected

    def connect(self, mac_address: str) -> bool:
        """
        TODO: Implement Bleak / PyBluez Bluetooth RFCOMM socket connection.
        
        Example implementation for ELM327:
            sock = bluetooth.BluetoothSocket(bluetooth.RFCOMM)
            sock.connect((mac_address, 1))
            sock.send(b"AT Z\r") # Reset ELM327
            sock.send(b"AT SP 6\r") # Set ISO 15765-4 CAN protocol
        """
        self.mac_address = mac_address
        # Real hardware check stub — remains False until physical dongle paired
        self._connected = False
        return False

    def disconnect(self) -> None:
        """
        TODO: Close RFCOMM socket connection cleanly.
        """
        self._connected = False
        self._streaming = False

    def start_streaming(self) -> None:
        """
        TODO: Start background thread polling Mode 01 PIDs:
            - PID 05: Engine Coolant Temp / Battery Temp
            - PID 0C: Engine RPM / Motor Speed
            - PID 0D: Vehicle Speed
            - PID 5B: Hybrid / EV Battery Pack Remaining Life (SOC)
        """
        if self._connected:
            self._streaming = True

    def stop_streaming(self) -> None:
        self._streaming = False

    def read_pid(self, pid_hex: str) -> Optional[float]:
        """
        TODO: Send OBD-II PID command and parse ELM327 hex response bytes.
        """
        if not self._connected:
            return None
        return None

    def get_telemetry(self) -> Dict[str, Any]:
        """
        Returns telemetry frame. If hardware is not connected, returns null parameters.
        """
        return {
            "battery_type": "prismatic",
            "current": 0.0,
            "voltage": 0.0,
            "soc": 0.0,
            "c_rate": 0.0,
            "ambient_temp": 0.0,
            "timestamp": time.strftime("%H:%M:%S"),
            "provider": "BLUETOOTH_OBD2 (Hardware Disconnected)",
            "status": "Hardware Required — Coming Soon",
        }
