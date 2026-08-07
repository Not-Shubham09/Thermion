"""
Unit Tests for FastAPI POST /predict Endpoint

Tests HTTP response status codes, Pydantic request validation, CombinedResponse schema
serialization, NORMAL/WARNING/CRITICAL scenarios, and dependency overrides using TestClient.
"""

try:
    import pytest
except ImportError:
    pass
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.api.dependencies import get_prediction_service
from backend.interfaces.prediction import IPredictionService
from testing.unit.conftest import ConfigurableMockThermalModel
from backend.services.prediction import PredictionService


class TestApiPredictEndpoint:
    """Test suite for FastAPI POST /api/v1/predict endpoint."""

    # ── 1. NORMAL Case ────────────────────────────────────────────────────────

    def test_post_predict_normal_case(self, test_client):
        """Tests POST /predict with normal telemetry returns HTTP 200 CombinedResponse."""
        payload = {
            "current": 4.5,
            "voltage": 3.82,
            "soc": 0.90,
            "ambient_temp": 25.0,
            "c_rate": 1.0,
            "battery_type": "prismatic",
            "is_charging": True,
        }

        response = test_client.post("/api/v1/predict", json=payload)

        assert response.status_code == 200
        body = response.json()
        assert "prediction" in body
        assert "safety" in body
        assert "recommendation" in body
        assert body["safety"]["safety_level"] == "NORMAL"

    # ── 2. WARNING Case ───────────────────────────────────────────────────────

    def test_post_predict_warning_case(self, test_client):
        """Tests POST /predict with high C-rate telemetry triggers WARNING safety status."""
        payload = {
            "current": 18.0,
            "voltage": 3.82,
            "soc": 0.90,
            "ambient_temp": 25.0,
            "c_rate": 3.5,
            "battery_type": "prismatic",
            "is_charging": True,
        }

        response = test_client.post("/api/v1/predict", json=payload)

        assert response.status_code == 200
        body = response.json()
        assert body["safety"]["safety_level"] in ("WARNING", "CRITICAL")

    # ── 3. CRITICAL Case (Dependency Override Mocking) ───────────────────────

    def test_post_predict_critical_with_mock_model(self, test_client):
        """
        Tests POST /predict by overriding the prediction service dependency with a mock model
        that predicts a critical core temperature (65°C).
        """
        mock_model = ConfigurableMockThermalModel(max_temp=65.0, avg_temp=58.0)
        mock_service = PredictionService(model=mock_model)

        # Override dependency for isolation
        app.dependency_overrides[get_prediction_service] = lambda: mock_service

        try:
            payload = {
                "current": 5.0,
                "voltage": 3.8,
                "soc": 0.9,
                "ambient_temp": 25.0,
                "c_rate": 1.0,
                "battery_type": "prismatic",
            }

            response = test_client.post("/api/v1/predict", json=payload)

            assert response.status_code == 200
            body = response.json()
            assert body["prediction"]["max_temp"] == 65.0
            assert body["safety"]["safety_level"] == "CRITICAL"
            assert body["recommendation"]["priority"] == "CRITICAL"
            assert mock_model.call_count == 1
        finally:
            # Clean up dependency override
            app.dependency_overrides.clear()

    # ── 4. Validation Errors (HTTP 422) ───────────────────────────────────────

    def test_post_predict_invalid_battery_type_returns_422(self, test_client):
        """Tests that invalid battery_type fails Pydantic validation with 422."""
        payload = {
            "current": 4.5,
            "voltage": 3.82,
            "soc": 0.90,
            "ambient_temp": 25.0,
            "c_rate": 1.0,
            "battery_type": "invalid_type",  # invalid
        }

        response = test_client.post("/api/v1/predict", json=payload)
        assert response.status_code == 422

    def test_post_predict_soc_out_of_range_returns_422(self, test_client):
        """Tests that SOC > 1.0 fails Pydantic validation with 422."""
        payload = {
            "current": 4.5,
            "voltage": 3.82,
            "soc": 1.5,  # SOC out of range
            "ambient_temp": 25.0,
            "c_rate": 1.0,
            "battery_type": "prismatic",
        }

        response = test_client.post("/api/v1/predict", json=payload)
        assert response.status_code == 422

    def test_post_health_returns_valid_schema(self, test_client):
        """QA-01: Validates that POST /health returns HTTP 200 with internal_resistance_growth schema field."""
        payload = {
            "battery_id": "cell_18650_001",
            "cumulative_cycles": 450,
            "average_operating_temp": 42.5,
        }
        response = test_client.post("/api/v1/health", json=payload)
        assert response.status_code == 200
        body = response.json()
        assert "internal_resistance_growth" in body
        assert body["internal_resistance_growth"] == 1.0

