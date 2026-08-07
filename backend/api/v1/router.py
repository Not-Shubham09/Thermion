"""
API v1 Main Router

Aggregates all version 1 API routers for Thermion backend services.
Future endpoint routers (prediction, safety agent, health, recommendations) will be attached here.
"""

from fastapi import APIRouter
from backend.api.v1.endpoints import router as endpoints_router

api_v1_router = APIRouter()

# Mount endpoints router
api_v1_router.include_router(endpoints_router)

