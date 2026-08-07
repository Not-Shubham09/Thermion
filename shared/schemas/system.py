"""
Shared System Diagnostics & Runtime Status Schemas

Pydantic data models for the /api/v1/system/status diagnostic endpoint.
"""

from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class ApplicationInfo(BaseModel):
    application_name: str
    version: str
    environment: str
    startup_time: str
    uptime_seconds: float


class SystemInfo(BaseModel):
    python_version: str
    operating_system: str
    cpu_count: int
    total_memory_mb: Optional[float] = None
    available_memory_mb: Optional[float] = None


class PyTorchInfo(BaseModel):
    torch_installed: bool
    torch_version: Optional[str] = None
    cuda_available: bool
    cuda_device_count: int
    current_device: str


class ModelInfo(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    model_loaded: bool
    model_path: str
    model_type: str
    inference_device: str


class ApiInfo(BaseModel):
    api_version: str
    total_registered_routes: int
    docs_url: str
    redoc_url: str


class SystemStatusResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    application_info: ApplicationInfo
    system_info: SystemInfo
    pytorch_info: PyTorchInfo
    model_info: ModelInfo
    api_info: ApiInfo
    health_summary: str = Field(..., description="HEALTHY, WARNING, or ERROR")
    status: str = "success"
