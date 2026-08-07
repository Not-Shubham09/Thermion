"""
Battery Health Agent Service Module

Calculates degradation parameters and predicts remaining useful life (RUL) and State of Health (SOH) 
based on thermal history and electrochemical cycling logs.
"""

import math
from typing import Dict, Any, List, Optional
from backend.utils.logger import get_logger

logger = get_logger(__name__)


class BatteryHealthAgent:
    def __init__(self):
        pass

    def evaluate_state_of_health(
        self,
        battery_id: str,
        cumulative_cycles: int = 0,
        average_operating_temp: float = 25.0,
        cycling_history: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """
        Calculates State of Health (SOH) using empirical Arrhenius capacity loss formulas.
        
        Args:
            battery_id: Unique string identifier for the target battery cell/pack.
            cumulative_cycles: Total charge/discharge cycles completed.
            average_operating_temp: Average operating core temperature in °C.
            cycling_history: Optional list of historical telemetry records.
            
        Returns:
            Dict containing SOH percentage, internal resistance growth estimation, and RUL cycles forecast.
        """
        cycles = max(0, int(cumulative_cycles))
        temp = float(average_operating_temp)

        logger.info(f"Evaluating battery health & SOH decay for cell '{battery_id}' (Cycles: {cycles}, Temp: {temp}°C)")

        # Arrhenius thermal degradation acceleration factor
        t_kelvin = temp + 273.15
        t_ref = 298.15  # 25°C reference temperature
        activation_energy_factor = 2800.0  # Ea / R constant for Li-ion NMC/LFP SEI growth

        if temp > 25.0:
            arrhenius_af = math.exp(activation_energy_factor * (1.0 / t_ref - 1.0 / t_kelvin))
        else:
            arrhenius_af = 1.0

        # Capacity loss calculation (% loss)
        base_decay_per_cycle = 0.025  # 0.025% capacity loss per standard cycle at 25°C
        capacity_loss_pct = cycles * base_decay_per_cycle * arrhenius_af

        soh_pct = max(50.0, round(100.0 - capacity_loss_pct, 1))

        # Internal resistance growth multiplier
        ir_growth = round(1.0 + (0.0003 * cycles * arrhenius_af), 2)

        # Remaining Useful Life (RUL) estimation (until 70% SOH EOL boundary)
        if soh_pct > 70.0:
            decay_rate = base_decay_per_cycle * arrhenius_af
            rul_cycles = int((soh_pct - 70.0) / decay_rate) if decay_rate > 0 else 1000
        else:
            rul_cycles = 0

        return {
            "battery_id": battery_id,
            "state_of_health_pct": soh_pct,
            "internal_resistance_growth": ir_growth,
            "internal_resistance_multiplier": ir_growth,
            "remaining_useful_life_cycles": rul_cycles,
            "status": "success"
        }
