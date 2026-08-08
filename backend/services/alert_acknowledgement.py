"""
Thermion — Battery Alert Acknowledgement Service

Manages persistent acknowledgements for thermal risk, degradation, and RUL warnings.
Stores technician notes, timestamps, user details, and warning classifications.
"""

from datetime import datetime, timezone
from typing import Dict, List, Optional
import json
import os
import logging

logger = logging.getLogger(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "alert_acknowledgements.json")


class AlertAcknowledgementService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AlertAcknowledgementService, cls).__new__(cls)
            cls._instance._init_service()
        return cls._instance

    def _init_service(self):
        self._acknowledgements: Dict[str, dict] = {}
        self._load_from_storage()
        self._ensure_sample_data()

    def _ensure_sample_data(self):
        """Seed at least one realistic sample acknowledged warning if storage is empty."""
        sample_id = "alt_001"
        if sample_id not in self._acknowledgements:
            sample_record = {
                "alert_id": sample_id,
                "battery_id": "cell_18650_001",
                "warning_type": "THERMAL_RISK",
                "status": "ACKNOWLEDGED",
                "technician_note": "Battery inspected by thermal engineering team. Active cooling system rate increased to 45 L/min.",
                "technician_name": "Lead Technician",
                "acknowledged_at": datetime.now(timezone.utc).isoformat(),
                "status_code": "success",
            }
            self._acknowledgements[sample_id] = sample_record
            self._save_to_storage()

    def _load_from_storage(self):
        """Attempt loading persisted JSON file from disk."""
        try:
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    self._acknowledgements = json.load(f)
        except Exception as e:
            logger.warning(f"Could not load alert acknowledgements file: {e}")

    def _save_to_storage(self):
        """Persist memory dictionary to disk JSON file."""
        try:
            os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
            with open(DATA_FILE, "w", encoding="utf-8") as f:
                json.dump(self._acknowledgements, f, indent=2)
        except Exception as e:
            logger.warning(f"Could not save alert acknowledgements file: {e}")

    def acknowledge_alert(
        self,
        alert_id: str,
        battery_id: Optional[str] = "cell_18650_001",
        warning_type: Optional[str] = "THERMAL_RISK",
        technician_note: Optional[str] = "",
        technician_name: Optional[str] = "Lead Technician",
    ) -> dict:
        """Create or update persistent acknowledgement record for an alert or battery health warning."""
        alert_id_clean = (alert_id or "").strip()
        if not alert_id_clean:
            raise ValueError("Alert ID cannot be empty or blank.")

        now_iso = datetime.now(timezone.utc).isoformat()
        record = {
            "alert_id": alert_id_clean,
            "battery_id": battery_id or "cell_18650_001",
            "warning_type": warning_type or "THERMAL_RISK",
            "status": "ACKNOWLEDGED",
            "technician_note": technician_note.strip() if technician_note else "",
            "technician_name": technician_name or "Lead Technician",
            "acknowledged_at": now_iso,
            "status_code": "success",
        }

        self._acknowledgements[alert_id_clean] = record
        self._save_to_storage()
        return record

    def get_all_acknowledgements(self) -> Dict[str, dict]:
        """Return dictionary of all active acknowledgements keyed by alert_id."""
        return self._acknowledgements

    def get_acknowledgement(self, alert_id: str) -> Optional[dict]:
        """Return single acknowledgement record or None if not found."""
        return self._acknowledgements.get((alert_id or "").strip())


# Global singleton instance
ack_service = AlertAcknowledgementService()
