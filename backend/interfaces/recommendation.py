"""
Thermion — Recommendation Engine Interface (IRecommendationEngine)
"""
from abc import ABC, abstractmethod
from typing import Any, Dict


class IRecommendationEngine(ABC):
    """Abstract Interface for Recommendation Engines."""

    @abstractmethod
    def get_recommendation(
        self,
        prediction_result: Dict[str, Any],
        battery_safety_result: Dict[str, Any],
    ) -> Dict[str, str]:
        """
        Evaluates prediction and safety results to produce actionable recommendations.

        Args:
            prediction_result: Model output dictionary
            battery_safety_result: Safety agent output dictionary

        Returns:
            Dictionary with title, description, priority.
        """
        pass
