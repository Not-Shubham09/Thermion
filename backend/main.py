"""
Thermion FastAPI Backend Main Application Foundation

Entry point for the FastAPI server hosting telemetry predictions, autonomous agents,
and control recommendation APIs.
"""

import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config.settings import settings
from backend.api.v1.router import api_v1_router
from backend.utils.exceptions import register_exception_handlers
from backend.middleware.request_tracing import RequestTracingMiddleware
from backend.utils.logger import setup_logging, get_logger
from backend.utils.startup_validation import (
    validate_environment_and_directories,
    generate_startup_report,
)

# Initialize centralized logging system
setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan context manager handling startup validation and shutdown hooks.
    """
    start_time = time.perf_counter()
    logger.info("Initializing Thermion FastAPI Application Server...")
    
    # Run startup environment checks
    validate_environment_and_directories()
    
    # Calculate route total and generate report
    total_routes = len(app.routes)
    boot_duration_ms = (time.perf_counter() - start_time) * 1000
    generate_startup_report(boot_duration_ms, total_routes)
    
    yield
    
    logger.info("Shutting down Thermion FastAPI Application Server cleanly.")


# OpenAPI Tags Metadata Definition
tags_metadata = [
    {
        "name": "System",
        "description": "System health checks, diagnostics, and application status endpoints."
    },
    {
        "name": "Prediction",
        "description": "PyTorch PINN/PINO 3D spatial cell temperature distribution solver."
    },
    {
        "name": "Safety Agent",
        "description": "Autonomous AI battery safety monitor, risk classifier, and hotspot anomaly detector."
    },
    {
        "name": "Recommendations",
        "description": "Control mitigation recommendation engine for C-rate limits and convective cooling fan speeds."
    },
    {
        "name": "Battery Health",
        "description": "Arrhenius degradation kinetics forecasting State of Health (SOH %) and RUL cycles."
    }
]

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=(
        "### Thermion Autonomous Battery Intelligence Platform\n\n"
        "Thermion bridges real-time physical battery behaviors with software intelligence. "
        "It solves 3D heat equations across lithium-ion cell volumes based on standard telemetry "
        "and coordinates autonomous AI safety advisories, control mitigations, and Arrhenius SOH decay predictions."
    ),
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_tags=tags_metadata,
    contact={
        "name": "Thermion Engineering Team",
        "url": "https://github.com/Not-Shubham09/Thermion",
    },
    license_info={
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    lifespan=lifespan,
)


# Add Request Tracing & Latency Middleware
app.add_middleware(RequestTracingMiddleware)

# Configure CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register global exception handlers
register_exception_handlers(app)


# Include API v1 routers foundation
app.include_router(api_v1_router, prefix=settings.API_V1_STR)



@app.get("/", tags=["System"])
def root():
    """
    Root endpoint returning service identity, status, and version.
    """
    return {
        "service": "Thermion Backend",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health", tags=["System"])
def health_check():
    """
    System health check endpoint.
    """
    return {
        "status": "healthy"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
