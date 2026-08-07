"""
API v1 Main Router

Aggregates all version 1 API routers for Thermion backend services.
Future endpoint routers (prediction, safety agent, health, recommendations) will be attached here.
"""

from fastapi import APIRouter

api_v1_router = APIRouter()

# Future endpoints will be registered here:
# api_v1_router.include_router(predict_router, prefix="/predict", tags=["Prediction"])
# api_v1_router.include_router(analysis_router, prefix="/analysis", tags=["Safety Agent"])
# api_v1_router.include_router(recommendation_router, prefix="/recommendation", tags=["Recommendations"])
# api_v1_router.include_router(health_router, prefix="/health", tags=["Battery Health"])
