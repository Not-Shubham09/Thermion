"""
Thermion — Centralized Structured Logging Framework

Provides structured console logging, log level configuration from settings,
and consistent log formatters across all backend modules.

Exports:
    - setup_logging() — called once at app startup (Gautam's main.py)
    - get_logger(name) — returns a named logger
    - logger — pre-configured singleton for modules that do
                `from backend.utils.logger import logger` (Shubham's convention)
"""

import sys
import logging
from typing import Optional
from backend.config.settings import settings


class ThermionFormatter(logging.Formatter):
    """
    Custom log formatter ensuring consistent, timestamped, structured output across modules.
    """
    fmt = "%(asctime)s | %(levelname)-8s | [%(name)s] | %(message)s"
    datefmt = "%Y-%m-%d %H:%M:%S"

    def format(self, record: logging.LogRecord) -> str:
        formatter = logging.Formatter(self.fmt, datefmt=self.datefmt)
        return formatter.format(record)


def setup_logging(log_level: Optional[str] = None) -> None:
    """
    Initializes root logger handlers and sets log level according to configuration.
    Called once at application startup in backend/main.py.
    """
    level_name = (log_level or settings.LOG_LEVEL).upper()
    level = getattr(logging, level_name, logging.INFO)

    root_logger = logging.getLogger()
    root_logger.setLevel(level)

    # Remove existing handlers to avoid duplicate log entries
    for handler in list(root_logger.handlers):
        root_logger.removeHandler(handler)

    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setLevel(level)
    stream_handler.setFormatter(ThermionFormatter())

    root_logger.addHandler(stream_handler)

    # Reduce noisy third-party loggers
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    """
    Retrieves a named logger instance configured with application standards.
    """
    return logging.getLogger(name)


# Pre-configured singleton — supports `from backend.utils.logger import logger`
# convention used by Shubham's modules (routes.py, services).
logger = get_logger("thermion")
