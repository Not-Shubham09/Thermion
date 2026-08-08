"""
Unit tests for Downloadable Battery Health PDF Report API (/api/v1/health/battery/{battery_id}/report).
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_download_valid_battery_pdf_report():
    """Test generating and downloading a valid PDF report for cell_18650_001."""
    res = client.get("/api/v1/health/battery/cell_18650_001/report")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert "Thermion_Battery_Health_Report_cell_18650_001.pdf" in res.headers["content-disposition"]
    
    pdf_bytes = res.content
    assert len(pdf_bytes) > 500
    assert pdf_bytes.startswith(b"%PDF-")


def test_download_different_battery_pdf_report():
    """Test generating report for a different cell ID (CELL_1_4) with critical thermal risk."""
    res = client.get("/api/v1/health/battery/CELL_1_4/report")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    
    pdf_bytes = res.content
    assert pdf_bytes.startswith(b"%PDF-")


def test_download_invalid_battery_pdf_report():
    """Test that an invalid non-existent battery ID returns 404 error."""
    res = client.get("/api/v1/health/battery/invalid_non_existent_id_9999/report")
    assert res.status_code == 404
    data = res.json()
    assert "was not found" in data["detail"]
