"""
Thermion — Integration Smoke Tests

Verifies that all API endpoints respond correctly to valid inputs.
These tests use httpx as an async client against a live server or FastAPI TestClient.

Run from project root:
    pytest testing/integration/test_api.py -v

Owned by: Project Lead (Shubham) — integration testing.
"""

from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

# ── Shared test payload ───────────────────────────────────────────────────────

PREDICT_PAYLOAD = {
    "current": 4.5,
    "voltage": 3.82,
    "soc": 0.90,
    "ambient_temp": 25.0,
    "c_rate": 3.0,
    "battery_type": "prismatic",
    "is_charging": True,
}


# ── Health check ──────────────────────────────────────────────────────────────

def test_server_health():
    """Confirms the server health endpoint returns 200."""
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


# ── /predict ─────────────────────────────────────────────────────────────────

def test_predict_returns_200():
    r = client.post("/api/v1/predict", json=PREDICT_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_predict_response_has_combined_structure():
    """Verifies POST /predict returns CombinedResponse structure (prediction, safety, recommendation)."""
    r = client.post("/api/v1/predict", json=PREDICT_PAYLOAD)
    body = r.json()
    assert "prediction" in body
    assert "safety" in body
    assert "recommendation" in body

    # Check prediction block
    pred = body["prediction"]
    assert "max_temp" in pred
    assert "avg_temp" in pred
    assert "temp_distribution" in pred

    # Check safety block
    safety = body["safety"]
    assert "safety_level" in safety
    assert "risk_score" in safety
    assert "reason" in safety
    assert "action" in safety

    # Check recommendation block
    rec = body["recommendation"]
    assert "title" in rec
    assert "description" in rec
    assert "priority" in rec


def test_predict_rejects_invalid_battery_type():
    bad_payload = {**PREDICT_PAYLOAD, "battery_type": "banana"}
    r = client.post("/api/v1/predict", json=bad_payload)
    assert r.status_code == 422  # Pydantic validation error


def test_predict_rejects_soc_out_of_range():
    bad_payload = {**PREDICT_PAYLOAD, "soc": 1.5}  # SOC must be 0-1
    r = client.post("/api/v1/predict", json=bad_payload)
    assert r.status_code == 422


# ── /analysis ────────────────────────────────────────────────────────────────

ANALYSIS_PAYLOAD = {
    "max_temp": 48.2,
    "c_rate": 3.0,
    "battery_type": "prismatic",
}


def test_analysis_returns_200():
    r = client.post("/api/v1/analysis", json=ANALYSIS_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_analysis_risk_level_is_valid():
    r = client.post("/api/v1/analysis", json=ANALYSIS_PAYLOAD)
    body = r.json()
    assert body["risk_level"] in ("SAFE", "WARNING", "CRITICAL", "NORMAL")


# ── /recommendation ──────────────────────────────────────────────────────────

RECOMMENDATION_PAYLOAD = {
    "risk_level": "WARNING",
    "current": 4.5,
    "c_rate": 3.0,
}


def test_recommendation_returns_200():
    r = client.post("/api/v1/recommendation", json=RECOMMENDATION_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_recommendation_has_required_fields():
    r = client.post("/api/v1/recommendation", json=RECOMMENDATION_PAYLOAD)
    body = r.json()
    assert "recommended_c_rate" in body
    assert "cooling_action" in body
    assert "estimated_temp_decrease" in body


# ── /health ──────────────────────────────────────────────────────────────────

HEALTH_PAYLOAD = {
    "battery_id": "cell_18650_001",
    "cumulative_cycles": 450,
    "average_operating_temp": 42.5,
}


def test_health_returns_200():
    r = client.post("/api/v1/health", json=HEALTH_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_health_soh_is_percentage():
    r = client.post("/api/v1/health", json=HEALTH_PAYLOAD)
    body = r.json()
    assert 0 <= body["state_of_health_pct"] <= 100
