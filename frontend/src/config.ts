/**
 * Thermion — Centralized Frontend Configuration
 *
 * All environment-dependent values are sourced from Vite env vars
 * with sensible defaults for local development.
 */

/** Base URL for all REST API calls (proxied via Vite in dev) */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

/** WebSocket URL for real-time telemetry streaming */
export const WS_BASE_URL: string =
  import.meta.env.VITE_WS_BASE_URL ?? `ws://${window.location.hostname}:8000/ws`;

/** True when running the production build */
export const IS_PRODUCTION: boolean =
  import.meta.env.PROD === true;

/** Polling interval for live dashboard updates (ms) */
export const DASHBOARD_POLL_INTERVAL_MS = 5000;

/** Polling interval for system status checks (ms) */
export const SYSTEM_STATUS_POLL_INTERVAL_MS = 15000;

/** Default telemetry input values used by the cinematic AI sequence */
export const DEFAULT_TELEMETRY = {
  current: 4.5,
  voltage: 3.82,
  soc: 0.90,
  ambient_temp: 25.0,
  c_rate: 3.0,
  battery_type: 'prismatic' as const,
  is_charging: true,
} as const;
