"""
Thermion — Structured Logger

Single logger instance used across all backend modules.
Import and use: from backend.utils.logger import logger

Owner: Gautam (Backend Engineer)
"""

import logging
import sys

_handler = logging.StreamHandler(sys.stdout)
_handler.setFormatter(
    logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
)

logger = logging.getLogger("thermion")
logger.setLevel(logging.INFO)
logger.addHandler(_handler)
logger.propagate = False
