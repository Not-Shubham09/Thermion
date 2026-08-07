"""
System Diagnostics & Runtime Status Service Module

Collects application uptime, system hardware specifications, PyTorch GPU/CPU state,
model loading diagnostics, and API route metadata for system monitoring and debugging.
"""

import os
import sys
import platform
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from fastapi import FastAPI
from backend.config.settings import settings
from backend.utils.logger import get_logger

logger = get_logger(__name__)

# Check optional psutil dependency for RAM metrics
try:
    import psutil
    PSUTIL_AVAILABLE = True
except ImportError:
    PSUTIL_AVAILABLE = False

# Check PyTorch availability
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False


class SystemStatusService:
    def __init__(self):
        self.startup_time = datetime.now(timezone.utc)

    def get_system_status(
        self,
        app: Optional[FastAPI] = None,
        model_loaded: bool = False
    ) -> Dict[str, Any]:
        """
        Gathers complete runtime system status and diagnostic telemetry.
        """
        now = datetime.now(timezone.utc)
        uptime_seconds = round((now - self.startup_time).total_seconds(), 2)

        # 1. Application Info
        app_info = {
            "application_name": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "environment": settings.ENV,
            "startup_time": self.startup_time.isoformat(),
            "uptime_seconds": uptime_seconds
        }

        # 2. System Info
        total_memory_mb = None
        available_memory_mb = None
        if PSUTIL_AVAILABLE:
            try:
                mem = psutil.virtual_memory()
                total_memory_mb = round(mem.total / (1024 * 1024), 2)
                available_memory_mb = round(mem.available / (1024 * 1024), 2)
            except Exception as e:
                logger.warning(f"Could not retrieve RAM metrics via psutil: {e}")

        sys_info = {
            "python_version": sys.version.split()[0],
            "operating_system": f"{platform.system()} {platform.release()}",
            "cpu_count": os.cpu_count() or 1,
            "total_memory_mb": total_memory_mb,
            "available_memory_mb": available_memory_mb
        }

        # 3. PyTorch Info
        cuda_available = False
        cuda_device_count = 0
        current_device = "cpu"
        torch_version = None

        if TORCH_AVAILABLE:
            try:
                torch_version = torch.__version__
                cuda_available = torch.cuda.is_available()
                if cuda_available:
                    cuda_device_count = torch.cuda.device_count()
                    current_device = f"cuda:{torch.cuda.current_device()}"
            except Exception as e:
                logger.warning(f"Error inspecting PyTorch CUDA state: {e}")

        pytorch_info = {
            "torch_installed": TORCH_AVAILABLE,
            "torch_version": torch_version,
            "cuda_available": cuda_available,
            "cuda_device_count": cuda_device_count,
            "current_device": current_device
        }

        # 4. Model Info
        model_exists = os.path.exists(settings.MODEL_PATH)
        model_info = {
            "model_loaded": model_loaded or model_exists,
            "model_path": settings.MODEL_PATH,
            "model_type": "PINN / PINO Thermal Neural Operator",
            "inference_device": current_device
        }

        # 5. API Info
        total_routes = len(app.routes) if app and hasattr(app, "routes") else 0
        api_info = {
            "api_version": settings.VERSION,
            "total_registered_routes": total_routes,
            "docs_url": "/docs",
            "redoc_url": "/redoc"
        }

        # 6. Overall Health Summary
        if TORCH_AVAILABLE and (model_loaded or model_exists):
            overall_status = "HEALTHY"
        elif TORCH_AVAILABLE or model_exists:
            overall_status = "WARNING"
        else:
            overall_status = "WARNING"  # Physics solver mode active

        logger.info(f"System status diagnostic run: Uptime {uptime_seconds}s | Status: {overall_status}")

        return {
            "application_info": app_info,
            "system_info": sys_info,
            "pytorch_info": pytorch_info,
            "model_info": model_info,
            "api_info": api_info,
            "health_summary": overall_status,
            "status": "success"
        }
