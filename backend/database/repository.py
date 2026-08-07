"""
Thermion — Database Repository (CRUD helpers)

All database read/write operations live here.
Services import these functions — they never write raw SQLAlchemy queries themselves.

Owner: Gautam (Backend Engineer)

Pattern:
  - Every function accepts `session: AsyncSession` as the first argument
  - No commits inside these functions — the session dependency in session.py commits
  - Return plain dicts or ORM objects (never return the session itself)
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import Optional
import json

from backend.models.db_models import TelemetryRecord, PredictionLog, SafetyEvent


async def save_telemetry(session: AsyncSession, data: dict) -> TelemetryRecord:
    """
    Persist a raw telemetry input record.
    Called by prediction service after every POST /predict.
    """
    record = TelemetryRecord(
        current=data["current"],
        voltage=data["voltage"],
        soc=data["soc"],
        ambient_temp=data["ambient_temp"],
        c_rate=data["c_rate"],
        battery_type=data["battery_type"],
    )
    session.add(record)
    await session.flush()  # Get the generated ID without full commit
    return record


async def save_prediction(
    session: AsyncSession,
    telemetry_id: int,
    max_temp: float,
    avg_temp: float,
    temp_distribution: list,
    inference_time_ms: Optional[float] = None,
) -> PredictionLog:
    """
    Persist model output. Called immediately after inference.
    """
    log = PredictionLog(
        telemetry_id=telemetry_id,
        max_temp=max_temp,
        avg_temp=avg_temp,
        inference_time_ms=inference_time_ms,
        temp_distribution_json=json.dumps(temp_distribution),
    )
    session.add(log)
    return log


async def save_safety_event(
    session: AsyncSession,
    telemetry_id: int,
    risk_level: str,
    safety_status: str,
    anomalies: list,
    recommended_c_rate: Optional[float] = None,
) -> SafetyEvent:
    """
    Persist a safety event. Called by battery_agent when risk is WARNING or CRITICAL.
    """
    event = SafetyEvent(
        telemetry_id=telemetry_id,
        risk_level=risk_level,
        safety_status=safety_status,
        anomalies_json=json.dumps(anomalies),
        recommended_c_rate=recommended_c_rate,
    )
    session.add(event)
    return event


async def get_recent_telemetry(
    session: AsyncSession, limit: int = 50
) -> list[TelemetryRecord]:
    """Return the N most recent telemetry records for the history page."""
    result = await session.execute(
        select(TelemetryRecord).order_by(desc(TelemetryRecord.timestamp)).limit(limit)
    )
    return result.scalars().all()


async def get_recent_safety_events(
    session: AsyncSession, limit: int = 20
) -> list[SafetyEvent]:
    """Return the N most recent WARNING/CRITICAL events for the Alert Center."""
    result = await session.execute(
        select(SafetyEvent).order_by(desc(SafetyEvent.timestamp)).limit(limit)
    )
    return result.scalars().all()
