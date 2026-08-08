"""
Thermion — Mock Telemetry Streamer

Simulates battery cycling profiles by posting JSON telemetry to the backend API.
Allows Hardik to develop the frontend WebSocket/REST UI without waiting for
the AI model (Rajdeep) to be ready.

Usage:
    python scripts/stream_mock_data.py                  # Default: 1s interval, infinite
    python scripts/stream_mock_data.py --interval 0.5   # 500ms interval
    python scripts/stream_mock_data.py --duration 120   # Run for 2 minutes

Owned by: Project Lead (Shubham) — integration & testing tooling.
"""

import argparse
import time
import math
import random
import httpx
import sys

API_BASE = "http://localhost:8000/api/v1"

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# ── Cycling profile presets ───────────────────────────────────────────────────

def fast_charge_profile(t: float) -> dict:
    """Simulates a 3C fast charge — SOC rises, temperature peaks then cools."""
    soc = min(0.1 + t / 120.0, 1.0)
    c_rate = 3.0 if soc < 0.8 else 1.0   # taper at 80% SOC
    current = c_rate * 3.0               # 3 Ah cell
    voltage = 3.5 + soc * 0.7           # simplified OCV curve
    ambient = 25.0 + 2.0 * math.sin(t / 30.0)
    return {
        "current": round(current, 2),
        "voltage": round(voltage, 3),
        "soc": round(soc, 3),
        "ambient_temp": round(ambient, 1),
        "c_rate": c_rate,
        "battery_type": "prismatic",
    }


def high_discharge_profile(t: float) -> dict:
    """Simulates a 4C high-power discharge — SOC drops, temperature spikes."""
    soc = max(1.0 - t / 90.0, 0.05)
    c_rate = 4.0 if soc > 0.2 else 2.0
    current = -c_rate * 3.0
    voltage = 4.2 - (1.0 - soc) * 0.9
    ambient = 28.0 + random.uniform(-1, 1)
    return {
        "current": round(abs(current), 2),
        "voltage": round(max(voltage, 2.5), 3),
        "soc": round(soc, 3),
        "ambient_temp": round(ambient, 1),
        "c_rate": c_rate,
        "battery_type": "cylindrical_18650",
    }


PROFILES = {
    "fast_charge": fast_charge_profile,
    "high_discharge": high_discharge_profile,
}


# ── Main loop ─────────────────────────────────────────────────────────────────

def stream(profile_name: str, interval: float, duration: float):
    profile_fn = PROFILES.get(profile_name, fast_charge_profile)
    print(f"▶  Streaming '{profile_name}' to {API_BASE}")
    print(f"   Interval: {interval}s  |  Duration: {'∞' if duration == 0 else f'{duration}s'}")
    print("   Press Ctrl+C to stop.\n")

    t = 0.0
    start = time.time()

    with httpx.Client(timeout=5.0) as client:
        while True:
            if duration > 0 and time.time() - start > duration:
                print("\n✅  Stream complete.")
                break

            payload = profile_fn(t)

            try:
                r = client.post(f"{API_BASE}/predict", json=payload)
                status = r.json().get("status", "?")
                max_temp = r.json().get("max_temp", "?")
                print(f"t={t:6.1f}s | SOC={payload['soc']:.2f} | C-rate={payload['c_rate']} "
                      f"| T_max={max_temp}°C | status={status}")
            except httpx.ConnectError:
                print(f"⚠️  t={t:.1f}s — Cannot connect to {API_BASE}. Is the backend running?")
            except Exception as e:
                print(f"⚠️  t={t:.1f}s — Error: {e}")

            t += interval
            time.sleep(interval)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Thermion Mock Telemetry Streamer")
    parser.add_argument("--profile", choices=list(PROFILES.keys()),
                        default="fast_charge", help="Cycling profile to simulate")
    parser.add_argument("--interval", type=float, default=1.0,
                        help="Seconds between each telemetry post")
    parser.add_argument("--duration", type=float, default=0,
                        help="Total run time in seconds (0 = infinite)")
    args = parser.parse_args()

    try:
        stream(args.profile, args.interval, args.duration)
    except KeyboardInterrupt:
        print("\n⏹  Stopped.")
        sys.exit(0)
