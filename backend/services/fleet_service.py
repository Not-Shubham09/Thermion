"""
Thermion — Battery Fleet Service & Filtering Engine

Provides access to Thermion's battery health dataset and performs combined server-side
filtering across SOH, Thermal Risk, RUL, and Battery ID search parameters.
"""

from typing import Dict, List, Any, Optional

DEMO_BATTERY_FLEET: List[Dict[str, Any]] = [
    {
        "battery_id": "cell_18650_001",
        "battery_type": "18650",
        "state_of_health_pct": 98.2,
        "soh_status": "HEALTHY",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 620,
        "rul_category": "HIGH",
        "voltage": 3.84,
        "current": 4.5,
        "max_temp": 32.5,
        "cumulative_cycles": 180
    },
    {
        "battery_id": "CELL_2_3",
        "battery_type": "18650",
        "state_of_health_pct": 88.4,
        "soh_status": "WARNING",
        "risk_level": "WARNING",
        "remaining_useful_life_cycles": 320,
        "rul_category": "MEDIUM",
        "voltage": 3.92,
        "current": 12.0,
        "max_temp": 48.2,
        "cumulative_cycles": 450
    },
    {
        "battery_id": "CELL_1_4",
        "battery_type": "prismatic",
        "state_of_health_pct": 74.5,
        "soh_status": "CRITICAL",
        "risk_level": "CRITICAL",
        "remaining_useful_life_cycles": 140,
        "rul_category": "LOW",
        "voltage": 4.15,
        "current": 22.0,
        "max_temp": 56.4,
        "cumulative_cycles": 920
    },
    {
        "battery_id": "cell_prismatic_002",
        "battery_type": "prismatic",
        "state_of_health_pct": 94.0,
        "soh_status": "HEALTHY",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 580,
        "rul_category": "HIGH",
        "voltage": 3.80,
        "current": 5.0,
        "max_temp": 29.8,
        "cumulative_cycles": 210
    },
    {
        "battery_id": "cell_pouch_003",
        "battery_type": "pouch",
        "state_of_health_pct": 84.1,
        "soh_status": "WARNING",
        "risk_level": "WARNING",
        "remaining_useful_life_cycles": 280,
        "rul_category": "MEDIUM",
        "voltage": 3.75,
        "current": 8.5,
        "max_temp": 46.1,
        "cumulative_cycles": 510
    },
    {
        "battery_id": "CELL_3_1",
        "battery_type": "cylindrical",
        "state_of_health_pct": 96.5,
        "soh_status": "HEALTHY",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 710,
        "rul_category": "HIGH",
        "voltage": 3.82,
        "current": 3.2,
        "max_temp": 28.5,
        "cumulative_cycles": 130
    },
    {
        "battery_id": "cell_cylindrical_004",
        "battery_type": "cylindrical",
        "state_of_health_pct": 78.0,
        "soh_status": "CRITICAL",
        "risk_level": "CRITICAL",
        "remaining_useful_life_cycles": 160,
        "rul_category": "LOW",
        "voltage": 3.65,
        "current": 18.0,
        "max_temp": 58.9,
        "cumulative_cycles": 880
    },
    {
        "battery_id": "PACK_NMC_811_001",
        "battery_type": "prismatic",
        "state_of_health_pct": 92.4,
        "soh_status": "HEALTHY",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 540,
        "rul_category": "HIGH",
        "voltage": 3.88,
        "current": 6.0,
        "max_temp": 31.2,
        "cumulative_cycles": 300
    },
    {
        "battery_id": "CELL_4_2",
        "battery_type": "18650",
        "state_of_health_pct": 82.5,
        "soh_status": "WARNING",
        "risk_level": "WARNING",
        "remaining_useful_life_cycles": 240,
        "rul_category": "MEDIUM",
        "voltage": 3.70,
        "current": 11.5,
        "max_temp": 47.5,
        "cumulative_cycles": 600
    },
    {
        "battery_id": "cell_pouch_005",
        "battery_type": "pouch",
        "state_of_health_pct": 71.8,
        "soh_status": "CRITICAL",
        "risk_level": "WARNING",
        "remaining_useful_life_cycles": 90,
        "rul_category": "LOW",
        "voltage": 3.55,
        "current": 14.0,
        "max_temp": 51.0,
        "cumulative_cycles": 1100
    },
    {
        "battery_id": "cell_18650_008",
        "battery_type": "18650",
        "state_of_health_pct": 99.1,
        "soh_status": "HEALTHY",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 850,
        "rul_category": "HIGH",
        "voltage": 3.85,
        "current": 2.5,
        "max_temp": 27.2,
        "cumulative_cycles": 60
    },
    {
        "battery_id": "cell_prismatic_009",
        "battery_type": "prismatic",
        "state_of_health_pct": 86.0,
        "soh_status": "WARNING",
        "risk_level": "NORMAL",
        "remaining_useful_life_cycles": 380,
        "rul_category": "MEDIUM",
        "voltage": 3.78,
        "current": 7.0,
        "max_temp": 33.0,
        "cumulative_cycles": 480
    }
]


class BatteryFleetService:
    def __init__(self, fleet_records: Optional[List[Dict[str, Any]]] = None):
        self._fleet = fleet_records if fleet_records is not None else DEMO_BATTERY_FLEET

    def filter_fleet(
        self,
        soh_filter: Optional[str] = "ALL",
        risk_filter: Optional[str] = "ALL",
        rul_filter: Optional[str] = "ALL",
        search_query: Optional[str] = "",
    ) -> Dict[str, Any]:
        """
        Filters fleet records by SOH status, Thermal Risk, RUL category, and Battery ID search string.
        Combines all filters using AND logic.
        """
        soh = (soh_filter or "ALL").upper()
        risk = (risk_filter or "ALL").upper()
        rul = (rul_filter or "ALL").upper()
        search = (search_query or "").strip().lower()

        filtered = []
        for item in self._fleet:
            # 1. Search Query Filter (Battery ID / Type)
            if search:
                bid = item["battery_id"].lower()
                btype = item["battery_type"].lower()
                if search not in bid and search not in btype:
                    continue

            # 2. SOH Filter (HEALTHY: >=90%, WARNING: 80-90%, CRITICAL: <80%)
            if soh != "ALL":
                item_soh_status = item["soh_status"].upper()
                if soh != item_soh_status:
                    continue

            # 3. Thermal Risk Filter (NORMAL/SAFE, WARNING, CRITICAL)
            if risk != "ALL":
                item_risk = item["risk_level"].upper()
                # Treat SAFE and NORMAL interchangeably
                if risk in ["NORMAL", "SAFE"]:
                    if item_risk not in ["NORMAL", "SAFE"]:
                        continue
                elif risk != item_risk:
                    continue

            # 4. RUL Category Filter (HIGH: >=500, MEDIUM: 200-500, LOW: <200)
            if rul != "ALL":
                item_rul_cat = item["rul_category"].upper()
                if rul != item_rul_cat:
                    continue

            filtered.append(item)

        return {
            "total_count": len(self._fleet),
            "filtered_count": len(filtered),
            "batteries": filtered,
            "status": "success",
        }


# Global singleton instance
fleet_service = BatteryFleetService()
