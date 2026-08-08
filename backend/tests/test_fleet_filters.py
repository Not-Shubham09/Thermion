"""
Unit tests for Battery Health Fleet Filtering API (/api/v1/health/fleet).
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_get_all_fleet_records():
    """Test retrieving complete battery list without active filters."""
    res = client.get("/api/v1/health/fleet")
    assert res.status_code == 200
    data = res.json()
    assert data["total_count"] == 12
    assert data["filtered_count"] == 12
    assert len(data["batteries"]) == 12


def test_filter_by_soh():
    """Test SOH level filtering (HEALTHY, WARNING, CRITICAL)."""
    # 1. Healthy
    res_h = client.get("/api/v1/health/fleet?soh=HEALTHY")
    assert res_h.status_code == 200
    b_h = res_h.json()["batteries"]
    assert all(item["soh_status"] == "HEALTHY" for item in b_h)
    assert all(item["state_of_health_pct"] >= 90.0 for item in b_h)

    # 2. Warning
    res_w = client.get("/api/v1/health/fleet?soh=WARNING")
    assert res_w.status_code == 200
    b_w = res_w.json()["batteries"]
    assert all(item["soh_status"] == "WARNING" for item in b_w)
    assert all(80.0 <= item["state_of_health_pct"] < 90.0 for item in b_w)

    # 3. Critical
    res_c = client.get("/api/v1/health/fleet?soh=CRITICAL")
    assert res_c.status_code == 200
    b_c = res_c.json()["batteries"]
    assert all(item["soh_status"] == "CRITICAL" for item in b_c)
    assert all(item["state_of_health_pct"] < 80.0 for item in b_c)


def test_filter_by_thermal_risk():
    """Test Thermal Risk filtering (NORMAL, WARNING, CRITICAL)."""
    # 1. Normal / Safe
    res_n = client.get("/api/v1/health/fleet?risk=NORMAL")
    assert res_n.status_code == 200
    assert all(item["risk_level"] in ["NORMAL", "SAFE"] for item in res_n.json()["batteries"])

    # 2. Warning
    res_w = client.get("/api/v1/health/fleet?risk=WARNING")
    assert res_w.status_code == 200
    assert all(item["risk_level"] == "WARNING" for item in res_w.json()["batteries"])

    # 3. Critical
    res_c = client.get("/api/v1/health/fleet?risk=CRITICAL")
    assert res_c.status_code == 200
    assert all(item["risk_level"] == "CRITICAL" for item in res_c.json()["batteries"])


def test_filter_by_rul_category():
    """Test Remaining Useful Life filtering (HIGH, MEDIUM, LOW)."""
    # 1. High (>= 500)
    res_h = client.get("/api/v1/health/fleet?rul=HIGH")
    assert res_h.status_code == 200
    assert all(item["remaining_useful_life_cycles"] >= 500 for item in res_h.json()["batteries"])

    # 2. Medium (200 - 500)
    res_m = client.get("/api/v1/health/fleet?rul=MEDIUM")
    assert res_m.status_code == 200
    assert all(200 <= item["remaining_useful_life_cycles"] < 500 for item in res_m.json()["batteries"])

    # 3. Low (< 200)
    res_l = client.get("/api/v1/health/fleet?rul=LOW")
    assert res_l.status_code == 200
    assert all(item["remaining_useful_life_cycles"] < 200 for item in res_l.json()["batteries"])


def test_search_by_battery_id():
    """Test search functionality by battery ID."""
    res = client.get("/api/v1/health/fleet?search=CELL_1_4")
    assert res.status_code == 200
    data = res.json()
    assert data["filtered_count"] == 1
    assert data["batteries"][0]["battery_id"] == "CELL_1_4"


def test_combined_multiple_filters():
    """Test combining Thermal Risk=CRITICAL, SOH=CRITICAL, RUL=LOW."""
    res = client.get("/api/v1/health/fleet?risk=CRITICAL&soh=CRITICAL&rul=LOW")
    assert res.status_code == 200
    data = res.json()
    assert data["filtered_count"] == 2
    for b in data["batteries"]:
        assert b["risk_level"] == "CRITICAL"
        assert b["soh_status"] == "CRITICAL"
        assert b["rul_category"] == "LOW"


def test_no_matching_results():
    """Test filtering with no matching records returns empty list and 0 count."""
    res = client.get("/api/v1/health/fleet?search=non_existent_battery_xyz_999")
    assert res.status_code == 200
    data = res.json()
    assert data["filtered_count"] == 0
    assert len(data["batteries"]) == 0
