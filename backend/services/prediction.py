"""
Thermion — Prediction Service

Orchestrates the battery thermal analysis pipeline:
  1. Receives raw telemetry / battery data.
  2. Invokes an ML prediction model via the IThermalModel interface (`predict(features)`).
  3. Passes predictions and telemetry to the Battery Safety Agent via IBatterySafetyAgent.
  4. Passes safety outputs to the Recommendation Engine via IRecommendationEngine.
  5. Assembles and returns one combined JSON response.

Uses Dependency Injection so all components (ML Model, Safety Agent, Recommendation Engine)
can be swapped effortlessly without modifying this service. Implements IPredictionService interface.

Public interface:
    service = PredictionService(model=my_custom_model)
    combined_result = service.process_telemetry(battery_data)

Owner: Gautam (Backend Engineer)
"""

from __future__ import annotations

import sys
from typing import Any, Dict, Optional

from backend.interfaces import (
    IThermalModel,
    IBatterySafetyAgent,
    IRecommendationEngine,
    IPredictionService,
)
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.utils.logger import logger


# ── ML Model Interface & Dummy Implementation ─────────────────────────────────

class BaseThermalModel(IThermalModel):
    """
    Base implementation of IThermalModel interface for all thermal prediction models.
    Any concrete ML model (PyTorch, PINO, surrogate, or mock) must implement `predict(features)`.
    """

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        raise NotImplementedError("Subclasses must implement predict()")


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

class PredictionService(IPredictionService):
    """
    Main prediction pipeline orchestrator implementing IPredictionService.
    Inject any objects adhering to IThermalModel, IBatterySafetyAgent, and IRecommendationEngine.
    """

    def __init__(
        self,
        model: Optional[IThermalModel] = None,
        safety_agent: Optional[IBatterySafetyAgent] = None,
        recommendation_engine: Optional[IRecommendationEngine] = None,
    ) -> None:
        # Dependency Injection using Interface types
        self.model: IThermalModel = model or DummyThermalModel()
        self.safety_agent: IBatterySafetyAgent = safety_agent or BatterySafetyAgent()
        self.recommendation_engine: IRecommendationEngine = (
            recommendation_engine or RecommendationEngine()
        )
        logger.info(
            "PredictionService initialised with model=%s, safety_agent=%s, recommendation_engine=%s",
            self.model.__class__.__name__,
            self.safety_agent.__class__.__name__,
            self.recommendation_engine.__class__.__name__,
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
        logger.info("Processing battery telemetry through interface pipeline: %s", battery_data)

        # 1. Call ML prediction model interface (IThermalModel)
        prediction_result = self.model.predict(battery_data)

        # 2. Pass prediction & telemetry to Battery Safety Agent interface (IBatterySafetyAgent)
        agent_input = {
            "battery_temp": prediction_result.get("max_temp", battery_data.get("ambient_temp", 25.0)),
            "ambient_temp": battery_data.get("ambient_temp", 25.0),
            "voltage": battery_data.get("voltage", 3.7),
            "current": battery_data.get("current", 0.0),
            "is_charging": battery_data.get("current", 0.0) >= 0,
        }
        safety_result = self.safety_agent.analyze(agent_input)

        # 3. Pass prediction & safety output to Recommendation Engine interface (IRecommendationEngine)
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
            "Completed interface processing → temp=%.1f°C safety_level=%s recommendation='%s'",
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
    # Test 1: Default Service with Interfaces
    service: IPredictionService = PredictionService()

    sample_battery_data = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic",
    }

    print("\n── PredictionService Interface Pipeline Self-Check ──────────────────\n")
    result = service.process_telemetry(sample_battery_data)

    assert "prediction" in result, "Missing 'prediction' key"
    assert "safety" in result, "Missing 'safety' key"
    assert "recommendation" in result, "Missing 'recommendation' key"
    print("✅ PASS | Default interface pipeline executed successfully.")

    # Test 2: Mocking every component through IThermalModel, IBatterySafetyAgent, IRecommendationEngine
    class MockModel(IThermalModel):
        def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
            return {"max_temp": 65.0, "avg_temp": 60.0, "status": "mocked"}

    class MockSafetyAgent(IBatterySafetyAgent):
        def analyze(self, data: Dict[str, Any]) -> Dict[str, Any]:
            return {"safety_level": "CRITICAL", "risk_score": 0.95, "reason": "Mock risk", "action": "Mock stop"}

    class MockRecommendationEngine(IRecommendationEngine):
        def get_recommendation(self, pred: Dict[str, Any], safety: Dict[str, Any]) -> Dict[str, str]:
            return {"title": "Mock Action", "description": "Mock desc", "priority": "CRITICAL"}

    mocked_service: IPredictionService = PredictionService(
        model=MockModel(),
        safety_agent=MockSafetyAgent(),
        recommendation_engine=MockRecommendationEngine(),
    )

    mocked_result = mocked_service.process_telemetry(sample_battery_data)

    assert mocked_result["prediction"]["status"] == "mocked"
    assert mocked_result["safety"]["safety_level"] == "CRITICAL"
    assert mocked_result["recommendation"]["title"] == "Mock Action"
    print("✅ PASS | 100% Mocked Interface Dependency Injection verified.")

    sys.exit(0)
