from typing import Optional, List
from pydantic import BaseModel, Field
from enum import Enum


class CellGeometry(str, Enum):
    CYLINDRICAL = "18650_cylindrical"
    PRISMATIC = "prismatic"
    POUCH = "pouch"


class RiskLevel(str, Enum):
    SAFE = "SAFE"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class TelemetryInput(BaseModel):
    battery_type: CellGeometry = Field(..., description="Battery cell geometry type")
    ambient_temp: float = Field(..., description="Ambient temperature in Celsius", ge=-40, le=80)
    current: float = Field(..., description="Current in Amperes", ge=0)
    voltage: float = Field(..., description="Voltage in Volts", ge=0)
    soc: float = Field(..., description="State of Charge (0-1)", ge=0, le=1)
    c_rate: float = Field(..., description="C-rate", ge=0)


class VoxelNode(BaseModel):
    x: float
    y: float
    z: float
    temp: float
    is_hotspot: bool = False


class PredictionResponse(BaseModel):
    max_temp: float
    avg_temp: float
    surface_temp: float
    core_temp: float
    temp_distribution: List[VoxelNode]
    status: str = "success"
    timestamp: Optional[str] = None


class SafetyAnalysisResponse(BaseModel):
    risk_level: RiskLevel
    safety_status: str
    anomalies: List[str] = []
    recommended_action: str
    timestamp: Optional[str] = None


class RecommendationResponse(BaseModel):
    recommended_c_rate: float
    cooling_action: str
    estimated_temp_decrease: float
    target_fan_h: float
    active_mitigation: bool


class HealthResponse(BaseModel):
    battery_id: str
    state_of_health_pct: float
    internal_resistance_growth: float
    remaining_useful_life_cycles: int
    capacity_ah: float
    nominal_capacity_ah: float
    average_operating_temp: float
    cumulative_cycles: int


class HealthRequest(BaseModel):
    battery_id: str = "cell_18650_001"
    cumulative_cycles: int = 450
    average_operating_temp: float = 38.5