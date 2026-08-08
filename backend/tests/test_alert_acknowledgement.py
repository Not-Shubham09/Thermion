"""
Unit tests for Battery Alert Acknowledgement API & Persistence Service.
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_sample_alert_acknowledgement_exists():
    """Verify that sample initial sample alert alt_001 exists out of the box."""
    response = client.get("/api/v1/alerts/acknowledgements/alt_001")
    assert response.status_code == 200
    data = response.json()
    assert data["alert_id"] == "alt_001"
    assert data["status"] == "ACKNOWLEDGED"
    assert data["warning_type"] == "THERMAL_RISK"
    assert "technician_note" in data
    assert len(data["technician_note"]) > 0


def test_acknowledge_alert_success():
    """Test successful alert acknowledgement creation with technician note."""
    payload = {
        "alert_id": "warn_thermal_099",
        "battery_id": "cell_18650_001",
        "warning_type": "THERMAL_RISK",
        "technician_note": "Battery inspected manually. Active cooling set to max.",
        "technician_name": "Lead Technician"
    }
    response = client.post("/api/v1/alerts/acknowledge", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["alert_id"] == "warn_thermal_099"
    assert data["status"] == "ACKNOWLEDGED"
    assert data["technician_note"] == "Battery inspected manually. Active cooling set to max."
    assert "acknowledged_at" in data

    # Verify persistent retrieval
    get_res = client.get("/api/v1/alerts/acknowledgements/warn_thermal_099")
    assert get_res.status_code == 200
    get_data = get_res.json()
    assert get_data["status"] == "ACKNOWLEDGED"
    assert get_data["technician_note"] == "Battery inspected manually. Active cooling set to max."


def test_acknowledge_degradation_warning():
    """Test acknowledging a battery State of Health degradation warning."""
    payload = {
        "alert_id": "warn_deg_cell_002",
        "battery_id": "cell_prismatic_002",
        "warning_type": "DEGRADATION",
        "technician_note": "SOH below 80%. Cell scheduled for balancing cycle.",
        "technician_name": "Senior Reliability Engineer"
    }
    response = client.post("/api/v1/alerts/acknowledge", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["warning_type"] == "DEGRADATION"
    assert data["status"] == "ACKNOWLEDGED"


def test_get_all_acknowledgements():
    """Test retrieving dictionary of all acknowledgements."""
    response = client.get("/api/v1/alerts/acknowledgements")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)
    assert "alt_001" in data


def test_acknowledge_invalid_empty_id():
    """Test validation error when alert_id is blank."""
    payload = {"alert_id": "   ", "technician_note": "Invalid note"}
    response = client.post("/api/v1/alerts/acknowledge", json=payload)
    assert response.status_code in [400, 422]


def test_get_unacknowledged_alert_returns_404():
    """Test 404 response for non-existent / unacknowledged alert ID."""
    response = client.get("/api/v1/alerts/acknowledgements/non_existent_alert_xyz")
    assert response.status_code == 404
