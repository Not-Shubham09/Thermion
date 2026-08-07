"""
Thermion Physics-Based Input Validation & Safety Layer

Validates battery telemetry parameters against physical battery operating envelopes
and engineering limits prior to model inference.
"""

from typing import Dict, Any
from backend.config.settings import settings
from backend.utils.exceptions import AppValidationError
from backend.utils.logger import get_logger

logger = get_logger(__name__)


class PhysicsValidator:
    """
    Validates physical parameters (Voltage, SOC, Temperature, Current, C-rate, Geometry)
    to enforce battery physical safety bounds.
    """

    @classmethod
    def validate_predict_telemetry(cls, telemetry_data: Dict[str, Any]) -> None:
        """
        Validates input telemetry dictionary against physical boundary constraints.
        Raises AppValidationError (HTTP 400) if any boundary condition is breached.
        """
        # 1. Voltage Validation
        if "voltage" in telemetry_data and telemetry_data["voltage"] is not None:
            try:
                voltage = float(telemetry_data["voltage"])
                if voltage < settings.MIN_VOLTAGE or voltage > settings.MAX_VOLTAGE:
                    raise AppValidationError(
                        f"Voltage {voltage}V is outside physical cell boundaries "
                        f"({settings.MIN_VOLTAGE}V - {settings.MAX_VOLTAGE}V)."
                    )
            except ValueError:
                raise AppValidationError(f"Invalid numeric voltage value: {telemetry_data['voltage']}")

        # 2. State of Charge (SOC) Validation
        if "soc" in telemetry_data and telemetry_data["soc"] is not None:
            try:
                soc = float(telemetry_data["soc"])
                # Handle percentage scale (0-100) vs normalized scale (0.0-1.0)
                if 1.0 < soc <= 100.0:
                    soc = soc / 100.0

                if soc < settings.MIN_SOC or soc > settings.MAX_SOC:
                    raise AppValidationError(
                        f"State of Charge (SOC) {telemetry_data['soc']} is outside valid range "
                        f"(0.0 to 1.0 or 0% to 100%)."
                    )
            except ValueError:
                raise AppValidationError(f"Invalid numeric SOC value: {telemetry_data['soc']}")

        # 3. Ambient Temperature Validation
        if "ambient_temp" in telemetry_data and telemetry_data["ambient_temp"] is not None:
            try:
                temp = float(telemetry_data["ambient_temp"])
                if temp < settings.MIN_AMBIENT_TEMP or temp > settings.MAX_AMBIENT_TEMP:
                    raise AppValidationError(
                        f"Ambient temperature {temp}°C is outside operational safety limits "
                        f"({settings.MIN_AMBIENT_TEMP}°C to {settings.MAX_AMBIENT_TEMP}°C)."
                    )
            except ValueError:
                raise AppValidationError(f"Invalid numeric ambient_temp value: {telemetry_data['ambient_temp']}")

        # 4. Current Validation
        if "current" in telemetry_data and telemetry_data["current"] is not None:
            try:
                current = float(telemetry_data["current"])
                if current < settings.MIN_CURRENT or current > settings.MAX_CURRENT:
                    raise AppValidationError(
                        f"Current {current}A is outside allowable engineering limits "
                        f"({settings.MIN_CURRENT}A to {settings.MAX_CURRENT}A)."
                    )
            except ValueError:
                raise AppValidationError(f"Invalid numeric current value: {telemetry_data['current']}")

        # 5. C-Rate Validation
        if "c_rate" in telemetry_data and telemetry_data["c_rate"] is not None:
            try:
                c_rate = float(telemetry_data["c_rate"])
                if c_rate < settings.MIN_C_RATE or c_rate > settings.MAX_C_RATE:
                    raise AppValidationError(
                        f"C-rate {c_rate}C is outside allowable operating limits "
                        f"({settings.MIN_C_RATE}C to {settings.MAX_C_RATE}C)."
                    )
            except ValueError:
                raise AppValidationError(f"Invalid numeric c_rate value: {telemetry_data['c_rate']}")

        # 6. Battery Geometry Type Validation
        if "battery_type" in telemetry_data and telemetry_data["battery_type"] is not None:
            b_type = str(telemetry_data["battery_type"]).lower().strip()
            if b_type not in settings.SUPPORTED_BATTERY_TYPES:
                raise AppValidationError(
                    f"Unsupported battery geometry type '{telemetry_data['battery_type']}'. "
                    f"Supported form factors: {settings.SUPPORTED_BATTERY_TYPES}"
                )

        logger.info("Physics input validation passed successfully.")
