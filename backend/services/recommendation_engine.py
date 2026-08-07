"""
Recommendation Engine Service Module

Suggests optimal operational adjustments (e.g. cooling level controls, charging C-rate caps)
to prevent thermal runaway while preserving battery performance.
"""

from typing import Dict, Any, List, Optional
from backend.utils.logger import get_logger

logger = get_logger(__name__)


class RecommendationEngine:
    def __init__(self):
        pass

    def generate_mitigation_actions(
        self,
        thermal_state: Dict[str, Any],
        health_state: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Derives control actions by analyzing thermal predictions and current battery health.
        
        Args:
            thermal_state: Dict containing risk_level, current, c_rate.
            health_state: Optional dict from HealthAgent.
            
        Returns:
            Dict containing recommended C-rate ceilings, cooling actions, estimated temperature reduction, and reasons.
        """
        risk_level = str(thermal_state.get("risk_level", "SAFE")).upper()
        current = float(thermal_state.get("current", 4.5))
        c_rate = float(thermal_state.get("c_rate", 3.0))

        logger.info(f"Generating control mitigation recommendations for thermal risk state: {risk_level}")

        reasons: List[str] = []

        if risk_level == "CRITICAL":
            recommended_c_rate = round(max(0.5, c_rate * 0.33), 1)
            cooling_action = "Activate maximum auxiliary cooling loop (Target h: 25 W/m²K)"
            estimated_temp_decrease = 8.5
            recommended_c_rate_limit = recommended_c_rate
            target_cooling_coeff_h = 25.0
            reasons.append("Critical core temperature threshold exceeded (>50°C). Mandatory current cap applied.")
            reasons.append(f"C-rate throttled from {c_rate}C down to {recommended_c_rate}C to stop heat generation.")
        elif risk_level == "WARNING":
            recommended_c_rate = round(max(1.0, c_rate * 0.5), 1)
            cooling_action = "Increase convective cooling fan speed (Target h: 18 W/m²K)"
            estimated_temp_decrease = 4.5
            recommended_c_rate_limit = recommended_c_rate
            target_cooling_coeff_h = 18.0
            reasons.append("Core temperature approaching upper thermal envelope. Throttling C-rate.")
            reasons.append(f"Recommended c-rate lowered from {c_rate}C to {recommended_c_rate}C for thermal stabilization.")
        else:
            recommended_c_rate = c_rate
            cooling_action = "Maintain standard passive/convective cooling (Target h: 10 W/m²K)"
            estimated_temp_decrease = 0.0
            recommended_c_rate_limit = max(c_rate, 3.0)
            target_cooling_coeff_h = 10.0
            reasons.append("Temperature is within safe limits. Standard operation recommended.")

        return {
            "recommended_c_rate": recommended_c_rate,
            "cooling_action": cooling_action,
            "estimated_temp_decrease": estimated_temp_decrease,
            "recommended_c_rate_limit": recommended_c_rate_limit,
            "target_cooling_coeff_h": target_cooling_coeff_h,
            "reasons": reasons,
            "status": "success"
        }
