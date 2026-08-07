"""
Unit and Integration Tests for FastAPI Backend Server Foundation & Exception Handling
"""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.main import app
from backend.utils.exceptions import (
    ModelNotLoadedError,
    AppValidationError,
    ThermionBaseException,
)

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {
        "service": "Thermion Backend",
        "status": "running",
        "version": "1.0.0"
    }


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy"
    }


def test_custom_exception_handling():
    test_app = FastAPI()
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

    # Test AppValidationError (400)
    resp_400 = test_client.get("/test-validation-error")
    assert resp_400.status_code == 400
    data_400 = resp_400.json()
    assert data_400["success"] is False
    assert data_400["error_code"] == "VALIDATION_ERROR"

    # Test Unhandled Exception (500)
    resp_500 = test_client.get("/test-unhandled-error")
    assert resp_500.status_code == 500
    data_500 = resp_500.json()
    assert data_500["success"] is False
    assert data_500["error_code"] == "INTERNAL_SERVER_ERROR"
    assert "unexpected internal server error" in data_500["message"]
