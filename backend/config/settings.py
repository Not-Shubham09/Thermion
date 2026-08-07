"""
Thermion — Configuration Settings

Loads all environment variables from .env (or system environment).
Copy .env.example → .env and fill in values before running.

Owned by: Project Lead (Shubham) — integration concern.
"""

try:
    from pydantic_settings import BaseSettings
except ImportError:
    from pydantic import BaseModel as BaseSettings
from typing import List


class Settings(BaseSettings):
    # ── Backend ─────────────────────────────────────────────────────────────
    backend_env: str = "development"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    backend_debug: bool = True

    # ── CORS ────────────────────────────────────────────────────────────────
    # Comma-separated list parsed by Pydantic
    allowed_origins: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # ── Database ────────────────────────────────────────────────────────────
    database_url: str = "postgresql://postgres:postgres@db:5432/thermion_db"

    # ── AI Model ────────────────────────────────────────────────────────────
    pretrained_model_path: str = "ai/pretrained_models/thermal_pino_latest.pt"
    inference_device: str = "cpu"   # "cpu" | "cuda" | "mps"

    # ── LLM Agent ───────────────────────────────────────────────────────────
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    agent_llm_model: str = "gpt-4o"
    agent_temperature: float = 0.2
    agent_max_tokens: int = 1000

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        # Allow comma-separated env var for lists, e.g.
        # ALLOWED_ORIGINS=http://localhost:3000,http://example.com


# Singleton — import this everywhere
settings = Settings()
