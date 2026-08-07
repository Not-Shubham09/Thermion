"""
Thermion — Recommendation Engine

Rule-based decision engine that analyzes thermal predictions and safety agent results
to produce human-readable, prioritized operational recommendations.

Public interface:
    engine = RecommendationEngine()
    result = engine.get_recommendation(prediction_result, safety_result)

Returns:
    {
        "title": "Reduce charging speed",
        "description": "High C-rate is causing rapid thermal accumulation...",
        "priority": "HIGH"  # "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"
    }

Design notes:
  - Fully extensible via rule registration (engine.register_rule(...)).
  - Rule evaluation is deterministic, fast, and independent of external APIs.
  - Legacy adapter generate_mitigation_actions() retained for backend/api/routes.py integration.

Owner: Gautam (Backend Engineer)
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Optional

from backend.utils.logger import get_logger, logger

_reco_logger = get_logger(__name__)


# Priority levels ordered by severity
PRIORITY_ORDER = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}


@dataclass
class RecommendationRule:
    """
    Modular recommendation rule.
    Each rule has a unique ID, title, description, priority, and evaluator function.
    """
    rule_id: str
    title: str
    description: str
    priority: str
    evaluator: Callable[[Dict[str, Any], Dict[str, Any]], bool]

    def evaluate(self, prediction: Dict[str, Any], safety: Dict[str, Any]) -> Optional[Dict[str, str]]:
        try:
            if self.evaluator(prediction, safety):
                return {
                    "title": self.title,
                    "description": self.description,
                    "priority": self.priority,
                }
        except Exception as e:
            logger.warning("Error evaluating rule '%s': %s", self.rule_id, e)
        return None


from backend.interfaces.recommendation import IRecommendationEngine


def _safe_float(val: Any, default: float = 0.0) -> float:
    """Safely parses input to float, falling back to default if None or invalid."""
    if val is None:
        return default
    try:
        return float(val)
    except (ValueError, TypeError):
        return default


class RecommendationEngine(IRecommendationEngine):
    """
    Rule-based recommendation engine implementing IRecommendationEngine.
    """

    def __init__(self) -> None:
        self.rules: List[RecommendationRule] = []
        self._load_default_rules()
        logger.info("RecommendationEngine initialized with %d rules", len(self.rules))

    def register_rule(
        self,
        rule_id: str,
        title: str,
        description: str,
        priority: str,
        evaluator: Callable[[Dict[str, Any], Dict[str, Any]], bool],
    ) -> None:
        """
        Easily add a new recommendation rule to the engine.
        """
        rule = RecommendationRule(rule_id, title, description, priority, evaluator)
        self.rules.append(rule)
        logger.debug("Registered recommendation rule: %s", rule_id)

    def get_recommendation(
        self,
        prediction_result: Dict[str, Any],
        battery_safety_result: Dict[str, Any],
    ) -> Dict[str, str]:
        """
        Main public interface. Analyzes prediction and safety results,
        evaluates all active rules, and returns the highest priority recommendation.

        Args:
            prediction_result: Dict with fields like max_temp, avg_temp, ambient_temp, c_rate, current, etc.
            battery_safety_result: Dict from BatterySafetyAgent with safety_level/risk_level, risk_score, reason, action, etc.

        Returns:
            {
                "title": str,
                "description": str,
                "priority": str
            }
        """
        matched_recommendations: List[Dict[str, str]] = []

        for rule in self.rules:
            rec = rule.evaluate(prediction_result, battery_safety_result)
            if rec:
                matched_recommendations.append(rec)

        if not matched_recommendations:
            # Fallback default if no rules match
            return {
                "title": "Battery is operating normally.",
                "description": "All monitored thermal and electrical parameters are within safe operating limits.",
                "priority": "LOW",
            }

        # Sort recommendations by priority (descending)
        matched_recommendations.sort(
            key=lambda r: PRIORITY_ORDER.get(r["priority"].upper(), 0),
            reverse=True,
        )

        top_recommendation = matched_recommendations[0]
        _reco_logger.info(
            "Selected top recommendation: '%s' (Priority: %s)",
            top_recommendation["title"],
            top_recommendation["priority"],
        )
        return top_recommendation

    def get_all_recommendations(
        self,
        prediction_result: Dict[str, Any],
        battery_safety_result: Dict[str, Any],
    ) -> List[Dict[str, str]]:
        """
        Evaluates all rules and returns a list of all matched recommendations sorted by priority.
        """
        matched: List[Dict[str, str]] = []
        for rule in self.rules:
            rec = rule.evaluate(prediction_result, battery_safety_result)
            if rec:
                matched.append(rec)

        matched.sort(
            key=lambda r: PRIORITY_ORDER.get(r["priority"].upper(), 0),
            reverse=True,
        )
        return matched

    def generate_mitigation_actions(
        self,
        thermal_state: Dict[str, Any],
        health_state: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Legacy adapter for API routes compatibility.
        """
        safety_level = thermal_state.get("risk_level") or thermal_state.get("safety_level") or "NORMAL"
        prediction_dummy = {
            "max_temp": thermal_state.get("max_temp", 25.0),
            "c_rate": thermal_state.get("c_rate", 1.0),
            "current": thermal_state.get("current", 0.0),
            "ambient_temp": thermal_state.get("ambient_temp", 25.0),
        }
        safety_dummy = {
            "safety_level": safety_level,
            "risk_score": 0.5 if safety_level == "WARNING" else (0.9 if safety_level == "CRITICAL" else 0.1),
        }

        rec = self.get_recommendation(prediction_dummy, safety_dummy)

        c_rate_limit = 1.0 if safety_level == "CRITICAL" else (1.5 if safety_level == "WARNING" else 2.0)
        est_temp_decrease = 8.0 if safety_level == "CRITICAL" else (4.0 if safety_level == "WARNING" else 0.0)

        return {
            "recommended_c_rate": c_rate_limit,
            "cooling_action": rec["title"] + " - " + rec["description"],
            "estimated_temp_decrease": est_temp_decrease,
            "reasons": [rec["description"]],
            "title": rec["title"],
            "description": rec["description"],
            "priority": rec["priority"],
        }

    # ── Default Rule Base ─────────────────────────────────────────────────────

    def _load_default_rules(self) -> None:
        """Populates the engine with built-in rule definitions."""

        # Rule 1: Thermal Runaway / Critical Temperature
        self.register_rule(
            rule_id="R001_CRITICAL_TEMP",
            title="Stop charging immediately & activate cooling.",
            description="Core temperature is at critical levels (≥55°C). Immediately disconnect charging power and initiate emergency cooling.",
            priority="CRITICAL",
            evaluator=lambda p, s: (
                _safe_float(p.get("max_temp"), 0.0) >= 55.0
                or s.get("safety_level") == "CRITICAL"
                or s.get("risk_level") == "CRITICAL"
            ),
        )

        # Rule 2: High Ambient Temperature / Environmental Heat
        self.register_rule(
            rule_id="R002_HIGH_AMBIENT",
            title="Move battery away from heat.",
            description="High ambient environment temperature (≥40°C) is impairing heat dissipation. Relocate battery or improve enclosure airflow.",
            priority="HIGH",
            evaluator=lambda p, s: _safe_float(p.get("ambient_temp"), 25.0) >= 40.0,
        )

        # Rule 3: Fast Charge Thermal Stress
        self.register_rule(
            rule_id="R003_FAST_CHARGE_THROTTLE",
            title="Reduce charging speed.",
            description="High charging current / C-rate (>2.0C) is causing rapid internal thermal buildup. Throttle charging speed to prevent overheating.",
            priority="HIGH",
            evaluator=lambda p, s: (
                (_safe_float(p.get("c_rate"), 0.0) >= 2.0 or _safe_float(p.get("current"), 0.0) >= 10.0)
                and (s.get("safety_level") in ("WARNING", "CRITICAL") or _safe_float(p.get("max_temp"), 0.0) >= 42.0)
            ),
        )

        # Rule 4: Moderate Temperature Warning
        self.register_rule(
            rule_id="R004_MODERATE_WARNING",
            title="Increase active cooling fans.",
            description="Battery temperature is elevated above nominal limits (≥45°C). Increase convective cooling fan speed.",
            priority="MEDIUM",
            evaluator=lambda p, s: (
                s.get("safety_level") == "WARNING"
                or s.get("risk_level") == "WARNING"
                or _safe_float(p.get("max_temp"), 0.0) >= 45.0
            ),
        )

        # Rule 5: Normal Operation
        self.register_rule(
            rule_id="R005_NORMAL_OPS",
            title="Battery is operating normally.",
            description="All thermal and electrical parameters are within optimal operating bounds. Continue regular operation.",
            priority="LOW",
            evaluator=lambda p, s: (
                s.get("safety_level", "NORMAL") == "NORMAL"
                and s.get("risk_level", "SAFE") in ("SAFE", "NORMAL")
                and _safe_float(p.get("max_temp"), 0.0) < 42.0
                and _safe_float(p.get("ambient_temp"), 25.0) < 40.0
            ),
        )


# ── Self-Check Test Suite ─────────────────────────────────────────────────────

if __name__ == "__main__":
    engine = RecommendationEngine()

    test_cases = [
        (
            "Normal Operating State",
            {"max_temp": 32.0, "ambient_temp": 25.0, "c_rate": 1.0, "current": 3.0},
            {"safety_level": "NORMAL", "risk_score": 0.1},
            "Battery is operating normally.",
            "LOW",
        ),
        (
            "High C-rate Charging Warning",
            {"max_temp": 48.0, "ambient_temp": 28.0, "c_rate": 3.0, "current": 12.0},
            {"safety_level": "WARNING", "risk_score": 0.5},
            "Reduce charging speed.",
            "HIGH",
        ),
        (
            "High Ambient Temperature",
            {"max_temp": 43.0, "ambient_temp": 42.0, "c_rate": 1.0, "current": 2.0},
            {"safety_level": "WARNING", "risk_score": 0.4},
            "Move battery away from heat.",
            "HIGH",
        ),
        (
            "Critical Core Overheating",
            {"max_temp": 58.0, "ambient_temp": 30.0, "c_rate": 3.5, "current": 15.0},
            {"safety_level": "CRITICAL", "risk_score": 0.9},
            "Stop charging immediately & activate cooling.",
            "CRITICAL",
        ),
    ]

    print("\n── Recommendation Engine Self-Check ─────────────────────────────────\n")
    all_passed = True
    for desc, pred, safety, expected_title, expected_priority in test_cases:
        res = engine.get_recommendation(pred, safety)
        passed = (res["title"] == expected_title and res["priority"] == expected_priority)
        status = "✅ PASS" if passed else "❌ FAIL"
        if not passed:
            all_passed = False
        print(f"{status} | {desc}")
        print(f"       Expected : '{expected_title}' [{expected_priority}]")
        print(f"       Got      : '{res['title']}' [{res['priority']}]")
        print(f"       Description: {res['description']}\n")

    sys.exit(0 if all_passed else 1)
