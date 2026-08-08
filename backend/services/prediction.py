"""
Thermion — Unified Prediction Service

Merges Gautam's physics-informed spatial thermal solver with Shubham's
SOLID Dependency Injection pipeline:

  Gautam:
    - GeometryMeshCache for 3D spatial grid computation
    - Physics-based PINN solver (PyTorch model or fallback equations)
    - predict_temperature() — direct spatial grid output

  Shubham:
    - IThermalModel / IBatterySafetyAgent / IRecommendationEngine interfaces
    - process_telemetry() — end-to-end pipeline returning CombinedResponse
    - DummyThermalModel for fallback / testing
    - IPredictionService interface compliance

Public interfaces:
    svc = PredictionService()
    combined = svc.process_telemetry(battery_data)  # Shubham's /predict
    temps    = svc.predict_temperature(telemetry)   # Gautam's /predict (PredictResponse)

Owner: Gautam (physics engine) + Shubham (integration lead)
"""

from __future__ import annotations

import os
import sys
import time
from typing import Any, Dict, List, Optional

from backend.interfaces import (
    IThermalModel,
    IBatterySafetyAgent,
    IRecommendationEngine,
    IPredictionService,
)
from backend.services.cache import GeometryMeshCache
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.utils.logger import get_logger, logger as _logger

_svc_logger = get_logger(__name__)

# Try importing ThermionAIService
try:
    from ai.service.thermion_ai_service import ThermionAIService
    AI_SERVICE_AVAILABLE = True
except Exception as _ai_err:
    AI_SERVICE_AVAILABLE = False
    _svc_logger.warning(f"ThermionAIService import unavailable: {_ai_err}")

# Check PyTorch availability
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    _svc_logger.warning("PyTorch is not installed. Physics-informed spatial solver fallback will be used.")


# ── ML Model Interface & Implementations ─────────────────────────────────────

class BaseThermalModel(IThermalModel):
    """
    Base implementation of IThermalModel interface for all thermal prediction models.
    Any concrete ML model (PyTorch, PINO, surrogate, or mock) must implement `predict(features)`.
    """

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        raise NotImplementedError("Subclasses must implement predict()")


class GautamPhysicsThermalModel(BaseThermalModel):
    """
    Gautam's physics-informed spatial thermal solver.
    Uses PyTorch model if available, else falls back to PINN equations.
    Produces a full 3D spatial grid from GeometryMeshCache.
    """
    _mesh_cache = GeometryMeshCache()

    def __init__(self, model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"):
        self.model_path = model_path
        self._torch_model = None
        self.model_loaded: bool = False
        self.model_loading_time_ms: float = 0.0
        self.ai_service = None
        self._load_torch_model()

    def _load_torch_model(self) -> None:
        """Load PyTorch checkpoint once via ThermionAIService; fall through to physics solver on failure."""
        if self.model_loaded:
            return
        start = time.perf_counter()
        if TORCH_AVAILABLE and AI_SERVICE_AVAILABLE and os.path.exists(self.model_path):
            try:
                _svc_logger.info(f"Loading Thermion AI Service model from {self.model_path}")
                self.ai_service = ThermionAIService(model_path=self.model_path)
                if self.ai_service.temp_model is not None:
                    self.model_loaded = True
                    _svc_logger.info("Thermion AI Service PyTorch model successfully loaded.")
                else:
                    self.model_loaded = False
            except Exception as e:
                _svc_logger.warning(f"Could not load PyTorch checkpoint: {e}. Using PINN physics solver fallback.")
                self.ai_service = None
                self.model_loaded = False
        else:
            _svc_logger.info(f"PyTorch checkpoint not found at '{self.model_path}'. Active mode: PINN Physics Thermal Solver.")
            self.ai_service = None
            self.model_loaded = False
        self.model_loading_time_ms = round((time.perf_counter() - start) * 1000, 2)

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """Runs spatial grid prediction via PyTorch model or physics equations."""
        start_time = time.perf_counter()

        current = float(features.get("current", 4.5))
        voltage = float(features.get("voltage", 3.82))
        soc = float(features.get("soc", 0.90))
        ambient_temp = float(features.get("ambient_temp", 25.0))
        c_rate = float(features.get("c_rate", 3.0))
        battery_type = str(features.get("battery_type", "prismatic")).lower().strip()

        _svc_logger.info(f"Executing temperature prediction pass (Form factor: {battery_type}, C-rate: {c_rate}C)")

        if self.model_loaded and self.ai_service is not None:
            try:
                ai_output = self.ai_service.predict_battery_state({
                    "current": current,
                    "voltage": voltage,
                    "ambient_temperature": ambient_temp,
                    "soc": soc,
                })
                predicted_temp = float(ai_output.get("max_temp", ambient_temp + 10.0))
                delta_t = max(0.0, predicted_temp - ambient_temp)
            except Exception as e:
                _svc_logger.error(f"Inference error: {e}. Falling back to physics equations.")
                delta_t = c_rate * 6.2 + (current / 2.0) * 1.8 + (1.0 - soc) * 2.5
        else:
            # PINN Physics-Informed Thermal Solver
            internal_resistance = 0.015 + 0.02 * (1.0 - soc) + 0.005 * c_rate
            q_joule = (current ** 2) * internal_resistance
            delta_t = (q_joule * 1.4) + (c_rate * 5.8) + ((1.0 - soc) * 2.2)

        nodes = self._mesh_cache.get_mesh(battery_type)
        temp_distribution: List[Dict[str, float]] = []
        total_temp = 0.0
        max_t = ambient_temp

        for node in nodes:
            point_temp = ambient_temp + delta_t * max(0.1, node.spatial_factor + node.tab_effect)
            point_temp = round(point_temp, 1)
            if point_temp > max_t:
                max_t = point_temp
            total_temp += point_temp
            temp_distribution.append({"x": node.x, "y": node.y, "z": node.z, "temp": point_temp})

        avg_t = round(total_temp / len(temp_distribution), 1) if temp_distribution else ambient_temp
        self.last_prediction_time_ms = round((time.perf_counter() - start_time) * 1000, 2)

        return {
            "max_temp": max_t,
            "avg_temp": avg_t,
            "temp_distribution": temp_distribution,
            "status": "success",
            "provenance": {
                "predicted_temperature": "DIRECT_AI_OUTPUT",
                "temperature_distribution": "ANALYTICAL_SPATIAL_PROJECTION",
                "max_temp": "DERIVED_FROM_SPATIAL_FIELD",
                "avg_temp": "DERIVED_FROM_SPATIAL_FIELD",
            }
        }

    def get_performance_metrics(self) -> Dict[str, Any]:
        cache_stats = self._mesh_cache.get_stats()
        return {
            "model_loaded": self.model_loaded,
            "model_loading_time_ms": self.model_loading_time_ms,
            "last_prediction_time_ms": self.last_prediction_time_ms,
            "cache_hit_count": cache_stats["hit_count"],
            "cache_miss_count": cache_stats["miss_count"],
        }


class DummyThermalModel(BaseThermalModel):
    """
    Shubham's lightweight dummy — used in unit tests and DI override scenarios.
    Produces a small sparse 3D grid (no mesh cache needed).
    """

    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        current = float(features.get("current", 4.5))
        voltage = float(features.get("voltage", 3.8))
        ambient = float(features.get("ambient_temp", 25.0))
        c_rate = float(features.get("c_rate", 1.0))

        temp_rise = (current * 0.8) + (c_rate * 4.5) + (max(0.0, voltage - 3.2) * 3.0)
        max_temp = round(ambient + temp_rise, 1)
        avg_temp = round(max_temp - 4.5, 1)

        temp_distribution = [
            {"x": 0.0, "y": 0.0, "z": 0.0, "temp": round(ambient + 2.0, 1)},
            {"x": 0.5, "y": 0.5, "z": 0.5, "temp": avg_temp},
            {"x": 0.5, "y": 0.5, "z": 1.0, "temp": max_temp},
            {"x": 1.0, "y": 1.0, "z": 1.0, "temp": round(ambient + 4.0, 1)},
        ]

        _logger.debug("DummyThermalModel predicted max_temp=%.1f°C", max_temp)
        return {
            "max_temp": max_temp,
            "avg_temp": avg_temp,
            "temp_distribution": temp_distribution,
            "status": "success",
        }


# ── Prediction Service (unified) ──────────────────────────────────────────────

class PredictionService(IPredictionService):
    """
    Unified Prediction Pipeline implementing IPredictionService.

    Defaults to GautamPhysicsThermalModel (full 3D spatial solver + PyTorch).
    Accepts DI overrides for any of the three component interfaces (for testing).
    """

    def __init__(
        self,
        model: Optional[IThermalModel] = None,
        safety_agent: Optional[IBatterySafetyAgent] = None,
        recommendation_engine: Optional[IRecommendationEngine] = None,
        model_path: str = "ai/pretrained_models/thermal_pino_latest.pt",
    ) -> None:
        # Default to Gautam's physics solver; allow DI override (Shubham's DI pattern)
        self.model: IThermalModel = model or GautamPhysicsThermalModel(model_path=model_path)
        self.safety_agent: IBatterySafetyAgent = safety_agent or BatterySafetyAgent()
        self.recommendation_engine: IRecommendationEngine = (
            recommendation_engine or RecommendationEngine()
        )
        _svc_logger.info(
            "PredictionService initialised with model=%s, safety_agent=%s, recommendation_engine=%s",
            self.model.__class__.__name__,
            self.safety_agent.__class__.__name__,
            self.recommendation_engine.__class__.__name__,
        )

    # ── Shubham's CombinedResponse pipeline ──────────────────────────────────

    def process_telemetry(self, battery_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes the end-to-end analysis pipeline.
        Returns: {"prediction": {...}, "safety": {...}, "recommendation": {...}}
        Used by Shubham's POST /api/v1/predict → CombinedResponse.
        """
        _svc_logger.info("Processing battery telemetry through interface pipeline: %s", battery_data)

        prediction_result = self.model.predict(battery_data)

        agent_input = {
            "battery_temp": prediction_result.get("max_temp", battery_data.get("ambient_temp", 25.0)),
            "ambient_temp": battery_data.get("ambient_temp", 25.0),
            "voltage": battery_data.get("voltage", 3.7),
            "current": battery_data.get("current", 0.0),
            "is_charging": battery_data.get("current", 0.0) >= 0,
        }
        safety_result = self.safety_agent.analyze(agent_input)

        combined_prediction_ctx = {**battery_data, **prediction_result}
        recommendation_result = self.recommendation_engine.get_recommendation(
            combined_prediction_ctx,
            safety_result,
        )

        combined_output = {
            "prediction": prediction_result,
            "safety": safety_result,
            "recommendation": recommendation_result,
        }

        _svc_logger.info(
            "Completed interface processing → temp=%.1f°C safety_level=%s recommendation='%s'",
            prediction_result.get("max_temp", 0.0),
            safety_result.get("safety_level"),
            recommendation_result.get("title"),
        )
        return combined_output

    # ── Gautam's direct PredictResponse adapter ──────────────────────────────

    def predict_temperature(self, telemetry_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Returns just the prediction dict expected by PredictResponse schema.
        Used by Gautam's POST /api/v1/predict → PredictResponse.
        Also serves as the legacy compatibility wrapper.
        """
        res = self.process_telemetry(telemetry_data)
        prediction = res["prediction"]
        return {
            "max_temp": prediction.get("max_temp", 25.0),
            "avg_temp": prediction.get("avg_temp", 20.0),
            "temp_distribution": prediction.get("temp_distribution", []),
            "status": prediction.get("status", "success"),
        }

    def get_performance_metrics(self) -> Dict[str, Any]:
        """Exposes performance metrics if underlying model supports it."""
        if hasattr(self.model, "get_performance_metrics"):
            return self.model.get_performance_metrics()
        return {"model_type": self.model.__class__.__name__}


# ── Self-Check ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    service: IPredictionService = PredictionService()

    sample_battery_data = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic",
    }

    print("\n── PredictionService Unified Self-Check ────────────────────────────\n")
    result = service.process_telemetry(sample_battery_data)

    assert "prediction" in result, "Missing 'prediction' key"
    assert "safety" in result, "Missing 'safety' key"
    assert "recommendation" in result, "Missing 'recommendation' key"
    print("✅ PASS | Default interface pipeline executed successfully.")
    print(f"   max_temp={result['prediction']['max_temp']}°C  safety={result['safety']['safety_level']}")

    # Test predict_temperature (Gautam's route adapter)
    pred_only = service.predict_temperature(sample_battery_data)
    assert "max_temp" in pred_only and "temp_distribution" in pred_only
    print("✅ PASS | predict_temperature() returns PredictResponse-compatible dict.")

    sys.exit(0)
