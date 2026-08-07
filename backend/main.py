"""
Thermion FastAPI Backend Main Application Foundation

Entry point for the FastAPI server hosting telemetry predictions, autonomous agents,
and control recommendation APIs.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config.settings import settings
from backend.api.v1.router import api_v1_router
from backend.utils.exceptions import register_exception_handlers
from backend.middleware.request_tracing import RequestTracingMiddleware
from backend.utils.logger import setup_logging

# Initialize centralized logging system
setup_logging()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Autonomous Battery Intelligence Platform Backend API",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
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
