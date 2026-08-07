"""
Thermion Request Tracing & Performance Middleware

Generates unique request correlation IDs, measures processing latency,
and attaches tracing metadata to HTTP response headers.
"""

import time
import uuid
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from backend.utils.logger import get_logger

logger = get_logger(__name__)


class RequestTracingMiddleware(BaseHTTPMiddleware):
    """
    Middleware that assigns a unique request_id to every incoming request,
    tracks total execution duration, and appends correlation headers to responses.
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        # Extract existing X-Request-ID from client or generate new UUID4
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        
        # Store in request state for downstream handlers, loggers, and exception handlers
        request.state.request_id = request_id
        
        client_ip = request.client.host if request.client and request.client.host else "unknown"
        start_time = time.perf_counter()
        
        try:
            response: Response = await call_next(request)
        except Exception as exc:
            process_time = time.perf_counter() - start_time
            logger.error(
                f"[{request_id}] Client: {client_ip} | Request failed after {process_time:.4f}s: "
                f"{request.method} {request.url.path}"
            )
            raise exc
            
        process_time = time.perf_counter() - start_time
        
        # Attach correlation & performance headers to client response
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time"] = f"{process_time:.4f}s"
        
        logger.info(
            f"[{request_id}] Client: {client_ip} | {request.method} {request.url.path} | "
            f"Status: {response.status_code} | Duration: {process_time:.4f}s"
        )
        
        return response

