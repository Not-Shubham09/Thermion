"""
Thermion — FastAPI Dependency Injection Providers

Provides injectable interface instances for FastAPI routes.
Follows Dependency Inversion Principle — routes depend on IPredictionService abstraction.
"""

from fastapi import Depends
from backend.interfaces.prediction import IPredictionService
from backend.services.prediction import PredictionService

# Singleton instance initialized once
_prediction_service_instance: IPredictionService = PredictionService()


def get_prediction_service() -> IPredictionService:
    """
    FastAPI dependency provider returning an IPredictionService instance.
    Overridable in tests via app.dependency_overrides[get_prediction_service].
    """
    return _prediction_service_instance
