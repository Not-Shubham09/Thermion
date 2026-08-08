"""
Thermion — Base Telemetry Provider Interface

Defines the abstract interface for all vehicle telemetry data providers.
The rest of Thermion consumes telemetry through this interface without caring
whether data originates from Simulation, Manual Input, CSV Upload, or Bluetooth OBD-II.

Owner: Systems Architecture Team
"""

from abc import ABC, abstractmethod
from typing import Any, Dict, Optional


class ITelemetryProvider(ABC):
    """Abstract interface for all vehicle telemetry data sources."""

    @abstractmethod
    def get_provider_name(self) -> str:
        """Returns the human-readable provider name (e.g. 'Demo Simulation')."""
        pass

    @abstractmethod
    def get_provider_type(self) -> str:
        """Returns the provider type identifier ('SIMULATION', 'MANUAL', 'CSV', 'BLUETOOTH_OBD2')."""
        pass

    @abstractmethod
    def get_telemetry(self) -> Dict[str, Any]:
        """Returns the latest telemetry frame dictionary."""
        pass

    @abstractmethod
    def is_connected(self) -> bool:
        """Returns True if the data source is currently connected and producing frames."""
        pass

    @abstractmethod
    def start_streaming(self) -> None:
        """Start streaming telemetry frames."""
        pass

    @abstractmethod
    def stop_streaming(self) -> None:
        """Stop streaming telemetry frames."""
        pass
