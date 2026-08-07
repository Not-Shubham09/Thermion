"""
Backend Application Configuration Settings

Loads environment configurations and system paths using Pydantic Settings.
"""

import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Thermion Backend API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Model configuration
    MODEL_PATH: str = os.getenv("MODEL_PATH", "ai/pretrained_models/thermal_pino_latest.pt")
    
    # AI / LLM Integration
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o")
    
    # Environment
    ENV: str = os.getenv("ENV", "development")

    model_config = SettingsConfigDict(case_sensitive=True)



settings = Settings()
