"""
Thermion — API Route Definitions

Wires all four endpoints to their service implementations.
Gautam fills in the service calls inside each function body.
Route signatures, paths, and response models are fixed by
the API contract in PROJECT_CONTEXT.md Section 11.

Owned by: Project Lead (Shubham) — integration wiring.
"""

from fastapi import APIRouter, HTTPException
from backend.models.schemas import (
    PredictRequest, PredictResponse,
    AnalysisRequest, AnalysisResponse,
    RecommendationRequest, RecommendationResponse,
    HealthRequest, HealthResponse,
)
from backend.services.prediction import PredictionService
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.services.health_agent import BatteryHealthAgent

router = APIRouter()

# Service singletons — instantiated once at startup
_prediction_service = PredictionService()
_safety_agent = BatterySafetyAgent()
_recommendation_engine = RecommendationEngine()
_health_agent = BatteryHealthAgent()


@router.post("/predict", response_model=PredictResponse, tags=["AI Inference"])
async def predict_temperature(request: PredictRequest):
    """
    Run PINN/PINO thermal prediction on telemetry inputs.
    Returns a 3D temperature distribution and max/avg values.
    """
    try:
        result = _prediction_service.predict_temperature(request.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analysis", response_model=AnalysisResponse, tags=["Safety Agent"])
async def safety_analysis(request: AnalysisRequest):
    """
    Battery Safety Agent — evaluates thermal predictions for risk.
    Returns risk level (SAFE / WARNING / CRITICAL) and anomaly list.
    """
    try:
        result = _safety_agent.analyze_thermal_state(
            current_telemetry=request.model_dump(),
            thermal_predictions={"max_temp": request.max_temp},
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/recommendation", response_model=RecommendationResponse, tags=["Recommendation Engine"])
async def get_recommendation(request: RecommendationRequest):
    """
    Recommendation Engine — derives control adjustments to mitigate thermal risk.
    Returns C-rate ceiling and cooling actions.
    """
    try:
        result = _recommendation_engine.generate_mitigation_actions(
            thermal_state=request.model_dump(),
            health_state={},
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/health", response_model=HealthResponse, tags=["Health Agent"])
async def battery_health(request: HealthRequest):
    """
    Battery Health Agent — evaluates state of health (SOH) and remaining useful life.
    """
    try:
        result = _health_agent.evaluate_state_of_health(
            battery_id=request.battery_id,
            cycling_history=[request.model_dump()],
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
