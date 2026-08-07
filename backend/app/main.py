"""
Thermion — FastAPI Application Entry Point

This is the main integration file owned by the Project Lead (Shubham).
It wires all routes together and is the single point where the FastAPI app
is instantiated. Gautam adds service logic inside backend/services/.
Do NOT modify route signatures without updating shared/schemas/telemetry.py
and notifying Hardik to update frontend TypeScript types.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from backend.config.settings import settings
from backend.api.routes import router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("thermion")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle hooks."""
    logger.info(f"🔋 Thermion starting — device: {settings.inference_device}")
    logger.info(f"📦 Model path: {settings.pretrained_model_path}")
    yield
    logger.info("🔋 Thermion shutting down.")


app = FastAPI(
    title="Thermion — Autonomous Battery Intelligence Platform",
    description=(
        "Real-time battery thermal prediction using Physics-Informed Neural Networks (PINN/PINO). "
        "Autonomous AI agents detect thermal risks and generate mitigation recommendations."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allows React dev server (localhost:3000) and production origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all API routes under /api/v1
app.include_router(router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    """Basic health check — confirms the server is running."""
    return {"status": "ok", "platform": "Thermion", "version": "1.0.0"}


@app.get("/health", tags=["Health"])
async def health():
    """Deployment health probe used by Docker Compose and CI."""
    return {"status": "healthy"}
