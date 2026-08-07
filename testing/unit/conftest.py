"""
Thermion Unit Test Fixtures

Provides reusable mock implementations for:
  - IThermalModel
  - IBatterySafetyAgent
  - IRecommendationEngine
  - IPredictionService
  - FastAPI TestClient
"""

try:
    import pytest
except ImportError:
    class PytestMock:
        @staticmethod
        def fixture(fn):
            return fn
    pytest = PytestMock()

from typing import Any, Dict
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.interfaces.model import IThermalModel
from backend.interfaces.safety import IBatterySafetyAgent
from backend.interfaces.recommendation import IRecommendationEngine
from backend.interfaces.prediction import IPredictionService


class ConfigurableMockThermalModel(IThermalModel):
    """Mock thermal model with configurable temperature predictions."""

    def __init__(self, max_temp: float = 35.0, avg_temp: float = 30.0) -> None:
        self.max_temp = max_temp
        self.avg_temp = avg_temp
        self.call_count = 0

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        self.call_count += 1
        return {
            "max_temp": self.max_temp,
            "avg_temp": self.avg_temp,
            "temp_distribution": [
                {"x": 0.5, "y": 0.5, "z": 1.0, "temp": self.max_temp}
            ],
            "status": "success",
        }


@pytest.fixture
def mock_thermal_model_normal():
    return ConfigurableMockThermalModel(max_temp=35.0, avg_temp=30.0)


@pytest.fixture
def mock_thermal_model_warning():
    return ConfigurableMockThermalModel(max_temp=50.0, avg_temp=44.0)


@pytest.fixture
def mock_thermal_model_critical():
    return ConfigurableMockThermalModel(max_temp=62.0, avg_temp=56.0)


@pytest.fixture
def test_client():
    return TestClient(app)
