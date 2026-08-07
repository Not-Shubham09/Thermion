"""
Thermion — Prediction Service

Orchestrates the battery thermal analysis pipeline:
  1. Receives raw telemetry / battery data.
  2. Invokes an ML prediction model via the BaseThermalModel interface (`predict(features)`).
  3. Passes predictions and telemetry to the Battery Safety Agent.
  4. Passes safety outputs to the Recommendation Engine.
  5. Assembles and returns one combined JSON response.

Uses Dependency Injection so the underlying ML model (e.g. PyTorch PINN/PINO vs ONNX vs Dummy)
can be swapped effortlessly without modifying this service.

Public interface:
    service = PredictionService(model=my_custom_model)
    combined_result = service.process_telemetry(battery_data)

Owner: Gautam (Backend Engineer)
"""

from __future__ import annotations

import sys
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional

from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.utils.logger import logger


# ── ML Model Interface ────────────────────────────────────────────────────────

class BaseThermalModel(ABC):
    """
    Abstract interface for all thermal prediction models.
    Any concrete ML model (PyTorch, PINO, surrogate, or mock) must implement `predict(features)`.
    """

    @abstractmethod
    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs thermal prediction on input battery features.

        Args:
            features: Dict containing telemetry (current, voltage, soc, ambient_temp, c_rate, etc.)

        Returns:
            Dict containing max_temp, avg_temp, temp_distribution, etc.
        """
        pass


class DummyThermalModel(BaseThermalModel):
    """
    Default dummy implementation returning realistic synthetic thermal distributions.
    Used for testing, development, and fallback when model weights aren't loaded.
    """

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        current = float(features.get("current", 4.5))
        voltage = float(features.get("voltage", 3.8))
        ambient = float(features.get("ambient_temp", 25.0))
        c_rate = float(features.get("c_rate", 1.0))

        # Synthetic thermal heuristic for dummy output
        temp_rise = (current * 0.8) + (c_rate * 4.5) + (max(0.0, voltage - 3.2) * 3.0)
        max_temp = round(ambient + temp_rise, 1)
        avg_temp = round(max_temp - 4.5, 1)

        # Build sparse 3D spatial grid
        temp_distribution = [
            {"x": 0.0, "y": 0.0, "z": 0.0, "temp": round(ambient + 2.0, 1)},
            {"x": 0.5, "y": 0.5, "z": 0.5, "temp": avg_temp},
            {"x": 0.5, "y": 0.5, "z": 1.0, "temp": max_temp},
            {"x": 1.0, "y": 1.0, "z": 1.0, "temp": round(ambient + 4.0, 1)},
        ]

        logger.debug("DummyThermalModel predicted max_temp=%.1f°C", max_temp)
        return {
            "max_temp": max_temp,
            "avg_temp": avg_temp,
            "temp_distribution": temp_distribution,
            "status": "success",
        }


# ── Prediction Service ────────────────────────────────────────────────────────

class PredictionService:
    """
    Main prediction pipeline orchestrator.
    Inject any model adhering to BaseThermalModel into __init__.
    """

    def __init__(
        self,
        model: Optional[BaseThermalModel] = None,
        safety_agent: Optional[BatterySafetyAgent] = None,
        recommendation_engine: Optional[RecommendationEngine] = None,
    ) -> None:
        # Dependency Injection
        self.model = model or DummyThermalModel()
        self.safety_agent = safety_agent or BatterySafetyAgent()
        self.recommendation_engine = recommendation_engine or RecommendationEngine()
        logger.info(
            "PredictionService initialised with model=%s",
            self.model.__class__.__name__,
        )

    def process_telemetry(self, battery_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes the end-to-end analysis pipeline and returns one combined JSON response.

        Args:
            battery_data: Dict containing battery telemetry:
                - current (A)
                - voltage (V)
                - soc (0-1)
                - ambient_temp (°C)
                - c_rate
                - battery_type (optional)

        Returns:
            {
                "prediction": { ... },
                "safety": { ... },
                "recommendation": { ... }
            }
        """
        logger.info("Processing battery telemetry: %s", battery_data)

        # 1. Call ML prediction model interface
        prediction_result = self.model.predict(battery_data)

        # 2. Pass prediction & telemetry to Battery Safety Agent
        agent_input = {
            "battery_temp": prediction_result.get("max_temp", battery_data.get("ambient_temp", 25.0)),
            "ambient_temp": battery_data.get("ambient_temp", 25.0),
            "voltage": battery_data.get("voltage", 3.7),
            "current": battery_data.get("current", 0.0),
            "is_charging": battery_data.get("current", 0.0) >= 0,
        }
        safety_result = self.safety_agent.analyze(agent_input)

        # 3. Pass prediction & safety output to Recommendation Engine
        combined_prediction_ctx = {**battery_data, **prediction_result}
        recommendation_result = self.recommendation_engine.get_recommendation(
            combined_prediction_ctx,
            safety_result,
        )

        # 4. Assemble and return one combined JSON result
        combined_output = {
            "prediction": prediction_result,
            "safety": safety_result,
            "recommendation": recommendation_result,
        }

        logger.info(
            "Completed processing → temp=%.1f°C safety_level=%s recommendation='%s'",
            prediction_result.get("max_temp", 0.0),
            safety_result.get("safety_level"),
            recommendation_result.get("title"),
        )
        return combined_output

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Legacy route interface wrapper for FastAPI routes compatibility.
        Returns the prediction dictionary portion expected by PredictResponse.
        """
        res = self.process_telemetry(telemetry_data)
        prediction = res["prediction"]
        return {
            "max_temp": prediction.get("max_temp", 25.0),
            "avg_temp": prediction.get("avg_temp", 20.0),
            "temp_distribution": prediction.get("temp_distribution", []),
            "status": prediction.get("status", "success"),
        }


# ── Self-Check Test Suite ─────────────────────────────────────────────────────

if __name__ == "__main__":
    # Test 1: Default Service with Dummy Model
    service = PredictionService()

    sample_battery_data = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic",
    }

    print("\n── PredictionService Pipeline Self-Check ────────────────────────────\n")
    result = service.process_telemetry(sample_battery_data)

    print("Combined Pipeline Output:")
    import json
    print(json.dumps(result, indent=2))

    # Assertions
    assert "prediction" in result, "Missing 'prediction' key"
    assert "safety" in result, "Missing 'safety' key"
    assert "recommendation" in result, "Missing 'recommendation' key"

    assert "max_temp" in result["prediction"]
    assert "safety_level" in result["safety"]
    assert "title" in result["recommendation"]
    print("\n✅ PASS | Default pipeline generated valid combined JSON.")

    # Test 2: Dependency Injection with Swappable Model
    class CustomSwappableModel(BaseThermalModel):
        def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
            return {
                "max_temp": 62.0,  # Critical temp
                "avg_temp": 55.0,
                "temp_distribution": [],
                "status": "custom_model_success",
            }

    custom_service = PredictionService(model=CustomSwappableModel())
    custom_result = custom_service.process_telemetry(sample_battery_data)

    assert custom_result["prediction"]["max_temp"] == 62.0
    assert custom_result["safety"]["safety_level"] == "CRITICAL"
    assert custom_result["recommendation"]["priority"] == "CRITICAL"
    print("✅ PASS | Swapped custom model via Dependency Injection successfully.")

    sys.exit(0)
