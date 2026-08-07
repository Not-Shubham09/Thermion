"""
NASA Battery Dataset Loader & Thermion Feature Harmonization Module

Processes raw MATLAB MAT files from:
ai/datasets/external/nasa/ (B0005.mat, B0006.mat, B0007.mat, B0018.mat)

Harmonizes features into the standard Thermion schema:
- Features: [Current, Voltage, T_amb, SOC, C_rate, OCV, Rint, Q_joule, V_diff]
- Target: [T_surf]

Exports harmonized dataset to:
ai/datasets/processed/nasa_harmonized.parquet
"""

import os
import sys
import logging
import numpy as np
import pandas as pd
import scipy.io as sio
from typing import Dict, Any, Tuple, List

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from ai.datasets.dataset_loader import PhysicsFeatureLookup

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

NOMINAL_CAPACITY_AH = 2.0  # NASA 18650 Li-ion cell rated capacity

def parse_and_harmonize_nasa_datasets(
    external_dir: str,
    processed_dir: str,
    raw_tables_dir: str
) -> pd.DataFrame:
    """
    Parses raw MAT files, extracts telemetry, performs feature engineering, and exports Parquet.
    """
    os.makedirs(processed_dir, exist_ok=True)
    lookup = PhysicsFeatureLookup(raw_tables_dir)

    mat_files = ['B0005.mat', 'B0006.mat', 'B0007.mat', 'B0018.mat']
    all_rows = []
    
    total_raw_records = 0
    valid_records = 0
    skipped_records = 0

    for mat_file in mat_files:
        mat_path = os.path.join(external_dir, mat_file)
        if not os.path.exists(mat_path):
            logger.warning(f"File not found: {mat_path}. Skipping.")
            continue

        battery_id = mat_file.split('.')[0]
        mat_data = sio.loadmat(mat_path)
        cycles = mat_data[battery_id][0, 0]['cycle'][0]

        logger.info(f"Processing {battery_id} ({len(cycles)} cycle structures)...")

        for c_idx, cycle in enumerate(cycles):
            cycle_type = str(cycle['type'][0])
            amb_temp = float(cycle['ambient_temperature'][0, 0])
            data = cycle['data']

            if data.size == 0:
                skipped_records += 1
                continue

            # Extract numpy arrays
            try:
                voltages = data[0, 0]['Voltage_measured'][0]
                currents = data[0, 0]['Current_measured'][0]
                temps = data[0, 0]['Temperature_measured'][0]
                times = data[0, 0]['Time'][0]
            except Exception as err:
                skipped_records += 1
                continue

            num_pts = len(voltages)
            total_raw_records += num_pts

            if num_pts == 0 or len(currents) != num_pts or len(temps) != num_pts:
                skipped_records += num_pts
                continue

            # Derive SOC using Coulomb Counting: SOC(t) = 1.0 - (∫ I dt / (3600 * Q_nom))
            dt = np.diff(times, prepend=times[0])
            ah_consumed = np.cumsum(np.abs(currents) * dt) / 3600.0
            soc = np.clip(1.0 - (ah_consumed / NOMINAL_CAPACITY_AH), 0.0, 1.0)
            c_rate = np.abs(currents) / NOMINAL_CAPACITY_AH

            # Interpolate OCV and Rint from Thermion lookup tables
            ocv = lookup.get_ocv(soc, temps)
            rint = lookup.get_rint(soc, temps)

            q_joule = (currents ** 2) * rint
            v_diff = np.abs(voltages - ocv)

            cycle_df = pd.DataFrame({
                'battery_id': battery_id,
                'cycle_idx': c_idx,
                'Current': currents.astype(np.float32),
                'Voltage': voltages.astype(np.float32),
                'T_amb': np.full(num_pts, amb_temp, dtype=np.float32),
                'SOC': soc.astype(np.float32),
                'C_rate': c_rate.astype(np.float32),
                'OCV': ocv.astype(np.float32),
                'Rint': rint.astype(np.float32),
                'Q_joule': q_joule.astype(np.float32),
                'V_diff': v_diff.astype(np.float32),
                'T_surf': temps.astype(np.float32)
            })

            # Drop NaNs or invalid rows
            cycle_clean = cycle_df.dropna()
            num_clean = len(cycle_clean)
            skipped_records += (num_pts - num_clean)
            valid_records += num_clean

            all_rows.append(cycle_clean)

    harmonized_df = pd.concat(all_rows, ignore_index=True)
    parquet_path = os.path.join(processed_dir, "nasa_harmonized.parquet")
    harmonized_df.to_parquet(parquet_path, index=False)

    logger.info("=== NASA HARMONIZATION SUMMARY ===")
    logger.info(f"Total Raw Records Processed: {total_raw_records:,}")
    logger.info(f"Valid Records Harmonized:  {valid_records:,}")
    logger.info(f"Skipped / Corrupted Rows:  {skipped_records:,}")
    logger.info(f"Exported Parquet Dataset to: {parquet_path}")

    return harmonized_df

if __name__ == "__main__":
    ext_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "external/nasa"))
    proc_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "processed"))
    raw_tab_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "raw"))

    parse_and_harmonize_nasa_datasets(ext_dir, proc_dir, raw_tab_dir)
