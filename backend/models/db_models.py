"""
Thermion — SQLAlchemy ORM Table Definitions

Defines the database schema as Python classes.
No database logic lives here — only column definitions.

Owner: Gautam (Backend Engineer)

Tables:
  - TelemetryRecord   : Raw sensor inputs per prediction request
  - PredictionLog     : AI model outputs per telemetry record
  - SafetyEvent       : Logged WARNING / CRITICAL events from battery_agent
  - BatteryProfile    : Known battery cell metadata (type, capacity, geometry)

TODO:
  - Run `alembic init alembic` and configure alembic.ini with DATABASE_URL
  - Run `alembic revision --autogenerate -m "initial tables"` to generate migration
  - Run `alembic upgrade head` to apply to the database
"""

from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey, Enum
from sqlalchemy.orm import DeclarativeBase, relationship
import enum


class Base(DeclarativeBase):
    pass


class RiskLevelEnum(str, enum.Enum):
    SAFE = "SAFE"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class BatteryProfile(Base):
    """Known battery cell geometries and capacities."""
    __tablename__ = "battery_profiles"

    id = Column(Integer, primary_key=True)
    battery_type = Column(String(50), unique=True, nullable=False)  # e.g. "prismatic"
    nominal_capacity_ah = Column(Float, nullable=False)             # Ah
    max_c_rate = Column(Float, nullable=False)                       # Maximum rated C-rate
    temp_warning_threshold = Column(Float, default=45.0)            # °C
    temp_critical_threshold = Column(Float, default=55.0)           # °C

    telemetry_records = relationship("TelemetryRecord", back_populates="battery_profile")


class TelemetryRecord(Base):
    """One row per API call to POST /predict."""
    __tablename__ = "telemetry_records"

    id = Column(Integer, primary_key=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    battery_profile_id = Column(Integer, ForeignKey("battery_profiles.id"), nullable=True)

    # Sensor inputs
    current = Column(Float, nullable=False)
    voltage = Column(Float, nullable=False)
    soc = Column(Float, nullable=False)
    ambient_temp = Column(Float, nullable=False)
    c_rate = Column(Float, nullable=False)
    battery_type = Column(String(50), nullable=False)

    battery_profile = relationship("BatteryProfile", back_populates="telemetry_records")
    prediction = relationship("PredictionLog", back_populates="telemetry", uselist=False)
    safety_event = relationship("SafetyEvent", back_populates="telemetry", uselist=False)


class PredictionLog(Base):
    """AI model output for each telemetry record."""
    __tablename__ = "prediction_logs"

    id = Column(Integer, primary_key=True)
    telemetry_id = Column(Integer, ForeignKey("telemetry_records.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    max_temp = Column(Float, nullable=False)
    avg_temp = Column(Float, nullable=False)
    inference_time_ms = Column(Float)

    # Serialised temp_distribution stored as JSON string
    # TODO: use JSONB column type if using PostgreSQL (more efficient)
    temp_distribution_json = Column(String, nullable=True)

    telemetry = relationship("TelemetryRecord", back_populates="prediction")


class SafetyEvent(Base):
    """Logged when battery_agent detects WARNING or CRITICAL state."""
    __tablename__ = "safety_events"

    id = Column(Integer, primary_key=True)
    telemetry_id = Column(Integer, ForeignKey("telemetry_records.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    risk_level = Column(Enum(RiskLevelEnum), nullable=False)
    safety_status = Column(String(500))
    anomalies_json = Column(String)           # JSON list of anomaly strings
    recommended_c_rate = Column(Float)        # From recommendation engine

    telemetry = relationship("TelemetryRecord", back_populates="safety_event")


class AlertAcknowledgement(Base):
    """Persistent user/technician acknowledgement of thermal risk, degradation, or RUL warnings."""
    __tablename__ = "alert_acknowledgements"

    id = Column(Integer, primary_key=True)
    alert_id = Column(String(100), unique=True, index=True, nullable=False)
    battery_id = Column(String(100), nullable=True)
    warning_type = Column(String(100), nullable=False)
    status = Column(String(50), default="ACKNOWLEDGED", nullable=False)
    technician_note = Column(String(1000), nullable=True)
    technician_name = Column(String(100), default="Lead Technician")
    acknowledged_at = Column(DateTime, default=datetime.utcnow, nullable=False)

