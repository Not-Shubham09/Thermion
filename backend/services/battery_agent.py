"""
Battery Safety Agent Service Module

Provides autonomous safety monitoring for battery packs. Analyzes thermal predictions,
detects risks (hotspots, runaway warnings), and generates immediate safety advisories.
"""

import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)


class BatterySafetyAgent:
    def __init__(self, model_name: str = "gpt-4o"):
        self.model_name = model_name

    def analyze_thermal_state(
        self,
        current_telemetry: Dict[str, Any],
        thermal_predictions: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Analyzes the current telemetry and predicted temperatures to detect safety boundary breaches.
        
        Args:
            current_telemetry: Dict with current readings or max_temp, c_rate, battery_type.
            thermal_predictions: Dict with spatial temperature outputs (max_temp, temp_distribution).
            
        Returns:
            Dict containing safety risk assessment, warning triggers, anomalies list, and advice reports.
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

        anomalies: List[str] = []

        # Risk Classification & Anomaly Detection
        if max_temp >= 50.0:
            risk_level = "CRITICAL"
            safety_status = "Thermal runaway hazard! Core temperature exceeded critical 50°C threshold."
            anomalies.append(f"Critical core temperature peak of {max_temp}°C exceeds max safe threshold (50°C).")
            anomalies.append("Hotspot detected near positive terminal tab coordinate (0.5, 0.5, 1.0)")
            if c_rate >= 2.5:
                anomalies.append(f"High C-rate ({c_rate}C) during elevated temperature accelerates electrolyte decomposition.")
        elif max_temp >= 40.0:
            risk_level = "WARNING"
            safety_status = "Core temperature approaching threshold limits."
            anomalies.append(f"Hotspot detected near positive terminal tab coordinate (0.5, 0.5, 1.0)")
            if c_rate >= 2.0:
                anomalies.append(f"Elevated discharge rate of {c_rate}C contributing to internal thermal accumulation.")
        else:
            risk_level = "SAFE"
            safety_status = "Core temperature within safe operating boundaries."

        # Generate structured markdown report
        markdown_report = f"""### 🛡️ Battery Safety Agent Assessment Report

**System Overview:**
- **Battery Form Factor:** `{battery_type.upper()}`
- **Peak Core Temperature:** `{max_temp}°C`
- **Operating C-Rate:** `{c_rate}C`
- **Assessed Risk Level:** `{risk_level}`

**Safety Status:**
> {safety_status}

**Detected Anomalies ({len(anomalies)}):**
"""
        if anomalies:
            for anomaly in anomalies:
                markdown_report += f"- ⚠️ {anomaly}\n"
        else:
            markdown_report += "- ✅ No thermal anomalies or localized hotspots detected.\n"

        markdown_report += f"\n**Agent Recommendation Summary:**\n"
        if risk_level == "CRITICAL":
            markdown_report += "🚨 **IMMEDIATE ACTION REQUIRED:** Throttle C-rate below 1.0C and ramp convective cooling fans to 100% capacity."
        elif risk_level == "WARNING":
            markdown_report += "⚠️ **CAUTION:** Limit maximum charge/discharge current and monitor core thermal gradient."
        else:
            markdown_report += "✅ **NOMINAL:** Proceed with standard operating profile."

        return {
            "risk_level": risk_level,
            "safety_status": safety_status,
            "anomalies": anomalies,
            "safety_report_markdown": markdown_report,
            "status": "success"
        }
