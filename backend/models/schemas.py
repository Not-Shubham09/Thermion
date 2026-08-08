"""
Thermion — Unified Pydantic Request & Response Schemas

Single source of truth for all backend API data contracts.
Merges Gautam's shared-schema re-exports with Shubham's full inline definitions.

Defines:
  - PredictionRequest / PredictionResponse  (Shubham — richer schema)
  - SafetyResult                            (Shubham — used by CombinedResponse)
  - Recommendation                          (Shubham — used by CombinedResponse)
  - CombinedResponse                        (Shubham — POST /predict)
  - AnalysisRequest / AnalysisResponse      (shared)
  - RecommendationRequest/Response          (shared)
  - HealthRequest / HealthResponse          (shared)
  - SystemStatusResponse & friends          (Gautam — shared.schemas.system)

⚠️  DO NOT change field names or types without coordinating with Gautam and Hardik.
    Any change here must also be reflected in shared/schemas/api.ts
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field

# ── Re-export Gautam's system schemas ────────────────────────────────────────
from shared.schemas.system import (
    ApplicationInfo,
    SystemInfo,
    PyTorchInfo,
    ModelInfo,
    ApiInfo,
    SystemStatusResponse,
)


# ── 0. Spatial Temperature Node ───────────────────────────────────────────────

class TemperatureNode(BaseModel):
    """A single voxel node in the 3D spatial temperature grid."""
    x: float
    y: float
    z: float
    temp: float

# Alias for backwards compatibility with Gautam's endpoints
TempGridPoint = TemperatureNode


# ── 1. Prediction Schemas ─────────────────────────────────────────────────────

class PredictionRequest(BaseModel):
    """Battery telemetry input for thermal prediction."""
    current: float = Field(..., description="Current in Amperes (e.g. 4.5)")
    voltage: float = Field(..., description="Cell voltage in Volts (e.g. 3.82)")
    soc: float = Field(..., ge=0.0, le=1.0, description="State of Charge [0.0 – 1.0]")
    ambient_temp: float = Field(25.0, description="Ambient temperature in °C")
    c_rate: float = Field(..., description="Charge/Discharge rate (e.g. 3.0)")
    battery_type: Literal["prismatic", "cylindrical", "18650", "cylindrical_18650", "pouch"] = Field(
        "prismatic", description="Battery form factor: 'prismatic', 'cylindrical', '18650', 'cylindrical_18650', 'pouch'"
    )
    is_charging: Optional[bool] = Field(
        default=None, description="Optional flag indicating if battery is currently charging"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "current": 4.5,
                "voltage": 3.82,
                "soc": 0.90,
                "ambient_temp": 25.0,
                "c_rate": 3.0,
                "battery_type": "prismatic",
                "is_charging": True,
            }
        }


class ProvenanceMetadata(BaseModel):
    """Metadata detailing data origins for scientific transparency."""
    predicted_temperature: str = Field(
        "DIRECT_AI_OUTPUT",
        description="Scalar surface temperature prediction from PyTorch BatteryTemperatureGRU model"
    )
    temperature_distribution: str = Field(
        "ANALYTICAL_SPATIAL_PROJECTION",
        description="Analytical exponential spatial decay projection across 75 static (x,y,z) nodes"
    )
    max_temp: str = Field(
        "DERIVED_FROM_SPATIAL_FIELD",
        description="Maximum hotspot value derived from projected 75-node spatial grid"
    )
    avg_temp: str = Field(
        "DERIVED_FROM_SPATIAL_FIELD",
        description="Volume-averaged spatial mean derived from projected 75-node spatial grid"
    )


class PredictionResponse(BaseModel):
    """Output structure returned by the ML thermal prediction model."""
    max_temp: float = Field(..., description="Maximum predicted core temperature (°C)")
    avg_temp: float = Field(..., description="Volume-averaged temperature (°C)")
    temp_distribution: List[TemperatureNode] = Field(
        default_factory=list, description="Spatial node grid of predicted temperatures"
    )
    status: Literal["success", "error"] = Field(default="success", description="Prediction status flag")
    inference_time_ms: Optional[float] = Field(default=None, description="Model inference time in milliseconds")
    provenance: Optional[ProvenanceMetadata] = Field(
        default_factory=ProvenanceMetadata,
        description="Scientific data provenance metadata describing direct AI vs derived values"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "max_temp": 44.0,
                "avg_temp": 39.5,
                "temp_distribution": [
                    {"x": 0.0, "y": 0.0, "z": 0.0, "temp": 27.0},
                    {"x": 0.5, "y": 0.5, "z": 1.0, "temp": 44.0}
                ],
                "status": "success",
                "inference_time_ms": 12.4
            }
        }


# Aliases for backwards compatibility
PredictRequest = PredictionRequest
PredictResponse = PredictionResponse


# ── 2. Safety Agent Result ────────────────────────────────────────────────────

class SafetyResult(BaseModel):
    """Output structure from the Battery Safety Agent."""
    safety_level: Literal["NORMAL", "WARNING", "CRITICAL"] = Field(
        ..., description="Safety classification level"
    )
    risk_score: float = Field(
        ..., ge=0.0, le=1.0, description="Normalized composite risk score [0.0 – 1.0]"
    )
    reason: str = Field(..., description="Human-readable safety diagnostic reasoning")
    action: str = Field(..., description="Recommended immediate corrective safety action")

    class Config:
        json_schema_extra = {
            "example": {
                "safety_level": "NORMAL",
                "risk_score": 0.135,
                "reason": "All parameters within safe operating bounds.",
                "action": "No action required. Continue normal operation."
            }
        }


# ── 3. Recommendation Result ──────────────────────────────────────────────────

class Recommendation(BaseModel):
    """Human-readable recommendation output from the Recommendation Engine."""
    title: str = Field(..., description="Short summary title of recommendation")
    description: str = Field(..., description="Detailed actionable instruction")
    priority: Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"] = Field(
        ..., description="Priority severity level"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Reduce charging speed.",
                "description": "High charging current / C-rate (>2.0C) is causing rapid internal thermal buildup.",
                "priority": "HIGH"
            }
        }


# ── 4. Combined Response (Shubham's POST /predict) ───────────────────────────

class CombinedResponse(BaseModel):
    """Comprehensive single JSON response combining Prediction, Safety, and Recommendation."""
    prediction: PredictionResponse = Field(..., description="ML thermal prediction output")
    safety: SafetyResult = Field(..., description="Battery Safety Agent evaluation result")
    recommendation: Recommendation = Field(..., description="Recommendation Engine advice")

    class Config:
        json_schema_extra = {
            "example": {
                "prediction": {
                    "max_temp": 44.0,
                    "avg_temp": 39.5,
                    "temp_distribution": [],
                    "status": "success"
                },
                "safety": {
                    "safety_level": "NORMAL",
                    "risk_score": 0.135,
                    "reason": "All parameters within safe operating bounds.",
                    "action": "No action required. Continue normal operation."
                },
                "recommendation": {
                    "title": "Reduce charging speed.",
                    "description": "High charging current / C-rate (>2.0C) is causing rapid internal thermal buildup.",
                    "priority": "HIGH"
                }
            }
        }


# ── 5. Legacy / Extended API Endpoint Schemas ─────────────────────────────────

class AnalysisRequest(BaseModel):
    """Safety analysis input — typically called right after /predict."""
    max_temp: float = Field(..., description="Maximum temperature from prediction (°C)")
    c_rate: float = Field(..., ge=0.0, le=20.0)
    battery_type: str = Field("prismatic", description="Battery form factor")

    class Config:
        json_schema_extra = {
            "example": {"max_temp": 48.2, "c_rate": 3.0, "battery_type": "prismatic"}
        }


class AnalysisResponse(BaseModel):
    """Safety agent output for /analysis endpoint."""
    risk_level: str = Field(..., description="SAFE, WARNING, CRITICAL, or NORMAL")
    safety_status: str = Field(..., description="Human-readable safety summary")
    anomalies: List[str] = Field(default_factory=list, description="List of detected anomalies")
    safety_report_markdown: Optional[str] = None
    status: str = "success"


class RecommendationRequest(BaseModel):
    """Control recommendation input."""
    risk_level: str = Field(..., description="Risk level string: SAFE, WARNING, CRITICAL, NORMAL")
    current: float = Field(..., description="Current in Amperes")
    c_rate: float = Field(..., description="Operating C-rate")

    class Config:
        json_schema_extra = {
            "example": {"risk_level": "WARNING", "current": 4.5, "c_rate": 3.0}
        }


class RecommendationResponse(BaseModel):
    """Recommended control actions from the Recommendation Engine."""
    recommended_c_rate: float = Field(..., description="Safe C-rate ceiling (C)")
    cooling_action: str = Field(..., description="Cooling system instruction")
    estimated_temp_decrease: float = Field(
        ..., description="Estimated temperature reduction if action is applied (°C)"
    )
    recommended_c_rate_limit: Optional[float] = None
    target_cooling_coeff_h: Optional[float] = None
    reasons: List[str] = Field(default_factory=list)
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: str = "success"


class HealthRequest(BaseModel):
    """State of Health evaluation input."""
    battery_id: str = Field(..., description="Unique cell or pack identifier")
    cumulative_cycles: int = Field(..., ge=0, description="Total completed charge cycles")
    average_operating_temp: float = Field(
        ..., description="Mean temperature during operation history (°C)"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "battery_id": "cell_18650_001",
                "cumulative_cycles": 450,
                "average_operating_temp": 42.5,
            }
        }


class HealthResponse(BaseModel):
    """Battery health assessment from the Health Agent."""
    battery_id: Optional[str] = None
    state_of_health_pct: float = Field(
        ..., ge=0.0, le=100.0, description="State of Health percentage (%)"
    )
    internal_resistance_growth: float = Field(
        ..., description="Internal resistance multiplier vs. new cell (1.0 = no growth)"
    )
    internal_resistance_multiplier: Optional[float] = None
    remaining_useful_life_cycles: int = Field(
        ..., ge=0, description="Estimated remaining useful cycles before EOL"
    )
    status: str = "success"


__all__ = [
    # Prediction
    "PredictionRequest", "PredictRequest",
    "PredictionResponse", "PredictResponse",
    "TemperatureNode", "TempGridPoint",
    # Safety & Recommendation
    "SafetyResult", "Recommendation", "CombinedResponse",
    # Legacy endpoints
    "AnalysisRequest", "AnalysisResponse",
    "RecommendationRequest", "RecommendationResponse",
    "HealthRequest", "HealthResponse",
    # Alert Acknowledgements
    "AlertAcknowledgeRequest", "AlertAcknowledgementRecord",
    # System (Gautam)
    "ApplicationInfo", "SystemInfo", "PyTorchInfo", "ModelInfo", "ApiInfo", "SystemStatusResponse",
]


# ── 6. Alert Acknowledgement Schemas ──────────────────────────────────────────

class AlertAcknowledgeRequest(BaseModel):
    """Payload for acknowledging a thermal, degradation, or RUL warning."""
    alert_id: str = Field(..., min_length=1, description="Unique alert identifier e.g. alt_001, warn_deg_01")
    battery_id: Optional[str] = Field("cell_18650_001", description="Associated battery cell/record ID")
    warning_type: Optional[str] = Field("THERMAL_RISK", description="Type of warning: THERMAL_RISK, DEGRADATION, RUL_WARNING")
    technician_note: Optional[str] = Field("", description="User or technician inspection note")
    technician_name: Optional[str] = Field("Lead Technician", description="Name of acknowledging technician or user")

    class Config:
        json_schema_extra = {
            "example": {
                "alert_id": "alt_001",
                "battery_id": "cell_18650_001",
                "warning_type": "THERMAL_RISK",
                "technician_note": "Inspected battery cell; active cooling verified.",
                "technician_name": "Lead Technician"
            }
        }


class AlertAcknowledgementRecord(BaseModel):
    """Acknowledgement record details returned by backend API."""
    alert_id: str
    battery_id: Optional[str] = "cell_18650_001"
    warning_type: str = "THERMAL_RISK"
    status: Literal["ACKNOWLEDGED", "UNACKNOWLEDGED"] = "ACKNOWLEDGED"
    technician_note: Optional[str] = ""
    technician_name: Optional[str] = "Lead Technician"
    acknowledged_at: str
    status_code: str = "success"

