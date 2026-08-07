"""
Backend Pydantic Schemas

Re-exports and extends shared battery data schemas for backend API endpoints.
"""

from shared.schemas.battery import (
    PredictRequest,
    PredictResponse,
    TempGridPoint,
    AnalysisRequest,
    AnalysisResponse,
    RecommendationRequest,
    RecommendationResponse,
    HealthRequest,
    HealthResponse,
)
from shared.schemas.system import (
    ApplicationInfo,
    SystemInfo,
    PyTorchInfo,
    ModelInfo,
    ApiInfo,
    SystemStatusResponse,
)

__all__ = [
    "PredictRequest",
    "PredictResponse",
    "TempGridPoint",
    "AnalysisRequest",
    "AnalysisResponse",
    "RecommendationRequest",
    "RecommendationResponse",
    "HealthRequest",
    "HealthResponse",
    "ApplicationInfo",
    "SystemInfo",
    "PyTorchInfo",
    "ModelInfo",
    "ApiInfo",
    "SystemStatusResponse",
]

