"""
Thermion — Unified Backend Configuration Settings

Merges Gautam's physics boundary settings and Shubham's full env config.
Loads all environment variables from .env (or system environment).
Copy .env.example → .env and fill in values before running.
"""

import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # ── Application ──────────────────────────────────────────────────────────
    PROJECT_NAME: str = "Thermion Backend"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # ── Backend Server ───────────────────────────────────────────────────────
    backend_env: str = "development"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    backend_debug: bool = True

    # ── Environment & Logging ────────────────────────────────────────────────
    ENV: str = os.getenv("ENV", "development")
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

    # ── CORS ─────────────────────────────────────────────────────────────────
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "*",
    ]
    # Legacy alias used by Shubham's routes.py
    allowed_origins: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # ── Database ─────────────────────────────────────────────────────────────
    database_url: str = "postgresql://postgres:postgres@db:5432/thermion_db"

    # ── AI Model ─────────────────────────────────────────────────────────────
    MODEL_PATH: str = os.getenv("MODEL_PATH", "ai/pretrained_models/thermal_pino_latest.pt")
    # Legacy alias used by Shubham's app/main.py
    pretrained_model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"
    inference_device: str = "cpu"  # "cpu" | "cuda" | "mps"

    # ── Battery Physics Limits (Gautam) ──────────────────────────────────────
    MIN_VOLTAGE: float = 2.5
    MAX_VOLTAGE: float = 4.2
    MIN_SOC: float = 0.0
    MAX_SOC: float = 1.0
    MIN_AMBIENT_TEMP: float = -20.0
    MAX_AMBIENT_TEMP: float = 80.0
    MIN_CURRENT: float = 0.0
    MAX_CURRENT: float = 50.0
    MIN_C_RATE: float = 0.0
    MAX_C_RATE: float = 10.0
    SUPPORTED_BATTERY_TYPES: List[str] = ["prismatic", "cylindrical", "18650"]

    # ── LLM Agent ────────────────────────────────────────────────────────────
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    agent_llm_model: str = "gpt-4o"
    agent_temperature: float = 0.2
    agent_max_tokens: int = 1000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


# Singleton — import this everywhere
settings = Settings()
