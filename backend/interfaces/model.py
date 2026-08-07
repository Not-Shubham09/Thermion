"""
Thermion — ML Model Interface (IThermalModel)
"""
from abc import ABC, abstractmethod
from typing import Any, Dict


class IThermalModel(ABC):
    """Abstract Interface for Battery Thermal Prediction Models."""

    @abstractmethod
    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs thermal prediction given input telemetry features.

        Args:
            features: Dictionary of battery telemetry parameters

        Returns:
            Dictionary containing max_temp, avg_temp, temp_distribution, status, etc.
        """
        pass
