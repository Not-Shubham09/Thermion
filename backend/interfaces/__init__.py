"""
Thermion Interfaces Package

Central interface definitions decoupling high-level application modules
from low-level implementation details.
"""

from backend.interfaces.model import IThermalModel
from backend.interfaces.safety import IBatterySafetyAgent
from backend.interfaces.recommendation import IRecommendationEngine
from backend.interfaces.prediction import IPredictionService

__all__ = [
    "IThermalModel",
    "IBatterySafetyAgent",
    "IRecommendationEngine",
    "IPredictionService",
]
