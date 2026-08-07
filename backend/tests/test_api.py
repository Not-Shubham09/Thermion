"""
Unit and Integration Tests for FastAPI Backend API Endpoints & Services
"""

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.services.prediction import PredictionService
from backend.services.battery_agent import BatterySafetyAgent
from backend.services.recommendation_engine import RecommendationEngine
from backend.services.health_agent import BatteryHealthAgent
from backend.services.heatmap_generator import HeatmapGenerator

client = TestClient(app)


# ---------------------------------------------------------------------------
# 1. API Route Integration Tests
# ---------------------------------------------------------------------------
def test_root_and_health_checks():
    resp_root = client.get("/")
    assert resp_root.status_code == 200
    assert resp_root.json()["status"] == "online"

    resp_health = client.get("/health")
    assert resp_health.status_code == 200
    assert resp_health.json()["status"] == "healthy"


def test_predict_endpoint_contract():
    payload = {
        "current": 4.5,
        "voltage": 3.82,
        "soc": 0.90,
        "ambient_temp": 25.0,
        "c_rate": 3.0,
        "battery_type": "prismatic"
    }
    response = client.post("/api/v1/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "max_temp" in data
    assert "avg_temp" in data
    assert "temp_distribution" in data
    assert isinstance(data["temp_distribution"], list)
    assert len(data["temp_distribution"]) > 0
    assert data["status"] == "success"


def test_analysis_endpoint_contract():
    payload = {
        "max_temp": 48.2,
        "c_rate": 3.0,
        "battery_type": "prismatic"
    }
    response = client.post("/api/v1/analysis", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] in ["SAFE", "WARNING", "CRITICAL"]
    assert "safety_status" in data
    assert "anomalies" in data
    assert data["status"] == "success"


def test_recommendation_endpoint_contract():
    payload = {
        "risk_level": "WARNING",
        "current": 4.5,
        "c_rate": 3.0
    }
    response = client.post("/api/v1/recommendation", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "recommended_c_rate" in data
    assert "cooling_action" in data
    assert "estimated_temp_decrease" in data
    assert data["status"] == "success"


def test_health_endpoint_contract():
    payload = {
        "battery_id": "cell_18650_001",
        "cumulative_cycles": 450,
        "average_operating_temp": 42.5
    }
    response = client.post("/api/v1/health", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["battery_id"] == "cell_18650_001"
    assert "state_of_health_pct" in data
    assert "internal_resistance_growth" in data
    assert "remaining_useful_life_cycles" in data
    assert data["status"] == "success"


# ---------------------------------------------------------------------------
# 2. Service Unit Tests
# ---------------------------------------------------------------------------
def test_prediction_service():
    service = PredictionService()
    res = service.predict_temperature({
        "current": 5.0,
        "voltage": 4.0,
        "soc": 0.8,
        "ambient_temp": 25.0,
        "c_rate": 2.0,
        "battery_type": "cylindrical"
    })
    assert res["status"] == "success"
    assert res["max_temp"] >= 25.0


def test_battery_safety_agent_critical():
    agent = BatterySafetyAgent()
    res = agent.analyze_thermal_state(
        current_telemetry={"c_rate": 3.5, "battery_type": "prismatic"},
        thermal_predictions={"max_temp": 55.0}
    )
    assert res["risk_level"] == "CRITICAL"
    assert len(res["anomalies"]) >= 1


def test_recommendation_engine_critical():
    engine = RecommendationEngine()
    res = engine.generate_mitigation_actions(
        thermal_state={"risk_level": "CRITICAL", "current": 6.0, "c_rate": 4.0}
    )
    assert res["recommended_c_rate"] < 4.0
    assert res["target_cooling_coeff_h"] >= 20.0


def test_health_agent_aging():
    agent = BatteryHealthAgent()
    res = agent.evaluate_state_of_health(
        battery_id="test_cell",
        cumulative_cycles=500,
        average_operating_temp=45.0
    )
    assert res["state_of_health_pct"] < 100.0
    assert res["internal_resistance_growth"] > 1.0


def test_heatmap_generator():
    generator = HeatmapGenerator()
    res = generator.generate_3d_grid(
        sparse_predictions=[{"x": 0.5, "y": 0.5, "z": 0.5, "temp": 45.0}],
        geometry_type="prismatic"
    )
    assert res["status"] == "success"
    assert len(res["coordinates"]) > 0
