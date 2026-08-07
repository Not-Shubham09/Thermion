"""
Shared Battery Data Schemas

Pydantic data models enforcing the Thermion API contract for API requests and responses.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# 1. Temperature Prediction Schemas
# ---------------------------------------------------------------------------
class PredictRequest(BaseModel):
    current: float = Field(..., description="Current in Amperes (e.g. 4.5)")
    voltage: float = Field(..., description="Cell voltage in Volts (e.g. 3.82)")
    soc: float = Field(..., ge=0.0, le=1.0, description="State of Charge between 0.0 and 1.0")
    ambient_temp: float = Field(25.0, description="Ambient temperature in °C")
    c_rate: float = Field(..., description="Charge/Discharge rate (e.g. 3.0)")
    battery_type: str = Field("prismatic", description="Battery form factor: 'prismatic' or 'cylindrical'")


class TempGridPoint(BaseModel):
    x: float
    y: float
    z: float
    temp: float


class PredictResponse(BaseModel):
    max_temp: float
    avg_temp: float
    temp_distribution: List[TempGridPoint]
    status: str = "success"


# ---------------------------------------------------------------------------
# 2. Battery Safety Analysis Schemas
# ---------------------------------------------------------------------------
class AnalysisRequest(BaseModel):
    max_temp: float = Field(..., description="Maximum temperature detected in °C")
    c_rate: float = Field(..., description="Current operating C-rate")
    battery_type: str = Field("prismatic", description="Battery form factor")


class AnalysisResponse(BaseModel):
    risk_level: str = Field(..., description="SAFE, WARNING, or CRITICAL")
    safety_status: str
    anomalies: List[str]
    safety_report_markdown: Optional[str] = None
    status: str = "success"


# ---------------------------------------------------------------------------
# 3. Control Recommendation Schemas
# ---------------------------------------------------------------------------
class RecommendationRequest(BaseModel):
    risk_level: str = Field(..., description="Risk level string: SAFE, WARNING, CRITICAL")
    current: float = Field(..., description="Current in Amperes")
    c_rate: float = Field(..., description="Operating C-rate")


class RecommendationResponse(BaseModel):
    recommended_c_rate: float
    cooling_action: str
    estimated_temp_decrease: float
    recommended_c_rate_limit: float
    target_cooling_coeff_h: float
    reasons: List[str]
    status: str = "success"


# ---------------------------------------------------------------------------
# 4. State of Health (SOH) Schemas
# ---------------------------------------------------------------------------
class HealthRequest(BaseModel):
    battery_id: str = Field(..., description="Unique battery identifier")
    cumulative_cycles: int = Field(..., ge=0, description="Total cycling count")
    average_operating_temp: float = Field(..., description="Average operating temperature in °C")


class HealthResponse(BaseModel):
    battery_id: str
    state_of_health_pct: float
    internal_resistance_growth: float
    internal_resistance_multiplier: Optional[float] = None
    remaining_useful_life_cycles: int
    status: str = "success"
