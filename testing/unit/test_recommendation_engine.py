"""
Unit Tests for Recommendation Engine (RecommendationEngine)

Tests NORMAL, WARNING, and CRITICAL recommendation outputs, rule priorities,
human-readable advice titles, descriptions, and rule registration extensibility.
"""

try:
    import pytest
except ImportError:
    pass
from backend.services.recommendation_engine import RecommendationEngine


class TestRecommendationEngine:
    """Test suite for RecommendationEngine."""

    def setup_method(self):
        self.engine = RecommendationEngine()

    # ── 1. NORMAL Cases ───────────────────────────────────────────────────────

    def test_normal_operation_recommendation(self):
        """Validates that normal operating state returns LOW priority normal advice."""
        prediction = {"max_temp": 32.0, "ambient_temp": 25.0, "c_rate": 1.0, "current": 3.0}
        safety = {"safety_level": "NORMAL", "risk_score": 0.1}

        rec = self.engine.get_recommendation(prediction, safety)

        assert rec["title"] == "Battery is operating normally."
        assert rec["priority"] == "LOW"
        assert "within optimal" in rec["description"].lower()

    # ── 2. WARNING Cases ──────────────────────────────────────────────────────

    def test_warning_fast_charging_recommendation(self):
        """Validates fast charging warning triggers 'Reduce charging speed' recommendation."""
        prediction = {"max_temp": 48.0, "ambient_temp": 28.0, "c_rate": 3.0, "current": 12.0}
        safety = {"safety_level": "WARNING", "risk_score": 0.5}

        rec = self.engine.get_recommendation(prediction, safety)

        assert rec["title"] == "Reduce charging speed."
        assert rec["priority"] == "HIGH"
        assert "throttle charging" in rec["description"].lower()

    def test_warning_high_ambient_temperature_recommendation(self):
        """Validates ambient temp ≥ 40°C triggers 'Move battery away from heat' recommendation."""
        prediction = {"max_temp": 43.0, "ambient_temp": 42.0, "c_rate": 1.0, "current": 2.0}
        safety = {"safety_level": "WARNING", "risk_score": 0.4}

        rec = self.engine.get_recommendation(prediction, safety)

        assert rec["title"] == "Move battery away from heat."
        assert rec["priority"] == "HIGH"

    def test_warning_moderate_cooling_recommendation(self):
        """Validates moderate temp warning triggers cooling recommendation."""
        prediction = {"max_temp": 46.0, "ambient_temp": 25.0, "c_rate": 1.0, "current": 3.0}
        safety = {"safety_level": "WARNING", "risk_score": 0.45}

        rec = self.engine.get_recommendation(prediction, safety)

        assert rec["priority"] in ("HIGH", "MEDIUM")

    # ── 3. CRITICAL Cases ─────────────────────────────────────────────────────

    def test_critical_core_overheating_recommendation(self):
        """Validates critical temperature triggers CRITICAL emergency action recommendation."""
        prediction = {"max_temp": 58.0, "ambient_temp": 30.0, "c_rate": 3.5, "current": 15.0}
        safety = {"safety_level": "CRITICAL", "risk_score": 0.9}

        rec = self.engine.get_recommendation(prediction, safety)

        assert rec["title"] == "Stop charging immediately & activate cooling."
        assert rec["priority"] == "CRITICAL"
        assert "disconnect" in rec["description"].lower()

    # ── 4. Extensibility & Custom Rule Registration ──────────────────────────

    def test_register_custom_rule(self):
        """Validates adding a custom recommendation rule easily."""
        custom_engine = RecommendationEngine()
        custom_engine.register_rule(
            rule_id="R999_CUSTOM_TEST",
            title="Custom Isolation Alert",
            description="Custom safety isolation active.",
            priority="CRITICAL",
            evaluator=lambda p, s: p.get("custom_flag") is True,
        )

        prediction = {"max_temp": 35.0, "ambient_temp": 25.0, "custom_flag": True}
        safety = {"safety_level": "NORMAL", "risk_score": 0.1}

        rec = custom_engine.get_recommendation(prediction, safety)

        assert rec["title"] == "Custom Isolation Alert"
        assert rec["priority"] == "CRITICAL"

    def test_defensive_float_parsing_with_none_values(self):
        """QA-02: Validates that None or invalid numeric values in prediction dict do not crash evaluators."""
        prediction = {"max_temp": None, "ambient_temp": None, "c_rate": None, "current": "invalid"}
        safety = {"safety_level": "NORMAL", "risk_score": 0.1}

        rec = self.engine.get_recommendation(prediction, safety)
        assert rec["title"] == "Battery is operating normally."
        assert rec["priority"] == "LOW"

