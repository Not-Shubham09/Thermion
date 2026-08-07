"""
Thermion Backend Global Exception Handling Module

Defines custom exception classes, standardized JSON error response models,
and global exception handler registration for FastAPI.
"""

from datetime import datetime, timezone
from typing import Optional, Dict, Any
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from backend.utils.logger import get_logger

logger = get_logger(__name__)




# ---------------------------------------------------------------------------
# Standardized Error Response Model
# ---------------------------------------------------------------------------
class ErrorResponse(BaseModel):
    success: bool = Field(False, description="Always False for error responses")
    error_code: str = Field(..., description="Machine-readable error identifier")
    message: str = Field(..., description="Human-readable error explanation")
    timestamp: str = Field(..., description="ISO 8601 UTC timestamp")
    request_id: Optional[str] = Field(None, description="Unique trace request ID if available")


# ---------------------------------------------------------------------------
# Custom Backend Base Exception & Domain Exceptions
# ---------------------------------------------------------------------------
class ThermionBaseException(Exception):
    """Base exception class for all custom Thermion backend errors."""
    def __init__(
        self,
        message: str,
        error_code: str = "THERMION_ERROR",
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message)
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        self.details = details or {}


class ModelNotLoadedError(ThermionBaseException):
    """Raised when PyTorch model checkpoint is expected but unavailable."""
    def __init__(self, message: str = "PyTorch weight checkpoint is not loaded."):
        super().__init__(
            message=message,
            error_code="MODEL_NOT_LOADED",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE
        )


class PredictionError(ThermionBaseException):
    """Raised when spatial thermal grid inference calculation fails."""
    def __init__(self, message: str = "Error occurred during temperature prediction pass."):
        super().__init__(
            message=message,
            error_code="PREDICTION_ERROR",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


class AppValidationError(ThermionBaseException):
    """Raised when application-level validation rule fails."""
    def __init__(self, message: str = "Application validation rule breach."):
        super().__init__(
            message=message,
            error_code="VALIDATION_ERROR",
            status_code=status.HTTP_400_BAD_REQUEST
        )


class ServiceUnavailableError(ThermionBaseException):
    """Raised when a required service dependency is offline or unreachable."""
    def __init__(self, message: str = "Target service dependency is currently unavailable."):
        super().__init__(
            message=message,
            error_code="SERVICE_UNAVAILABLE",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE
        )


# ---------------------------------------------------------------------------
# Global FastAPI Exception Handlers
# ---------------------------------------------------------------------------
async def thermion_exception_handler(request: Request, exc: ThermionBaseException) -> JSONResponse:
    """
    Handles custom Thermion exceptions and formats a standardized JSON response.
    """
    request_id = getattr(request.state, "request_id", None) if hasattr(request, "state") else None
    
    error_payload = ErrorResponse(
        success=False,
        error_code=exc.error_code,
        message=exc.message,
        timestamp=datetime.now(timezone.utc).isoformat(),
        request_id=request_id
    )
    
    logger.error(f"[{request_id or 'NO_ID'}] [{exc.error_code}] {exc.message} (Path: {request.url.path})")
    
    headers = {"X-Request-ID": request_id} if request_id else None

    return JSONResponse(
        status_code=exc.status_code,
        content=error_payload.model_dump(),
        headers=headers
    )


async def global_unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """
    Catch-all handler for unhandled Python exceptions, returning a consistent HTTP 500 JSON response.
    """
    request_id = getattr(request.state, "request_id", None) if hasattr(request, "state") else None
    
    error_payload = ErrorResponse(
        success=False,
        error_code="INTERNAL_SERVER_ERROR",
        message="An unexpected internal server error occurred.",
        timestamp=datetime.now(timezone.utc).isoformat(),
        request_id=request_id
    )
    
    logger.exception(f"[{request_id or 'NO_ID'}] Unhandled exception on {request.url.path}: {exc}")
    
    headers = {"X-Request-ID": request_id} if request_id else None

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=error_payload.model_dump(),
        headers=headers
    )



def register_exception_handlers(app: FastAPI) -> None:
    """
    Registers custom and global fallback exception handlers on the FastAPI application instance.
    """
    app.add_exception_handler(ThermionBaseException, thermion_exception_handler)
    app.add_exception_handler(Exception, global_unhandled_exception_handler)
