"""
FastAPI V1 Endpoints Router

Defines REST API routes for model temperature prediction, battery safety agent analysis,
control recommendations, and state-of-health degradation forecasting.
"""

from fastapi import APIRouter, HTTPException, status, Request

from backend.models.schemas import (
    PredictRequest,
    PredictResponse,
    AnalysisRequest,
    AnalysisResponse,
    RecommendationRequest,
    RecommendationResponse,
    HealthRequest,
    HealthResponse,
    SystemStatusResponse,
    AlertAcknowledgeRequest,
    AlertAcknowledgementRecord,
)
from backend.services.prediction import PredictionService
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.services.health_agent import BatteryHealthAgent
from backend.services.system_status import SystemStatusService
from backend.services.alert_acknowledgement import ack_service
from backend.utils.physics_validation import PhysicsValidator
from backend.utils.exceptions import ThermionBaseException

router = APIRouter()

# Instantiate service singletons
prediction_service = PredictionService()
safety_agent = BatterySafetyAgent()
recommendation_engine = RecommendationEngine()
health_agent = BatteryHealthAgent()
system_status_service = SystemStatusService()


@router.post(
    "/predict",
    response_model=PredictResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict 3D Cell Spatial Temperatures",
    description="Loads trained model and solves spatial heat distribution for given battery telemetry parameters."
)
def predict_temperature(payload: PredictRequest) -> PredictResponse:
    try:
        telemetry = payload.model_dump()
        # Enforce physical battery boundary limits prior to inference
        PhysicsValidator.validate_predict_telemetry(telemetry)
        result = prediction_service.predict_temperature(telemetry)
        return PredictResponse(**result)
    except ThermionBaseException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction error: {str(e)}"
        )



@router.post(
    "/analysis",
    response_model=AnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Battery Safety Agent Analysis",
    description="Evaluates maximum temperature and C-rate to detect hotspot anomalies and safety risk levels."
)
def analyze_safety(payload: AnalysisRequest) -> AnalysisResponse:
    try:
        telemetry = payload.model_dump()
        result = safety_agent.analyze_thermal_state(current_telemetry=telemetry, thermal_predictions=telemetry)
        return AnalysisResponse(**result)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Safety analysis error: {str(e)}"
        )


@router.post(
    "/recommendation",
    response_model=RecommendationResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate Control Recommendations",
    description="Recommends dynamic C-rate caps and active cooling parameters based on thermal risk level."
)
def generate_recommendation(payload: RecommendationRequest) -> RecommendationResponse:
    try:
        result = recommendation_engine.generate_mitigation_actions(thermal_state=payload.model_dump())
        return RecommendationResponse(**result)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Recommendation error: {str(e)}"
        )


@router.post(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Evaluate Battery State of Health (SOH)",
    description="Calculates capacity fade percentage, resistance growth multiplier, and remaining useful life cycles."
)
def evaluate_health(payload: HealthRequest) -> HealthResponse:
    try:
        result = health_agent.evaluate_state_of_health(
            battery_id=payload.battery_id,
            cumulative_cycles=payload.cumulative_cycles,
            average_operating_temp=payload.average_operating_temp
        )
        return HealthResponse(**result)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Health analysis error: {str(e)}"
        )


@router.get(
    "/system/status",
    response_model=SystemStatusResponse,
    status_code=status.HTTP_200_OK,
    summary="System Diagnostics & Runtime Status",
    description="Returns detailed runtime diagnostics including PyTorch state, hardware memory, uptime, and route counts."
)
def get_system_status(request: Request) -> SystemStatusResponse:
    try:
        is_loaded = getattr(prediction_service, "model", None) is not None
        result = system_status_service.get_system_status(
            app=request.app,
            model_loaded=is_loaded
        )
        return SystemStatusResponse(**result)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"System status diagnostic error: {str(e)}"
        )


# ── Vehicle Connectivity Endpoints ──────────────────────────────────────────

from backend.services.vehicle_connection import vehicle_manager

@router.get(
    "/vehicle/status",
    status_code=status.HTTP_200_OK,
    summary="Get Vehicle Connection Status & VIN",
    description="Returns active vehicle telemetry source, VIN, signal strength, and hardware readiness."
)
def get_vehicle_connection_status():
    return vehicle_manager.get_vehicle_status()


@router.post(
    "/vehicle/connect",
    status_code=status.HTTP_200_OK,
    summary="Connect Vehicle Data Source",
    description="Switches active data source to SIMULATION, MANUAL, CSV, or BLUETOOTH_OBD2."
)
def connect_vehicle_source(payload: dict):
    try:
        conn_type = payload.get("connection_type", "SIMULATION")
        data_payload = payload.get("payload", {})
        return vehicle_manager.set_connection_type(conn_type, data_payload)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Vehicle connection error: {str(e)}"
        )


@router.get(
    "/vehicle/stream",
    status_code=status.HTTP_200_OK,
    summary="Stream Vehicle Telemetry Frame",
    description="Fetches the latest telemetry frame from the active vehicle provider."
)
def stream_vehicle_telemetry():
    return vehicle_manager.get_telemetry_frame()


# ── Alert Acknowledgement Endpoints ──────────────────────────────────────────

@router.post(
    "/alerts/acknowledge",
    response_model=AlertAcknowledgementRecord,
    status_code=status.HTTP_200_OK,
    summary="Acknowledge Battery Alert / Warning",
    description="Persists technician or user acknowledgement for thermal risk, degradation, or RUL warnings with optional notes."
)
def acknowledge_alert(payload: AlertAcknowledgeRequest) -> AlertAcknowledgementRecord:
    try:
        clean_id = (payload.alert_id or "").strip()
        if not clean_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Alert ID cannot be empty or blank."
            )
        result = ack_service.acknowledge_alert(
            alert_id=clean_id,
            battery_id=payload.battery_id,
            warning_type=payload.warning_type,
            technician_note=payload.technician_note,
            technician_name=payload.technician_name
        )
        return AlertAcknowledgementRecord(**result)
    except HTTPException:
        raise
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Acknowledgement error: {str(e)}"
        )


@router.get(
    "/alerts/acknowledgements",
    status_code=status.HTTP_200_OK,
    summary="Get All Alert Acknowledgements",
    description="Returns all active battery alert acknowledgement records keyed by alert ID."
)
def get_all_acknowledgements():
    return ack_service.get_all_acknowledgements()


@router.get(
    "/alerts/acknowledgements/{alert_id}",
    response_model=AlertAcknowledgementRecord,
    status_code=status.HTTP_200_OK,
    summary="Get Specific Alert Acknowledgement",
    description="Returns persistent acknowledgement details for a given alert ID or 404 if unacknowledged."
)
def get_acknowledgement(alert_id: str) -> AlertAcknowledgementRecord:
    record = ack_service.get_acknowledgement(alert_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No acknowledgement record found for alert ID '{alert_id}'."
        )
    return AlertAcknowledgementRecord(**record)



