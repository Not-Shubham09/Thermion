"""
Thermion — Pydantic Request & Response Schemas

This file is the API contract between:
  - Backend (Gautam): uses these as FastAPI endpoint type annotations
  - Frontend (Hardik): mirrors these as TypeScript interfaces in frontend/src/types/

⚠️  DO NOT change field names or types without coordinating with both Gautam and Hardik.
    Any change here must also be reflected in frontend/src/types/api.ts

Owned by: Project Lead (Shubham) — shared integration concern.
"""

from pydantic import BaseModel, Field
from typing import List, Literal, Optional


# ── Shared sub-models ────────────────────────────────────────────────────────

class TemperatureNode(BaseModel):
    """A single spatial point and its predicted temperature."""
    x: float = Field(..., description="Normalised x-coordinate [0, 1]")
    y: float = Field(..., description="Normalised y-coordinate [0, 1]")
    z: float = Field(..., description="Normalised z-coordinate [0, 1]")
    temp: float = Field(..., description="Predicted temperature at this node (°C)")


# ── POST /api/v1/predict ─────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    """Telemetry input sent by the frontend to trigger thermal prediction."""
    current: float = Field(..., ge=0, le=500, description="Cell current (A)")
    voltage: float = Field(..., ge=2.5, le=4.5, description="Cell terminal voltage (V)")
    soc: float = Field(..., ge=0.0, le=1.0, description="State of Charge [0, 1]")
    ambient_temp: float = Field(..., ge=-20, le=60, description="Ambient temperature (°C)")
    c_rate: float = Field(..., ge=0, le=10, description="Charge/discharge C-rate")
    battery_type: Literal["cylindrical_18650", "prismatic", "pouch"] = Field(
        ..., description="Cell geometry type"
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
            }
        }


class PredictResponse(BaseModel):
    """Thermal prediction output returned to the frontend."""
    max_temp: float = Field(..., description="Maximum predicted core temperature (°C)")
    avg_temp: float = Field(..., description="Volume-averaged temperature (°C)")
    temp_distribution: List[TemperatureNode] = Field(
        ..., description="Sparse node grid of predicted temperatures"
    )
    status: Literal["success", "error"] = "success"
    inference_time_ms: Optional[float] = Field(None, description="Model inference time (ms)")


# ── POST /api/v1/analysis ────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    """Safety analysis input — typically called right after /predict."""
    max_temp: float = Field(..., description="Maximum temperature from prediction (°C)")
    c_rate: float = Field(..., ge=0, le=10)
    battery_type: Literal["cylindrical_18650", "prismatic", "pouch"]

    class Config:
        json_schema_extra = {
            "example": {"max_temp": 48.2, "c_rate": 3.0, "battery_type": "prismatic"}
        }


class AnalysisResponse(BaseModel):
    """Safety agent output."""
    risk_level: Literal["SAFE", "WARNING", "CRITICAL"]
    safety_status: str = Field(..., description="Human-readable safety summary")
    anomalies: List[str] = Field(
        default_factory=list, description="List of detected anomalies"
    )


# ── POST /api/v1/recommendation ──────────────────────────────────────────────

class RecommendationRequest(BaseModel):
    """Control recommendation input."""
    risk_level: Literal["SAFE", "WARNING", "CRITICAL"]
    current: float = Field(..., ge=0, le=500)
    c_rate: float = Field(..., ge=0, le=10)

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


# ── POST /api/v1/health ──────────────────────────────────────────────────────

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
        ..., ge=0, le=100, description="State of Health percentage (%)"
    )
    internal_resistance_growth: float = Field(
        ..., description="Internal resistance multiplier vs. new cell (1.0 = no growth)"
    )
    remaining_useful_life_cycles: int = Field(
        ..., ge=0, description="Estimated remaining useful cycles before EOL"
    )
