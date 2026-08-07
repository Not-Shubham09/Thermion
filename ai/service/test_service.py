"""
Verification Test Script for Thermion AI Production Subsystem Interface
"""

import os
import sys
import json
import time

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.service import predict_battery_state

def test_ai_subsystem():
    print("=== TESTING THERMION AI SINGLE SERVICE INTERFACE ===")
    
    sensor_input = {
        "current": 45.0,
        "voltage": 3.42,
        "temperature": 28.5,
        "ambient_temperature": 25.0,
        "soc": 0.85
    }

    start_time = time.time()
    response = predict_battery_state(sensor_input)
    latency_ms = (time.time() - start_time) * 1000.0

    print(f"Inference Latency: {latency_ms:.2f} ms")
    
    # Test JSON Serializability
    json_str = json.dumps(response, indent=2)
    print("JSON Output Verification:")
    print(json_str)

    # Verify Required Fields
    required_fields = [
        "predicted_temperature", "predicted_soc", "health_score",
        "thermal_risk", "confidence", "recommendation",
        "fault_detection", "max_temp", "avg_temp", "temp_distribution"
    ]

    for field in required_fields:
        assert field in response, f"Missing required field: {field}"

    print("\n[SUCCESS] All required fields present and JSON serializable!")
    print("[SUCCESS] Inference executed cleanly on CPU!")

if __name__ == "__main__":
    test_ai_subsystem()
