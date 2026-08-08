"""
Thermion — FastAPI Application Entry Point
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

try:
    from backend.config.settings import settings
except ImportError:
    from app.config.settings import settings

try:
    from backend.api.routes import router as api_router
except ImportError:
    from app.api.routes import router as api_router

try:
    from backend.app.services.prediction_service import PredictionService
except ImportError:
    from app.services.prediction_service import PredictionService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("thermion")

# Global services
prediction_service: PredictionService = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle hooks."""
    global prediction_service
    logger.info("Starting Thermion Backend Application...")
    prediction_service = PredictionService()
    logger.info("Thermion Backend started successfully")
    yield
    logger.info("Shutting down Thermion Backend...")


app = FastAPI(
    title="Thermion — Autonomous Battery Intelligence Platform",
    description=(
        "Real-time battery thermal prediction using Physics-Informed Neural Networks (PINN/PINO). "
        "Autonomous AI agents detect thermal risks and generate mitigation recommendations."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allows React dev server (localhost:5173, localhost:3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5173", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    """Basic health check — confirms the server is running."""
    return {
        "name": "Thermion API",
        "service": "Thermion Backend",
        "status": "running",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", tags=["Health"])
async def health():
    """Deployment health probe."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

