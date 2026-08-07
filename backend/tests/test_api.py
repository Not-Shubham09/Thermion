"""
Unit and Integration Tests for FastAPI Backend Server Foundation, Tracing Middleware & Exception Handling
"""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.main import app
from backend.utils.exceptions import (
    ModelNotLoadedError,
    AppValidationError,
)
from backend.middleware.request_tracing import RequestTracingMiddleware

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {
        "service": "Thermion Backend",
        "status": "running",
        "version": "1.0.0"
    }
    assert "X-Request-ID" in response.headers
    assert "X-Process-Time" in response.headers


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy"
    }
    assert "X-Request-ID" in response.headers
    assert "X-Process-Time" in response.headers


def test_custom_request_id_header():
    custom_id = "custom-trace-id-12345"
    response = client.get("/", headers={"X-Request-ID": custom_id})
    assert response.status_code == 200
    assert response.headers.get("X-Request-ID") == custom_id


def test_custom_exception_handling():
    test_app = FastAPI()
    test_app.add_middleware(RequestTracingMiddleware)
    from backend.utils.exceptions import register_exception_handlers
    register_exception_handlers(test_app)

    @test_app.get("/test-model-error")
    def trigger_model_error():
        raise ModelNotLoadedError("Checkpoint missing")

    @test_app.get("/test-validation-error")
    def trigger_val_error():
        raise AppValidationError("Invalid parameter bound")

    @test_app.get("/test-unhandled-error")
    def trigger_unhandled():
        raise ValueError("Unexpected error")

    test_client = TestClient(test_app, raise_server_exceptions=False)

    # Test ModelNotLoadedError (503)
    resp_503 = test_client.get("/test-model-error")
    assert resp_503.status_code == 503
    data_503 = resp_503.json()
    assert data_503["success"] is False
    assert data_503["error_code"] == "MODEL_NOT_LOADED"
    assert "Checkpoint missing" in data_503["message"]
    assert "timestamp" in data_503
    assert data_503["request_id"] is not None
    assert resp_503.headers.get("X-Request-ID") == data_503["request_id"]

    # Test AppValidationError (400)
    resp_400 = test_client.get("/test-validation-error")
    assert resp_400.status_code == 400
    data_400 = resp_400.json()
    assert data_400["success"] is False
    assert data_400["error_code"] == "VALIDATION_ERROR"
    assert data_400["request_id"] is not None

    # Test Unhandled Exception (500)
    resp_500 = test_client.get("/test-unhandled-error")
    assert resp_500.status_code == 500
    data_500 = resp_500.json()
    assert data_500["success"] is False
    assert data_500["error_code"] == "INTERNAL_SERVER_ERROR"
    assert "unexpected internal server error" in data_500["message"]
    assert data_500["request_id"] is not None


def test_system_status_endpoint():
    response = client.get("/api/v1/system/status")
    assert response.status_code == 200
    data = response.json()
    
    assert data["status"] == "success"
    assert "application_info" in data
    assert data["application_info"]["application_name"] == "Thermion Backend"
    assert "uptime_seconds" in data["application_info"]
    assert data["application_info"]["uptime_seconds"] >= 0.0

    assert "system_info" in data
    assert "python_version" in data["system_info"]
    assert "operating_system" in data["system_info"]

    assert "pytorch_info" in data
    assert "torch_installed" in data["pytorch_info"]
    assert "cuda_available" in data["pytorch_info"]

    assert "model_info" in data
    assert "model_loaded" in data["model_info"]

    assert "api_info" in data
    assert "api_version" in data["api_info"]
    assert data["api_info"]["total_registered_routes"] > 0

    assert data["health_summary"] in ["HEALTHY", "WARNING", "ERROR"]


def test_prediction_caching_and_singleton_performance():
    from backend.services.prediction import PredictionService
    service = PredictionService()

    payload = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic"
    }

    # Pass 1: Initial call (Cache miss)
    res1 = service.predict_temperature(payload)
    metrics1 = service.get_performance_metrics()
    assert res1["status"] == "success"
    assert len(res1["temp_distribution"]) == 75

    # Pass 2: Second call with identical payload (Cache hit)
    res2 = service.predict_temperature(payload)
    metrics2 = service.get_performance_metrics()

    assert res1["max_temp"] == res2["max_temp"]
    assert res1["avg_temp"] == res2["avg_temp"]
    assert len(res1["temp_distribution"]) == len(res2["temp_distribution"])
    assert metrics2["cache_hit_count"] > metrics1["cache_hit_count"]


def test_physics_validation_layer():
    base_payload = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic"
    }

    # 1. Valid payload succeeds (HTTP 200)
    resp_valid = client.post("/api/v1/predict", json=base_payload)
    assert resp_valid.status_code == 200

    # 2. Voltage below minimum (1.5V) -> HTTP 400
    p = base_payload.copy()
    p["voltage"] = 1.5
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code == 400
    assert resp.json()["error_code"] == "VALIDATION_ERROR"

    # 3. Voltage above maximum (15.0V) -> HTTP 400
    p = base_payload.copy()
    p["voltage"] = 15.0
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code == 400

    # 4. SOC below 0 (-0.2) -> HTTP 422 (Pydantic ge constraint) or 400
    p = base_payload.copy()
    p["soc"] = -0.2
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code in [400, 422]

    # 5. Invalid Battery Geometry → HTTP 422 (Pydantic Literal constraint, stricter than physics validator's 400)
    # After merging Shubham's schema (Literal battery_type), unknown types are caught at schema validation.
    p = base_payload.copy()
    p["battery_type"] = "flux_capacitor"
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code in [400, 422]  # 422 from Pydantic Literal, 400 from PhysicsValidator


    # 6. Ambient Temperature above limits (120°C) -> HTTP 400
    p = base_payload.copy()
    p["ambient_temp"] = 120.0
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code == 400

    # 7. C-rate above limits (25C) -> HTTP 400
    p = base_payload.copy()
    p["c_rate"] = 25.0
    resp = client.post("/api/v1/predict", json=p)
    assert resp.status_code == 400


def test_openapi_documentation_availability():
    resp_docs = client.get("/docs")
    assert resp_docs.status_code == 200

    resp_openapi = client.get("/api/v1/openapi.json")
    assert resp_openapi.status_code == 200
    data = resp_openapi.json()
    assert data["info"]["title"] == "Thermion Backend"
    assert "paths" in data


def test_startup_validation():
    from backend.utils.startup_validation import (
        validate_environment_and_directories,
        generate_startup_report,
    )
    result = validate_environment_and_directories()
    assert result["directories_ok"] is True
    assert result["settings_ok"] is True

    # Test report generation does not throw exceptions
    generate_startup_report(startup_duration_ms=12.34, total_routes=5)





