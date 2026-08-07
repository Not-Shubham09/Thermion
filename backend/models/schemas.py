"""
Thermion — Pydantic Request & Response Schemas

This file is the single source of truth for backend API data contracts.
It defines strict, validated Pydantic models for:
  - PredictionRequest / PredictionResponse
  - SafetyResult
  - Recommendation
  - CombinedResponse
  - AnalysisRequest / AnalysisResponse (legacy/extended)
  - RecommendationRequest / RecommendationResponse (legacy/extended)
  - HealthRequest / HealthResponse

⚠️  DO NOT change field names or types without coordinating with both Gautam and Hardik.
    Any change here must also be reflected in shared/schemas/api.ts

Owned by: Project Lead (Shubham) — shared integration concern.
"""

from pydantic import BaseModel, Field
from typing import List, Literal, Optional


# ── Shared Sub-Models ─────────────────────────────────────────────────────────

class TemperatureNode(BaseModel):
    """A single spatial point and its predicted temperature."""
    x: float = Field(..., ge=0.0, le=1.0, description="Normalised x-coordinate [0, 1]")
    y: float = Field(..., ge=0.0, le=1.0, description="Normalised y-coordinate [0, 1]")
    z: float = Field(..., ge=0.0, le=1.0, description="Normalised z-coordinate [0, 1]")
    temp: float = Field(..., description="Predicted temperature at this node (°C)")

    class Config:
        json_schema_extra = {
            "example": {"x": 0.5, "y": 0.5, "z": 1.0, "temp": 48.2}
        }


# ── 1. Prediction Models ──────────────────────────────────────────────────────

class PredictionRequest(BaseModel):
    """Telemetry input parameters required for thermal prediction."""
    current: float = Field(..., ge=0.0, le=500.0, description="Cell current in Amperes (A)")
    voltage: float = Field(..., ge=2.0, le=5.0, description="Cell terminal voltage in Volts (V)")
    soc: float = Field(..., ge=0.0, le=1.0, description="State of Charge normalized [0.0 - 1.0]")
    ambient_temp: float = Field(..., ge=-40.0, le=85.0, description="Ambient temperature (°C)")
    c_rate: float = Field(..., ge=0.0, le=20.0, description="Charge/discharge C-rate")
    battery_type: Literal["cylindrical_18650", "prismatic", "pouch"] = Field(
        default="prismatic", description="Cell geometry type"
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


class PredictionResponse(BaseModel):
    """Output structure returned by the ML thermal prediction model."""
    max_temp: float = Field(..., description="Maximum predicted core temperature (°C)")
    avg_temp: float = Field(..., description="Volume-averaged temperature (°C)")
    temp_distribution: List[TemperatureNode] = Field(
        default_factory=list, description="Spatial node grid of predicted temperatures"
    )
    status: Literal["success", "error"] = Field(default="success", description="Prediction status flag")
    inference_time_ms: Optional[float] = Field(default=None, description="Model inference time in milliseconds")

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


# Aliases for backwards compatibility with existing route imports
PredictRequest = PredictionRequest
PredictResponse = PredictionResponse


# ── 2. Safety Agent Result ────────────────────────────────────────────────────

class SafetyResult(BaseModel):
    """Output structure from the Battery Safety Agent."""
    safety_level: Literal["NORMAL", "WARNING", "CRITICAL"] = Field(
        ..., description="Safety classification level"
    )
    risk_score: float = Field(
        ..., ge=0.0, le=1.0, description="Normalized composite risk score [0.0 - 1.0]"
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


# ── 4. Combined Response ─────────────────────────────────────────────────────

class CombinedResponse(BaseModel):
    """Comprehensive single JSON response combining Prediction, Safety, and Recommendation results."""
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


# ── Legacy / Extended API Endpoint Schemas ────────────────────────────────────

class AnalysisRequest(BaseModel):
    """Safety analysis input — typically called right after /predict."""
    max_temp: float = Field(..., description="Maximum temperature from prediction (°C)")
    c_rate: float = Field(..., ge=0.0, le=20.0)
    battery_type: Literal["cylindrical_18650", "prismatic", "pouch"]

    class Config:
        json_schema_extra = {
            "example": {"max_temp": 48.2, "c_rate": 3.0, "battery_type": "prismatic"}
        }


class AnalysisResponse(BaseModel):
    """Safety agent output for /analysis endpoint."""
    risk_level: Literal["SAFE", "WARNING", "CRITICAL", "NORMAL"]
    safety_status: str = Field(..., description="Human-readable safety summary")
    anomalies: List[str] = Field(
        default_factory=list, description="List of detected anomalies"
    )


class RecommendationRequest(BaseModel):
    """Control recommendation input."""
    risk_level: Literal["SAFE", "WARNING", "CRITICAL", "NORMAL"]
    current: float = Field(..., ge=0.0, le=500.0)
    c_rate: float = Field(..., ge=0.0, le=20.0)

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
    reasons: List[str] = Field(default_factory=list)
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None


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
    state_of_health_pct: float = Field(
        ..., ge=0.0, le=100.0, description="State of Health percentage (%)"
    )
    internal_resistance_growth: float = Field(
        ..., description="Internal resistance multiplier vs. new cell (1.0 = no growth)"
    )
    remaining_useful_life_cycles: int = Field(
        ..., ge=0, description="Estimated remaining useful cycles before EOL"
    )
