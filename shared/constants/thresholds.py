"""
Thermion — Battery Safety Thresholds & Constants

Single source of truth for all physical safety bounds.
Used by:
  - Backend: battery_agent.py risk classification
  - Backend: recommendation_engine.py control limits
  - Frontend: TypeScript mirrors these in shared/constants/thresholds.ts

⚠️  These values are derived from NMC/LFP manufacturer datasheets.
    Do not change without consulting the AI Engineer (Rajdeep).

Owned by: Project Lead (Shubham) — shared integration concern.
"""

# ── Temperature Thresholds (°C) ──────────────────────────────────────────────

TEMP_SAFE_MAX = 45.0          # Below this: normal operation
TEMP_WARNING_MIN = 45.0       # Warning zone starts here
TEMP_WARNING_MAX = 55.0       # Warning zone ceiling
TEMP_CRITICAL_MIN = 55.0      # Critical — immediate action required
TEMP_RUNAWAY_RISK = 60.0      # Thermal runaway onset risk

TEMP_OPTIMAL_MIN = 15.0       # Optimal charging band floor (°C)
TEMP_OPTIMAL_MAX = 35.0       # Optimal charging band ceiling (°C)

# ── Risk Level Labels ────────────────────────────────────────────────────────

RISK_SAFE = "SAFE"
RISK_WARNING = "WARNING"
RISK_CRITICAL = "CRITICAL"

def classify_risk(max_temp: float) -> str:
    """Classify thermal risk level from a maximum temperature reading."""
    if max_temp < TEMP_WARNING_MIN:
        return RISK_SAFE
    elif max_temp < TEMP_CRITICAL_MIN:
        return RISK_WARNING
    else:
        return RISK_CRITICAL


# ── C-Rate Limits ────────────────────────────────────────────────────────────

C_RATE_SAFE_MAX = 2.0         # Recommended continuous C-rate limit
C_RATE_WARNING_THRESHOLD = 3.0  # Above this triggers monitoring
C_RATE_EMERGENCY_LIMIT = 1.0   # Emergency throttle target


# ── State of Health Thresholds ───────────────────────────────────────────────

SOH_HEALTHY_MIN = 80.0        # Above 80% = healthy cell
SOH_DEGRADED_MIN = 60.0       # 60-80% = degraded, monitor closely
# Below 60% = end of life (EOL)

# ── Battery Type Enum ────────────────────────────────────────────────────────

BATTERY_TYPES = ["cylindrical_18650", "prismatic", "pouch"]
