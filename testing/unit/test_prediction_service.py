"""
Unit Tests for Prediction Service (PredictionService)

Tests the PredictionService pipeline orchestrator with mocked ML models for
NORMAL, WARNING, and CRITICAL cases, verifying dependency injection and combined JSON structure.
"""

try:
    import pytest
except ImportError:
    pass
from backend.services.prediction import PredictionService
from testing.unit.conftest import ConfigurableMockThermalModel


class TestPredictionService:
    """Test suite for PredictionService with mocked ML model."""

    # ── 1. NORMAL Cases ───────────────────────────────────────────────────────

    def test_process_telemetry_normal_case(self, mock_thermal_model_normal):
        """Validates pipeline execution for a normal thermal prediction."""
        service = PredictionService(model=mock_thermal_model_normal)
        battery_data = {
            "current": 4.5,
            "voltage": 3.8,
            "soc": 0.9,
            "ambient_temp": 25.0,
            "c_rate": 1.0,
            "battery_type": "prismatic",
        }

        result = service.process_telemetry(battery_data)

        # Assert structure
        assert "prediction" in result
        assert "safety" in result
        assert "recommendation" in result

        # Assert values
        assert result["prediction"]["max_temp"] == 35.0
        assert result["safety"]["safety_level"] == "NORMAL"
        assert result["recommendation"]["priority"] == "LOW"
        assert mock_thermal_model_normal.call_count == 1

    # ── 2. WARNING Cases ──────────────────────────────────────────────────────

    def test_process_telemetry_warning_case(self, mock_thermal_model_warning):
        """Validates pipeline execution for an elevated thermal warning prediction."""
        service = PredictionService(model=mock_thermal_model_warning)
        battery_data = {
            "current": 12.0,
            "voltage": 3.8,
            "soc": 0.9,
            "ambient_temp": 25.0,
            "c_rate": 3.0,
            "battery_type": "prismatic",
        }

        result = service.process_telemetry(battery_data)

        assert result["prediction"]["max_temp"] == 50.0
        assert result["safety"]["safety_level"] == "WARNING"
        assert result["recommendation"]["priority"] == "HIGH"
        assert mock_thermal_model_warning.call_count == 1

    # ── 3. CRITICAL Cases ─────────────────────────────────────────────────────

    def test_process_telemetry_critical_case(self, mock_thermal_model_critical):
        """Validates pipeline execution for a critical core temperature prediction."""
        service = PredictionService(model=mock_thermal_model_critical)
        battery_data = {
            "current": 15.0,
            "voltage": 3.8,
            "soc": 0.9,
            "ambient_temp": 30.0,
            "c_rate": 4.0,
            "battery_type": "prismatic",
        }

        result = service.process_telemetry(battery_data)

        assert result["prediction"]["max_temp"] == 62.0
        assert result["safety"]["safety_level"] == "CRITICAL"
        assert result["recommendation"]["priority"] == "CRITICAL"
        assert mock_thermal_model_critical.call_count == 1

    # ── 4. Mock Verification ──────────────────────────────────────────────────

    def test_prediction_service_invokes_swapped_mock(self):
        """Verifies that dependency injection calls the exact provided mock instance."""
        mock_model = ConfigurableMockThermalModel(max_temp=42.0, avg_temp=38.0)
        service = PredictionService(model=mock_model)

        battery_data = {"current": 2.0, "voltage": 3.7, "soc": 0.5, "ambient_temp": 20.0, "c_rate": 1.0}
        result = service.process_telemetry(battery_data)

        assert mock_model.call_count == 1
        assert result["prediction"]["max_temp"] == 42.0
