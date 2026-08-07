"""
Backend Application Configuration Settings

Loads environment configurations and system parameters using Pydantic Settings.
"""

import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Thermion Backend"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # CORS Configuration for local frontend development
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "*"
    ]
    
    # Model configuration
    MODEL_PATH: str = os.getenv("MODEL_PATH", "ai/pretrained_models/thermal_pino_latest.pt")
    
    # Environment & Logging
    ENV: str = os.getenv("ENV", "development")
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

    # Battery Physics Limits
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

    model_config = SettingsConfigDict(case_sensitive=True)




settings = Settings()
