"""
Thermion — Prediction Service Interface (IPredictionService)
"""
from abc import ABC, abstractmethod
from typing import Any, Dict


class IPredictionService(ABC):
    """Abstract Interface for Prediction Service Orchestrator."""

    @abstractmethod
    def process_telemetry(self, battery_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Processes telemetry through prediction, safety analysis, and recommendation steps.

        Args:
            battery_data: Telemetry input dictionary

        Returns:
            Combined JSON output dictionary (prediction, safety, recommendation)
        """
        pass
