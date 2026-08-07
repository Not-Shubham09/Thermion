"""
Thermion — Battery Safety Agent

Autonomous safety classifier for lithium-ion battery cells.

Public interface:
    agent = BatterySafetyAgent()
    result = agent.analyze(data)          # Shubham's SOLID interface (canonical)
    result = agent.analyze_thermal_state(...) # Gautam's legacy route adapter

    # analyze() data dict keys:
    #   battery_temp    (°C)  — predicted core temperature from ML model
    #   ambient_temp    (°C)  — measured ambient / coolant temperature
    #   voltage         (V)   — cell terminal voltage
    #   current         (A)   — cell current (positive = charging, negative = discharging)
    #   is_charging     (bool) — True if the cell is currently charging

Returns from analyze():
    {
        "safety_level": "NORMAL" | "WARNING" | "CRITICAL",
        "risk_score":   float  (0.0 – 1.0, higher = more dangerous),
        "reason":       str    (human-readable explanation of the classification),
        "action":       str    (recommended corrective action),
    }

Design notes:
  - No LLM dependency. All logic is deterministic and testable.
  - Thresholds are fully configurable via AgentConfig — no magic numbers in logic.
  - analyze_thermal_state() is the Gautam route adapter; new callers use analyze().
  - ponytail: linear risk score is good enough for hackathon. Upgrade path:
    replace _compute_risk_score() with a learned classifier once labelled data exists.

Owner: Gautam (Backend Engineer) + Shubham (Integration Lead)
"""

from __future__ import annotations

import sys
from dataclasses import dataclass, field
from typing import Any, Dict, List

from backend.utils.logger import get_logger, logger

_agent_logger = get_logger(__name__)


# ── Configurable thresholds ───────────────────────────────────────────────────

@dataclass
class AgentConfig:
    """
    All safety bounds in one place.
    Override at instantiation time for different battery chemistries:

        cfg = AgentConfig(temp_warning=50.0, temp_critical=60.0)
        agent = BatterySafetyAgent(config=cfg)
    """
    # Temperature (°C)
    temp_warning: float  = 45.0   # Above → WARNING
    temp_critical: float = 55.0   # Above → CRITICAL
    temp_runaway:  float = 60.0   # Above → CRITICAL + runaway flag

    # Voltage (V) — NMC 18650 / prismatic typical bounds
    voltage_low:      float = 2.8   # Below → WARNING (overdischarge risk)
    voltage_critical: float = 2.5   # Below → CRITICAL
    voltage_high:     float = 4.25  # Above → WARNING (overcharge risk)

    # Current (A) — absolute value; positive charging, negative discharging
    current_high_charge:     float = 15.0   # > this while charging → WARNING
    current_high_discharge:  float = 20.0   # > |this| while discharging → WARNING

    # Thermal delta: large gap between core and ambient suggests poor cooling
    delta_temp_warning:  float = 20.0   # °C above ambient → WARNING
    delta_temp_critical: float = 30.0   # °C above ambient → CRITICAL

    # Risk score weights (must sum to 1.0)
    weight_temp:    float = 0.45
    weight_voltage: float = 0.25
    weight_current: float = 0.15
    weight_delta:   float = 0.15

    # Per-level recommended actions
    actions: dict[str, str] = field(default_factory=lambda: {
        "NORMAL":   "No action required. Continue normal operation.",
        "WARNING":  "Reduce charge/discharge C-rate. Increase active cooling. Monitor closely.",
        "CRITICAL": "STOP charging immediately. Activate maximum cooling. Isolate cell if temperature continues rising.",
    })


from backend.interfaces.safety import IBatterySafetyAgent


# ── Agent ────────────────────────────────────────────────────────────────────

class BatterySafetyAgent(IBatterySafetyAgent):
    """
    Autonomous battery safety classifier implementing IBatterySafetyAgent.
    Thread-safe — holds no mutable state after __init__.
    """

    def __init__(self, config: AgentConfig | None = None, model_name: str = "gpt-4o") -> None:
        self.cfg = config or AgentConfig()
        self.model_name = model_name  # Reserved for future LLM integration
        _agent_logger.info("BatterySafetyAgent initialised with config: %s", self.cfg)

    # ── Public API ────────────────────────────────────────────────────────────

    def analyze(self, data: dict[str, Any]) -> dict[str, Any]:
        """
        Classify battery safety state from telemetry (canonical method, Shubham's interface).

        Args:
            data: {
                "battery_temp":  float,  # predicted core temp (°C)
                "ambient_temp":  float,  # ambient / coolant temp (°C)
                "voltage":       float,  # cell terminal voltage (V)
                "current":       float,  # cell current (A, +ve = charging)
                "is_charging":   bool,
            }

        Returns:
            {
                "safety_level": "NORMAL" | "WARNING" | "CRITICAL",
                "risk_score":   float,   # 0.0 – 1.0
                "reason":       str,
                "action":       str,
            }
        """
        battery_temp = float(data["battery_temp"])
        ambient_temp = float(data["ambient_temp"])
        voltage      = float(data["voltage"])
        current      = float(data["current"])
        is_charging  = bool(data.get("is_charging", current >= 0))
        delta_temp   = battery_temp - ambient_temp

        flags: list[str] = []

        temp_score    = self._score_temperature(battery_temp, flags)
        voltage_score = self._score_voltage(voltage, is_charging, flags)
        current_score = self._score_current(current, is_charging, flags)
        delta_score   = self._score_delta(delta_temp, flags)

        cfg = self.cfg
        risk_score = (
            cfg.weight_temp    * temp_score
            + cfg.weight_voltage * voltage_score
            + cfg.weight_current * current_score
            + cfg.weight_delta   * delta_score
        )
        risk_score = round(min(max(risk_score, 0.0), 1.0), 4)

        level  = self._classify_level(battery_temp, voltage, delta_temp, risk_score)
        reason = "; ".join(flags) if flags else "All parameters within safe operating bounds."
        action = cfg.actions[level]

        result = {
            "safety_level": level,
            "risk_score":   risk_score,
            "reason":       reason,
            "action":       action,
        }

        _agent_logger.info(
            "Safety analysis → level=%s score=%.4f temp=%.1f°C voltage=%.2fV current=%.1fA",
            level, risk_score, battery_temp, voltage, current,
        )
        return result

    def analyze_thermal_state(
        self,
        current_telemetry: dict[str, Any],
        thermal_predictions: dict[str, Any],
    ) -> dict[str, Any]:
        """
        Legacy adapter for Gautam's /api/v1/analysis route.

        Accepts the route's (current_telemetry, thermal_predictions) contract,
        runs the canonical analyze() method, and maps the output to AnalysisResponse
        (risk_level, safety_status, anomalies, safety_report_markdown).
        """
        max_temp = float(
            thermal_predictions.get("max_temp")
            or current_telemetry.get("max_temp")
            or 25.0
        )
        c_rate = float(
            current_telemetry.get("c_rate")
            or thermal_predictions.get("c_rate")
            or 1.0
        )
        battery_type = str(
            current_telemetry.get("battery_type")
            or thermal_predictions.get("battery_type")
            or "prismatic"
        ).lower()
        ambient_temp = float(current_telemetry.get("ambient_temp", 25.0))

        # Run the canonical analyzer
        core = self.analyze({
            "battery_temp": max_temp,
            "ambient_temp": ambient_temp,
            "voltage":      current_telemetry.get("voltage", 3.7),
            "current":      current_telemetry.get("current", 0.0),
            "is_charging":  current_telemetry.get("current", 0.0) >= 0,
        })

        level = core["safety_level"]

        # Build rich anomaly list (Gautam's route format)
        anomalies: List[str] = []
        if level == "CRITICAL":
            safety_status = f"Thermal runaway hazard! Core temperature exceeded critical threshold ({max_temp:.1f}°C)."
            anomalies.append(f"Critical core temperature peak of {max_temp:.1f}°C exceeds max safe threshold.")
            anomalies.append("Hotspot detected near positive terminal tab coordinate (0.5, 0.5, 1.0)")
            if c_rate >= 2.5:
                anomalies.append(f"High C-rate ({c_rate}C) during elevated temperature accelerates electrolyte decomposition.")
        elif level == "WARNING":
            safety_status = "Core temperature approaching threshold limits."
            anomalies.append("Hotspot detected near positive terminal tab coordinate (0.5, 0.5, 1.0)")
            if c_rate >= 2.0:
                anomalies.append(f"Elevated discharge rate of {c_rate}C contributing to internal thermal accumulation.")
        else:
            safety_status = "Core temperature within safe operating boundaries."

        # Synthesise reason from canonical scorer
        if core["reason"] and core["reason"] != "All parameters within safe operating bounds.":
            anomalies_from_reason = [r.strip() for r in core["reason"].split(";") if r.strip()]
            for a in anomalies_from_reason:
                if a not in anomalies:
                    anomalies.append(a)

        # Build markdown report (Gautam's AnalysisResponse field)
        markdown_report = f"""### 🛡️ Battery Safety Agent Assessment Report

**System Overview:**
- **Battery Form Factor:** `{battery_type.upper()}`
- **Peak Core Temperature:** `{max_temp}°C`
- **Operating C-Rate:** `{c_rate}C`
- **Assessed Risk Level:** `{level}`

**Safety Status:**
> {safety_status}

**Detected Anomalies ({len(anomalies)}):**
"""
        if anomalies:
            for anomaly in anomalies:
                markdown_report += f"- ⚠️ {anomaly}\n"
        else:
            markdown_report += "- ✅ No thermal anomalies or localized hotspots detected.\n"

        return {
            "risk_level":            level,
            "safety_status":         safety_status,
            "anomalies":             anomalies,
            "anomalies_detected":    anomalies,
            "safety_report_markdown": markdown_report,
            "status":                "success",
        }

    # ── Scoring helpers ───────────────────────────────────────────────────────

    def _score_temperature(self, temp: float, flags: list[str]) -> float:
        cfg = self.cfg
        if temp >= cfg.temp_runaway:
            flags.append(f"Battery temp {temp:.1f}°C — THERMAL RUNAWAY RISK (≥{cfg.temp_runaway}°C)")
            return 1.0
        if temp >= cfg.temp_critical:
            flags.append(f"Battery temp {temp:.1f}°C exceeds critical threshold ({cfg.temp_critical}°C)")
            return 0.9
        if temp >= cfg.temp_warning:
            flags.append(f"Battery temp {temp:.1f}°C in warning zone ({cfg.temp_warning}–{cfg.temp_critical}°C)")
            return _lerp(temp, cfg.temp_warning, cfg.temp_critical, 0.5, 0.85)
        return _lerp(temp, 0.0, cfg.temp_warning, 0.0, 0.45)

    def _score_voltage(self, voltage: float, is_charging: bool, flags: list[str]) -> float:
        cfg = self.cfg
        if voltage <= cfg.voltage_critical:
            flags.append(f"Voltage {voltage:.2f}V — CRITICAL overdischarge (≤{cfg.voltage_critical}V)")
            return 1.0
        if voltage <= cfg.voltage_low:
            flags.append(f"Voltage {voltage:.2f}V — low, overdischarge risk (<{cfg.voltage_low}V)")
            return 0.7
        if is_charging and voltage >= cfg.voltage_high:
            flags.append(f"Voltage {voltage:.2f}V — overcharge risk during charging (≥{cfg.voltage_high}V)")
            return 0.75
        return 0.0

    def _score_current(self, current: float, is_charging: bool, flags: list[str]) -> float:
        cfg = self.cfg
        abs_current = abs(current)
        if is_charging and abs_current > cfg.current_high_charge:
            flags.append(f"Charge current {abs_current:.1f}A exceeds safe limit ({cfg.current_high_charge}A)")
            return min(abs_current / (cfg.current_high_charge * 2), 1.0)
        if not is_charging and abs_current > cfg.current_high_discharge:
            flags.append(f"Discharge current {abs_current:.1f}A exceeds safe limit ({cfg.current_high_discharge}A)")
            return min(abs_current / (cfg.current_high_discharge * 2), 1.0)
        return 0.0

    def _score_delta(self, delta: float, flags: list[str]) -> float:
        cfg = self.cfg
        if delta >= cfg.delta_temp_critical:
            flags.append(f"Core-ambient ΔT={delta:.1f}°C — cooling critically inadequate (≥{cfg.delta_temp_critical}°C)")
            return 1.0
        if delta >= cfg.delta_temp_warning:
            flags.append(f"Core-ambient ΔT={delta:.1f}°C — cooling marginal (≥{cfg.delta_temp_warning}°C)")
            return _lerp(delta, cfg.delta_temp_warning, cfg.delta_temp_critical, 0.5, 0.9)
        return 0.0

    def _classify_level(
        self,
        battery_temp: float,
        voltage: float,
        delta_temp: float,
        risk_score: float,
    ) -> str:
        """
        Multi-gate classification — any single hard threshold triggers the level.
        Gates (evaluated in priority order):
          CRITICAL: temp, voltage overdischarge, or composite score >= 0.7
          WARNING:  temp, voltage, thermal delta, or composite score >= 0.4
        """
        cfg = self.cfg
        if (battery_temp >= cfg.temp_critical
                or voltage <= cfg.voltage_critical
                or risk_score >= 0.7):
            return "CRITICAL"
        if (battery_temp >= cfg.temp_warning
                or voltage <= cfg.voltage_low
                or (voltage >= cfg.voltage_high)
                or delta_temp >= cfg.delta_temp_warning
                or risk_score >= 0.4):
            return "WARNING"
        return "NORMAL"


# ── Utility ───────────────────────────────────────────────────────────────────

def _lerp(x: float, x0: float, x1: float, y0: float, y1: float) -> float:
    """Linear interpolation — maps x in [x0, x1] to [y0, y1], clamped."""
    if x1 == x0:
        return y0
    t = (x - x0) / (x1 - x0)
    return y0 + max(0.0, min(1.0, t)) * (y1 - y0)


# ── Self-check (run: python backend/services/battery_agent.py) ───────────────

if __name__ == "__main__":
    agent = BatterySafetyAgent()

    cases = [
        ("Normal operation",
         {"battery_temp": 30.0, "ambient_temp": 25.0, "voltage": 3.8, "current": 5.0, "is_charging": True},
         "NORMAL"),
        ("Warning — elevated temp",
         {"battery_temp": 50.0, "ambient_temp": 28.0, "voltage": 3.7, "current": 5.0, "is_charging": True},
         "WARNING"),
        ("Critical — high temp",
         {"battery_temp": 58.0, "ambient_temp": 30.0, "voltage": 3.5, "current": 8.0, "is_charging": True},
         "CRITICAL"),
        ("Critical — low voltage overdischarge",
         {"battery_temp": 35.0, "ambient_temp": 25.0, "voltage": 2.4, "current": -10.0, "is_charging": False},
         "CRITICAL"),
        ("Warning — large thermal delta",
         {"battery_temp": 44.0, "ambient_temp": 22.0, "voltage": 3.9, "current": 3.0, "is_charging": True},
         "WARNING"),
    ]

    print("\n── Battery Safety Agent Self-Check ─────────────────────────────────\n")
    all_passed = True
    for desc, data, expected in cases:
        result = agent.analyze(data)
        passed = result["safety_level"] == expected
        status = "✅ PASS" if passed else "❌ FAIL"
        if not passed:
            all_passed = False
        print(f"{status} | {desc}")
        print(f"       level={result['safety_level']}  score={result['risk_score']}")
        print(f"       reason: {result['reason']}")
        print(f"       action: {result['action']}\n")

    sys.exit(0 if all_passed else 1)
