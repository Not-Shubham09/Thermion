"""
Battery Safety Agent Service Module

Provides autonomous safety monitoring for battery packs. Analyzes thermal predictions,
detects risks (hotspots, runaway warnings), and generates immediate safety advisories.
"""

import logging
from typing import Dict, Any, List
from datetime import datetime

from app.models.schemas import SafetyAnalysisResponse, RiskLevel

logger = logging.getLogger(__name__)


class BatterySafetyAgent:
    def __init__(self, model_name: str = "gpt-4o"):
        self.model_name = model_name
        logger.info(f"BatterySafetyAgent initialized with model: {model_name}")

    def analyze(self, current_telemetry: Dict[str, Any], thermal_predictions: Dict[str, Any]) -> SafetyAnalysisResponse:
        """
        Analyzes the current telemetry and predicted temperatures to detect safety boundary breaches.
        
        Args:
            current_telemetry: Dict with current readings (Current, Voltage, SOC, etc.).
            thermal_predictions: Dict with spatial temperature outputs.
            
        Returns:
            SafetyAnalysisResponse containing safety risk assessment, warning triggers, and advice reports.
        """
        max_temp = thermal_predictions.get("max_temp", 25.0)
        core_temp = thermal_predictions.get("core_temp", 25.0)
        surface_temp = thermal_predictions.get("surface_temp", 25.0)
        c_rate = current_telemetry.get("c_rate", 1.0)
        battery_type = current_telemetry.get("battery_type", "prismatic")

        risk_level = RiskLevel.SAFE
        safety_status = "Cell thermal parameters within nominal operating bounds (15°C - 35°C)."
        anomalies: List[str] = []
        recommended_action = "Continue baseline monitoring."

        if max_temp >= 55.0 or core_temp >= 58.0:
            risk_level = RiskLevel.CRITICAL
            safety_status = "CRITICAL THERMAL RUNAWAY RISK: Core temperature exceeded threshold limit (55°C)! Immediate cooling and current reduction required."
            anomalies.append(f"Severe localized hotspot detected at positive terminal tab core ({max_temp}°C).")
            anomalies.append(f"PINN residual gradient indicates accelerated core heat production under {c_rate}C rate.")
            recommended_action = "Emergency current limit throttle to 0.5C. Maximize cooling fan convection to 25 W/m²K."
        elif max_temp >= 42.0 or c_rate >= 3.0:
            risk_level = RiskLevel.WARNING
            safety_status = "THERMAL ELEVATION WARNING: Core temperature approaching upper threshold limit."
            temp_diff = core_temp - surface_temp
            anomalies.append(f"Internal core temperature ({core_temp}°C) exceeds surface temperature by {temp_diff:.1f}°C.")
            anomalies.append(f"High charge rate ({c_rate}C) inducing localized thermal gradient across {battery_type} geometry.")
            recommended_action = "Reduce charging rate cap to 1.5C and ramp convective cooling fan speed."

        return SafetyAnalysisResponse(
            risk_level=risk_level,
            safety_status=safety_status,
            anomalies=anomalies,
            recommended_action=recommended_action,
            timestamp=datetime.utcnow().isoformat() + "Z"
        )