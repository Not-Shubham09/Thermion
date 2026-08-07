"""
Thermion — Battery Safety Agent Interface (IBatterySafetyAgent)
"""
from abc import ABC, abstractmethod
from typing import Any, Dict


class IBatterySafetyAgent(ABC):
    """Abstract Interface for Battery Safety Agents."""

    @abstractmethod
    def analyze(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Classifies battery safety state from telemetry and thermal data.

        Args:
            data: Dictionary with battery_temp, ambient_temp, voltage, current, etc.

        Returns:
            Dictionary with safety_level, risk_score, reason, action.
        """
        pass
