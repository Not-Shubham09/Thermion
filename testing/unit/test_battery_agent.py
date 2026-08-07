"""
Unit Tests for Battery Safety Agent (BatterySafetyAgent)

Tests NORMAL, WARNING, and CRITICAL safety level classifications,
multi-factor risk scoring, reason flags, and custom threshold configurations.
"""

try:
    import pytest
except ImportError:
    pass
from backend.services.battery_agent import BatterySafetyAgent, AgentConfig


class TestBatterySafetyAgent:
    """Test suite for BatterySafetyAgent."""

    def setup_method(self):
        self.agent = BatterySafetyAgent()

    # ── 1. NORMAL Cases ───────────────────────────────────────────────────────

    def test_analyze_normal_operation(self):
        """Validates that nominal parameters produce NORMAL safety classification."""
        data = {
            "battery_temp": 30.0,
            "ambient_temp": 25.0,
            "voltage": 3.8,
            "current": 5.0,
            "is_charging": True,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "NORMAL"
        assert result["risk_score"] < 0.4
        assert "safe operating bounds" in result["reason"].lower()
        assert "continue normal operation" in result["action"].lower()

    # ── 2. WARNING Cases ──────────────────────────────────────────────────────

    def test_analyze_warning_elevated_temperature(self):
        """Validates elevated temperature (45°C - 55°C) triggers WARNING."""
        data = {
            "battery_temp": 50.0,
            "ambient_temp": 28.0,
            "voltage": 3.7,
            "current": 5.0,
            "is_charging": True,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "WARNING"
        assert 0.35 <= result["risk_score"] < 0.7
        assert "warning zone" in result["reason"].lower()
        assert "reduce charge" in result["action"].lower()

    def test_analyze_warning_large_thermal_delta(self):
        """Validates core-ambient thermal delta ≥ 20°C triggers WARNING."""
        data = {
            "battery_temp": 44.0,
            "ambient_temp": 22.0,  # ΔT = 22°C
            "voltage": 3.8,
            "current": 3.0,
            "is_charging": True,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "WARNING"
        assert "cooling marginal" in result["reason"].lower()

    def test_analyze_warning_low_voltage(self):
        """Validates low voltage (< 2.8V) triggers WARNING overdischarge risk."""
        data = {
            "battery_temp": 32.0,
            "ambient_temp": 25.0,
            "voltage": 2.7,
            "current": -2.0,
            "is_charging": False,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "WARNING"
        assert "overdischarge risk" in result["reason"].lower()

    # ── 3. CRITICAL Cases ─────────────────────────────────────────────────────

    def test_analyze_critical_high_temperature(self):
        """Validates core temperature ≥ 55°C triggers CRITICAL status."""
        data = {
            "battery_temp": 58.0,
            "ambient_temp": 30.0,
            "voltage": 3.6,
            "current": 10.0,
            "is_charging": True,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "CRITICAL"
        assert result["risk_score"] >= 0.5
        assert "critical threshold" in result["reason"].lower()
        assert "stop charging" in result["action"].lower()

    def test_analyze_critical_thermal_runaway(self):
        """Validates core temperature ≥ 60°C flags thermal runaway risk."""
        data = {
            "battery_temp": 63.0,
            "ambient_temp": 30.0,
            "voltage": 3.5,
            "current": 12.0,
            "is_charging": True,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "CRITICAL"
        assert "thermal runaway" in result["reason"].lower()

    def test_analyze_critical_severe_overdischarge(self):
        """Validates voltage ≤ 2.5V triggers CRITICAL overdischarge status."""
        data = {
            "battery_temp": 35.0,
            "ambient_temp": 25.0,
            "voltage": 2.4,
            "current": -8.0,
            "is_charging": False,
        }
        result = self.agent.analyze(data)

        assert result["safety_level"] == "CRITICAL"
        assert "critical overdischarge" in result["reason"].lower()

    # ── 4. Custom Configuration ───────────────────────────────────────────────

    def test_custom_agent_config_thresholds(self):
        """Validates that custom AgentConfig overrides default thresholds."""
        custom_cfg = AgentConfig(temp_warning=40.0, temp_critical=50.0)
        custom_agent = BatterySafetyAgent(config=custom_cfg)

        data = {
            "battery_temp": 42.0,  # Below default (45°C), but above custom_warning (40°C)
            "ambient_temp": 25.0,
            "voltage": 3.8,
            "current": 2.0,
            "is_charging": True,
        }
        result = custom_agent.analyze(data)

        assert result["safety_level"] == "WARNING"
