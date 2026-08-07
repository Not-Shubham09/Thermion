"""
Thermion Startup Validation & Systems Diagnostic Report Module

Verifies repository directory presence, configuration integrity, PyTorch status,
and formats a clean startup telemetry summary log upon server boot.
"""

import os
import sys
import time
import platform
from typing import Dict, Any, Optional
from backend.config.settings import settings
from backend.utils.logger import get_logger

logger = get_logger(__name__)

# Check PyTorch availability
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False

# Check psutil availability
try:
    import psutil
    PSUTIL_AVAILABLE = True
except ImportError:
    PSUTIL_AVAILABLE = False


def validate_environment_and_directories() -> Dict[str, Any]:
    """
    Verifies system directories, configuration variables, and PyTorch model file status.
    Logs warnings instead of crashing when optional components are unavailable.
    """
    logger.info("Executing Thermion backend startup environment validation...")

    # 1. Directory Checks
    required_dirs = ["ai/pretrained_models", "backend/config", "backend/services"]
    for dir_path in required_dirs:
        if not os.path.exists(dir_path):
            logger.warning(f"Directory '{dir_path}' was not found. Creating local folder.")
            try:
                os.makedirs(dir_path, exist_ok=True)
            except Exception as e:
                logger.warning(f"Could not create directory '{dir_path}': {e}")
        else:
            logger.debug(f"Validated directory: {dir_path}")

    # 2. Model Weight Checkpoint Check
    model_exists = os.path.exists(settings.MODEL_PATH)
    if model_exists:
        logger.info(f"PyTorch model checkpoint located at '{settings.MODEL_PATH}'")
    else:
        logger.warning(
            f"PyTorch model checkpoint not found at '{settings.MODEL_PATH}'. "
            f"Prediction engine will operate using PINN Physics Thermal Fallback."
        )

    # 3. Configuration Verification
    if settings.MIN_VOLTAGE >= settings.MAX_VOLTAGE:
        logger.warning("Configuration Warning: MIN_VOLTAGE >= MAX_VOLTAGE")
    if settings.MIN_SOC >= settings.MAX_SOC:
        logger.warning("Configuration Warning: MIN_SOC >= MAX_SOC")

    return {
        "directories_ok": True,
        "model_exists": model_exists,
        "settings_ok": True
    }


def generate_startup_report(startup_duration_ms: float, total_routes: int) -> None:
    """
    Generates a structured startup summary log showing system specs, PyTorch state, and API routes.
    """
    python_ver = sys.version.split()[0]
    os_info = f"{platform.system()} {platform.release()}"
    torch_ver = torch.__version__ if TORCH_AVAILABLE else "Not Installed"
    
    cuda_status = "Disabled (CPU Mode)"
    if TORCH_AVAILABLE:
        try:
            if torch.cuda.is_available():
                cuda_status = f"Enabled ({torch.cuda.get_device_name(0)})"
        except Exception:
            pass

    mem_avail_mb = "Unknown"
    if PSUTIL_AVAILABLE:
        try:
            mem = psutil.virtual_memory()
            mem_avail_mb = f"{round(mem.available / (1024 * 1024), 2)} MB"
        except Exception:
            pass

    report = f"""
================================================================================
🚀 THERMION AUTONOMOUS BATTERY INTELLIGENCE PLATFORM
================================================================================
  • Service Name        : {settings.PROJECT_NAME}
  • Application Version : v{settings.VERSION}
  • Deployment Env      : {settings.ENV}
  • Python Runtime      : v{python_ver} ({os_info})
  • PyTorch Engine      : v{torch_ver} | Acceleration: {cuda_status}
  • Available Memory    : {mem_avail_mb}
  • Model Checkpoint    : {'LOADED' if os.path.exists(settings.MODEL_PATH) else 'PHYSICS SOLVER FALLBACK'}
  • API Routes Registered: {total_routes} routes mounted under {settings.API_V1_STR}
  • Server Boot Time    : {startup_duration_ms:.2f} ms
================================================================================
    """
    for line in report.strip().split("\n"):
        logger.info(line)
