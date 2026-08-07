"""
Thermion — Integration Smoke Tests

Verifies that all four API endpoints respond correctly to valid inputs.
These tests use httpx as an async client against a live server.

Run from project root:
    pytest testing/integration/test_api.py -v

Requires the backend to be running:
    uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
Or via Docker: docker-compose up

Owned by: Project Lead (Shubham) — integration testing.
"""

import pytest
import httpx

BASE_URL = "http://localhost:8000/api/v1"

# ── Shared test payload ───────────────────────────────────────────────────────

PREDICT_PAYLOAD = {
    "current": 4.5,
    "voltage": 3.82,
    "soc": 0.90,
    "ambient_temp": 25.0,
    "c_rate": 3.0,
    "battery_type": "prismatic",
}


# ── Health check ──────────────────────────────────────────────────────────────

def test_server_health():
    """Confirms the server is up before running any API tests."""
    r = httpx.get("http://localhost:8000/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


# ── /predict ─────────────────────────────────────────────────────────────────

def test_predict_returns_200():
    r = httpx.post(f"{BASE_URL}/predict", json=PREDICT_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_predict_response_has_required_fields():
    r = httpx.post(f"{BASE_URL}/predict", json=PREDICT_PAYLOAD)
    body = r.json()
    assert "max_temp" in body
    assert "avg_temp" in body
    assert "temp_distribution" in body
    assert isinstance(body["temp_distribution"], list)


def test_predict_max_temp_is_numeric():
    r = httpx.post(f"{BASE_URL}/predict", json=PREDICT_PAYLOAD)
    body = r.json()
    assert isinstance(body["max_temp"], (int, float))


def test_predict_rejects_invalid_battery_type():
    bad_payload = {**PREDICT_PAYLOAD, "battery_type": "banana"}
    r = httpx.post(f"{BASE_URL}/predict", json=bad_payload)
    assert r.status_code == 422  # Pydantic validation error


def test_predict_rejects_soc_out_of_range():
    bad_payload = {**PREDICT_PAYLOAD, "soc": 1.5}  # SOC must be 0-1
    r = httpx.post(f"{BASE_URL}/predict", json=bad_payload)
    assert r.status_code == 422


# ── /analysis ────────────────────────────────────────────────────────────────

ANALYSIS_PAYLOAD = {
    "max_temp": 48.2,
    "c_rate": 3.0,
    "battery_type": "prismatic",
}


def test_analysis_returns_200():
    r = httpx.post(f"{BASE_URL}/analysis", json=ANALYSIS_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_analysis_risk_level_is_valid():
    r = httpx.post(f"{BASE_URL}/analysis", json=ANALYSIS_PAYLOAD)
    body = r.json()
    assert body["risk_level"] in ("SAFE", "WARNING", "CRITICAL")


def test_analysis_high_temp_is_not_safe():
    """Temperatures above 55°C must not return SAFE."""
    hot_payload = {**ANALYSIS_PAYLOAD, "max_temp": 58.0}
    r = httpx.post(f"{BASE_URL}/analysis", json=hot_payload)
    body = r.json()
    assert body["risk_level"] != "SAFE"


# ── /recommendation ──────────────────────────────────────────────────────────

RECOMMENDATION_PAYLOAD = {
    "risk_level": "WARNING",
    "current": 4.5,
    "c_rate": 3.0,
}


def test_recommendation_returns_200():
    r = httpx.post(f"{BASE_URL}/recommendation", json=RECOMMENDATION_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_recommendation_has_required_fields():
    r = httpx.post(f"{BASE_URL}/recommendation", json=RECOMMENDATION_PAYLOAD)
    body = r.json()
    assert "recommended_c_rate" in body
    assert "cooling_action" in body
    assert "estimated_temp_decrease" in body


def test_recommendation_c_rate_is_reduced_for_warning():
    """Recommendation should lower the C-rate when risk is WARNING."""
    r = httpx.post(f"{BASE_URL}/recommendation", json=RECOMMENDATION_PAYLOAD)
    body = r.json()
    assert body["recommended_c_rate"] < RECOMMENDATION_PAYLOAD["c_rate"]


# ── /health ──────────────────────────────────────────────────────────────────

HEALTH_PAYLOAD = {
    "battery_id": "cell_18650_001",
    "cumulative_cycles": 450,
    "average_operating_temp": 42.5,
}


def test_health_returns_200():
    r = httpx.post(f"{BASE_URL}/health", json=HEALTH_PAYLOAD)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"


def test_health_soh_is_percentage():
    r = httpx.post(f"{BASE_URL}/health", json=HEALTH_PAYLOAD)
    body = r.json()
    assert 0 <= body["state_of_health_pct"] <= 100


def test_health_rul_is_non_negative():
    r = httpx.post(f"{BASE_URL}/health", json=HEALTH_PAYLOAD)
    body = r.json()
    assert body["remaining_useful_life_cycles"] >= 0
