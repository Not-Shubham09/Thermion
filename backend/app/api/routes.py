from fastapi import APIRouter, HTTPException, status
from typing import List, Optional
from datetime import datetime

try:
    from backend.app.models.schemas import (
        TelemetryInput,
        PredictionResponse,
        SafetyAnalysisResponse,
        RecommendationResponse,
        HealthResponse,
        HealthRequest,
        RiskLevel,
        VoxelNode,
        CellGeometry,
    )
    from backend.app.services.prediction_service import PredictionService
    from backend.app.services.battery_agent import BatterySafetyAgent
    from backend.app.services.health_agent import BatteryHealthAgent
    from backend.app.services.recommendation_engine import RecommendationEngine
except ImportError:
    from app.models.schemas import (
        TelemetryInput,
        PredictionResponse,
        SafetyAnalysisResponse,
        RecommendationResponse,
        HealthResponse,
        HealthRequest,
        RiskLevel,
        VoxelNode,
        CellGeometry,
    )
    from app.services.prediction_service import PredictionService
    from app.services.battery_agent import BatterySafetyAgent
    from app.services.health_agent import BatteryHealthAgent
    from app.services.recommendation_engine import RecommendationEngine

router = APIRouter(prefix="/api/v1")

# Initialize services
prediction_service = PredictionService()
safety_agent = BatterySafetyAgent()
health_agent = BatteryHealthAgent()
recommendation_engine = RecommendationEngine()


@router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "thermion-backend"}


@router.post("/predict", response_model=PredictionResponse)
async def predict_temperature(input_data: TelemetryInput):
    try:
        result = prediction_service.predict(input_data)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )


@router.post("/analysis", response_model=SafetyAnalysisResponse)
async def safety_analysis(input_data: TelemetryInput):
    try:
        # First get prediction
        prediction = prediction_service.predict(input_data)
        
        # Convert prediction to dict for safety agent
        pred_dict = {
            "max_temp": prediction.max_temp,
            "core_temp": prediction.core_temp,
            "surface_temp": prediction.surface_temp,
            "avg_temp": prediction.avg_temp,
            "temp_distribution": [{"x": n.x, "y": n.y, "z": n.z, "temp": n.temp} for n in prediction.temp_distribution]
        }
        
        # Get safety analysis
        telemetry_dict = {
            "current": input_data.current,
            "voltage": input_data.voltage,
            "soc": input_data.soc,
            "c_rate": input_data.c_rate,
            "battery_type": input_data.battery_type.value,
            "ambient_temp": input_data.ambient_temp
        }
        
        result = safety_agent.analyze(telemetry_dict, pred_dict)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Safety analysis failed: {str(e)}"
        )


@router.post("/recommendation", response_model=RecommendationResponse)
async def get_recommendation(input_data: TelemetryInput):
    try:
        # Get prediction and safety analysis
        prediction = prediction_service.predict(input_data)
        
        pred_dict = {
            "max_temp": prediction.max_temp,
            "core_temp": prediction.core_temp,
            "surface_temp": prediction.surface_temp,
        }
        
        telemetry_dict = {
            "current": input_data.current,
            "voltage": input_data.voltage,
            "soc": input_data.soc,
            "c_rate": input_data.c_rate,
            "battery_type": input_data.battery_type.value,
            "ambient_temp": input_data.ambient_temp
        }
        
        safety_result = safety_agent.analyze(telemetry_dict, pred_dict)
        health_result = health_agent.evaluate()
        
        result = recommendation_engine.generate(safety_result, health_result)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Recommendation generation failed: {str(e)}"
        )


@router.post("/health", response_model=HealthResponse)
async def get_health(request: HealthRequest):
    try:
        result = health_agent.evaluate(
            battery_id=request.battery_id,
            cycle_count=request.cumulative_cycles,
            avg_temp=request.average_operating_temp
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Health evaluation failed: {str(e)}"
        )