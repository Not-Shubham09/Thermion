"""
Thermion — API Route Definitions

Defines RESTful FastAPI endpoints for thermal prediction, safety analysis,
and recommendation generation.

Routes:
  POST /api/v1/predict -> Accepts PredictionRequest, invokes PredictionService, returns CombinedResponse
  POST /api/v1/analysis -> Evaluates battery safety state
  POST /api/v1/recommendation -> Generates mitigation recommendations
  POST /api/v1/health -> Assesses State of Health (SOH)

Owned by: Project Lead (Shubham) — integration wiring.
"""

from fastapi import APIRouter, HTTPException
from backend.models.schemas import (
    PredictionRequest, PredictionResponse,
    SafetyResult, Recommendation, CombinedResponse,
    AnalysisRequest, AnalysisResponse,
    RecommendationRequest, RecommendationResponse,
    HealthRequest, HealthResponse,
)
from backend.services.prediction import PredictionService
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.services.health_agent import BatteryHealthAgent
from backend.utils.logger import logger

router = APIRouter()

# Service singletons — instantiated once at application startup
_prediction_service = PredictionService()
_safety_agent = BatterySafetyAgent()
_recommendation_engine = RecommendationEngine()
_health_agent = BatteryHealthAgent()


@router.post(
    "/predict",
    response_model=CombinedResponse,
    status_code=200,
    tags=["Thermal Intelligence"],
    summary="Predict thermal state and generate autonomous safety & recommendation report",
)
async def predict_temperature(request: PredictionRequest) -> CombinedResponse:
    """
    POST /api/v1/predict

    Receives battery telemetry inputs, validates parameters via PredictionRequest,
    invokes PredictionService to call the ML prediction model, passes prediction to
    the Battery Safety Agent, passes safety output to the Recommendation Engine,
    and returns a unified CombinedResponse JSON.
    """
    try:
        combined_result = _prediction_service.process_telemetry(request.model_dump())
        return combined_result
    except Exception as e:
        logger.error("Error in POST /predict route: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail=f"Prediction processing error: {str(e)}")


@router.post("/analysis", response_model=AnalysisResponse, tags=["Safety Agent"])
async def safety_analysis(request: AnalysisRequest):
    """
    POST /api/v1/analysis
    Battery Safety Agent — evaluates thermal predictions for risk.
    """
    try:
        result = _safety_agent.analyze_thermal_state(
            current_telemetry=request.model_dump(),
            thermal_predictions={"max_temp": request.max_temp},
        )
        return result
    except Exception as e:
        logger.error("Error in POST /analysis route: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/recommendation", response_model=RecommendationResponse, tags=["Recommendation Engine"])
async def get_recommendation(request: RecommendationRequest):
    """
    POST /api/v1/recommendation
    Recommendation Engine — derives control adjustments to mitigate thermal risk.
    """
    try:
        result = _recommendation_engine.generate_mitigation_actions(
            thermal_state=request.model_dump(),
            health_state={},
        )
        return result
    except Exception as e:
        logger.error("Error in POST /recommendation route: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/health", response_model=HealthResponse, tags=["Health Agent"])
async def battery_health(request: HealthRequest):
    """
    POST /api/v1/health
    Battery Health Agent — evaluates state of health (SOH) and remaining useful life.
    """
    try:
        result = _health_agent.evaluate_state_of_health(
            battery_id=request.battery_id,
            cycling_history=[request.model_dump()],
        )
        return result
    except Exception as e:
        logger.error("Error in POST /health route: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
