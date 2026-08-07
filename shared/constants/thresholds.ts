/**
 * Thermion — Battery Safety Thresholds (TypeScript)
 *
 * This file mirrors shared/constants/thresholds.py exactly.
 * ⚠️  If you update thresholds.py, update this file too and vice versa.
 *
 * Used by:
 *   - frontend/src/components/ — coloring heatmap nodes by temperature
 *   - frontend/src/charts/ — risk zone indicators on telemetry plots
 *
 * Owned by: Project Lead (Shubham) — shared integration concern.
 */

// Temperature thresholds (°C)
export const TEMP_SAFE_MAX = 45.0;
export const TEMP_WARNING_MIN = 45.0;
export const TEMP_WARNING_MAX = 55.0;
export const TEMP_CRITICAL_MIN = 55.0;
export const TEMP_RUNAWAY_RISK = 60.0;
export const TEMP_OPTIMAL_MIN = 15.0;
export const TEMP_OPTIMAL_MAX = 35.0;

// Risk level labels
export const RISK_SAFE = "SAFE" as const;
export const RISK_WARNING = "WARNING" as const;
export const RISK_CRITICAL = "CRITICAL" as const;

export type RiskLevel = typeof RISK_SAFE | typeof RISK_WARNING | typeof RISK_CRITICAL;

/** Classify a temperature reading into a risk level. */
export function classifyRisk(maxTemp: number): RiskLevel {
  if (maxTemp < TEMP_WARNING_MIN) return RISK_SAFE;
  if (maxTemp < TEMP_CRITICAL_MIN) return RISK_WARNING;
  return RISK_CRITICAL;
}

/** Map risk level to a Tailwind / CSS colour token. */
export const RISK_COLOR: Record<RiskLevel, string> = {
  SAFE: "#22c55e",      // green-500
  WARNING: "#f59e0b",   // amber-500
  CRITICAL: "#ef4444",  // red-500
};

// C-Rate limits
export const C_RATE_SAFE_MAX = 2.0;
export const C_RATE_WARNING_THRESHOLD = 3.0;
export const C_RATE_EMERGENCY_LIMIT = 1.0;

// SOH thresholds
export const SOH_HEALTHY_MIN = 80.0;
export const SOH_DEGRADED_MIN = 60.0;

// Battery type options (must match backend Literal)
export const BATTERY_TYPES = ["cylindrical_18650", "prismatic", "pouch"] as const;
export type BatteryType = (typeof BATTERY_TYPES)[number];
