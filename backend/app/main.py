from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.api.routes import router as api_router
from app.services.prediction_service import PredictionService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global services
prediction_service: PredictionService = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global prediction_service
    logger.info("Starting Thermion Backend...")
    prediction_service = PredictionService()
    logger.info("Thermion Backend started successfully")
    yield
    # Shutdown
    logger.info("Shutting down Thermion Backend...")


app = FastAPI(
    title="Thermion API",
    description="Autonomous Battery Intelligence Platform - Backend API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "name": "Thermion API",
        "version": "1.0.0",
        "description": "Autonomous Battery Intelligence Platform",
        "docs": "/docs",
        "health": "/api/v1/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)