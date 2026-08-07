"""
Real Battery Telemetry Dataset Loader & Physics Feature Processing Module

Processes real battery cycling datasets:
- BC_5.xlsx, BC_15.xlsx, BC_22.xlsx, BC_25.xlsx, BC_35.xlsx
- A123-20Ah_OCV_HPPC_RintPdchg_and_Pchg_data.xlsx
- Thevenin_R1R2C_vs_SOC.csv
- Hysteresis_A_B_vs_SOC.csv

Performs:
1. Extraction of real experimental telemetry (Current, Voltage, Ah, Tavg_exp, T_amb, C-rate)
2. Physics parameter lookup interpolation (OCV, R_int, R1, R2, C)
3. Joule & Ohmic heat generation feature engineering (Q_joule = I^2 * R_int)
4. Sequence sliding-window tensor creation for LSTM/GRU training
5. Train/Validation/Test splitting and min-max feature normalization
"""

import os
import pandas as pd
import numpy as np
import torch
from torch.utils.data import Dataset, DataLoader
from typing import Tuple, Dict, List, Optional, Any

NOMINAL_CAPACITY_AH = 20.0  # A123 20Ah Pouch Cell

class PhysicsFeatureLookup:
    def __init__(self, raw_dir: str):
        self.raw_dir = raw_dir
        self._load_tables()

    def _load_tables(self):
        # 1. Load OCV & Internal Resistance from Excel
        hppc_path = os.path.join(self.raw_dir, 'A123-20Ah_OCV_HPPC_RintPdchg_and_Pchg_data.xlsx')
        
        # OCV Table: Row 0 contains temps, Col 0 contains SOC %
        ocv_raw = pd.read_excel(hppc_path, sheet_name='OCV')
        temps = [float(c) for c in ocv_raw.iloc[0, 1:].values]
        socs = ocv_raw.iloc[1:, 0].values / 100.0
        ocv_vals = ocv_raw.iloc[1:, 1:].values
        
        self.soc_grid = np.array(socs, dtype=np.float32)
        self.temp_grid = np.array(temps, dtype=np.float32)
        self.ocv_matrix = np.array(ocv_vals, dtype=np.float32)

        # R_int Table
        rint_raw = pd.read_excel(hppc_path, sheet_name='Discharge Int Res')
        rint_vals = rint_raw.iloc[1:, 1:].values
        self.rint_matrix = np.array(rint_vals, dtype=np.float32)

        # 2. Load Thevenin ECM parameters
        thevenin_path = os.path.join(self.raw_dir, 'Thevenin_R1R2C_vs_SOC.csv')
        th_df = pd.read_csv(thevenin_path)
        self.th_soc = th_df['SOC'].values
        self.th_r1 = th_df['R1_ohm'].values
        self.th_r2 = th_df['R2_ohm'].values
        self.th_c = th_df['C_farad'].values

    def get_ocv(self, soc: np.ndarray, temp: np.ndarray) -> np.ndarray:
        """2D Interpolation for OCV(SOC, Temp)."""
        soc_clamped = np.clip(soc, self.soc_grid.min(), self.soc_grid.max())
        temp_clamped = np.clip(temp, self.temp_grid.min(), self.temp_grid.max())
        
        # Nearest neighbor / Bilinear interpolation fallback
        ocv_interp = np.zeros_like(soc, dtype=np.float32)
        for i in range(len(soc)):
            s_idx = np.argmin(np.abs(self.soc_grid - soc_clamped[i]))
            t_idx = np.argmin(np.abs(self.temp_grid - temp_clamped[i]))
            ocv_interp[i] = self.ocv_matrix[s_idx, t_idx]
        return ocv_interp

    def get_rint(self, soc: np.ndarray, temp: np.ndarray) -> np.ndarray:
        """2D Interpolation for R_int(SOC, Temp)."""
        soc_clamped = np.clip(soc, self.soc_grid.min(), self.soc_grid.max())
        temp_clamped = np.clip(temp, self.temp_grid.min(), self.temp_grid.max())
        
        rint_interp = np.zeros_like(soc, dtype=np.float32)
        for i in range(len(soc)):
            s_idx = np.argmin(np.abs(self.soc_grid - soc_clamped[i]))
            t_idx = np.argmin(np.abs(self.temp_grid - temp_clamped[i]))
            rint_interp[i] = self.rint_matrix[s_idx, t_idx]
        return rint_interp

    def get_thevenin_r1(self, soc: np.ndarray) -> np.ndarray:
        return np.interp(soc, self.th_soc, self.th_r1).astype(np.float32)


class RealBatterySequenceDataset(Dataset):
    def __init__(self, sequences: np.ndarray, targets: np.ndarray):
        """
        sequences: [N_samples, seq_len, num_features]
        targets: [N_samples, num_targets]
        """
        self.sequences = torch.tensor(sequences, dtype=torch.float32)
        self.targets = torch.tensor(targets, dtype=torch.float32)

    def __len__(self) -> int:
        return len(self.sequences)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        return self.sequences[idx], self.targets[idx]


def load_raw_telemetry(raw_dir: str) -> pd.DataFrame:
    """Loads and concatenates all real experimental BC_*.xlsx files into a clean DataFrame."""
    bc_files = [f for f in os.listdir(raw_dir) if f.startswith('BC_') and f.endswith('.xlsx')]
    dfs = []
    
    for f in sorted(bc_files):
        path = os.path.join(raw_dir, f)
        df = pd.read_excel(path)
        
        # Standardize columns
        df['T_amb'] = df['BC'].astype(float)
        df['Current'] = df['Dchg + sign / Chg - Sign'].astype(float)
        
        # Parse C-rate multiplier (e.g., '1C Dchg' -> 1.0)
        df['C_rate'] = df['Dchg/Chg Cycle'].str.extract(r'(\d+)C').astype(float).fillna(1.0)
        
        df['Ah'] = df['Ah'].astype(float)
        df['T_surf'] = df['Tavg,exp'].astype(float)
        df['Voltage'] = df['Vexp'].astype(float)
        
        # Compute SOC: SOC = 1.0 - (Ah / Nominal_Capacity)
        df['SOC'] = np.clip(1.0 - (df['Ah'] / NOMINAL_CAPACITY_AH), 0.0, 1.0)
        
        dfs.append(df[['T_amb', 'C_rate', 'Current', 'Voltage', 'Ah', 'SOC', 'T_surf']])

    combined = pd.concat(dfs, ignore_index=True)
    return combined


def create_sequence_dataset(
    raw_dir: str,
    seq_len: int = 10,
    train_ratio: float = 0.7,
    val_ratio: float = 0.15
) -> Dict[str, Any]:
    """
    Builds full normalized sequence datasets for training, validation, and testing.
    """
    df = load_raw_telemetry(raw_dir)
    lookup = PhysicsFeatureLookup(raw_dir)

    # Physics feature extraction
    ocv = lookup.get_ocv(df['SOC'].values, df['T_surf'].values)
    rint = lookup.get_rint(df['SOC'].values, df['T_surf'].values)
    r1 = lookup.get_thevenin_r1(df['SOC'].values)
    
    q_joule = (df['Current'].values ** 2) * rint
    v_diff = np.abs(df['Voltage'].values - ocv)

    df['OCV'] = ocv
    df['Rint'] = rint
    df['R1'] = r1
    df['Q_joule'] = q_joule
    df['V_diff'] = v_diff

    # Feature matrix: [Current, Voltage, T_amb, SOC, C_rate, OCV, Rint, Q_joule, V_diff]
    feature_cols = ['Current', 'Voltage', 'T_amb', 'SOC', 'C_rate', 'OCV', 'Rint', 'Q_joule', 'V_diff']
    target_cols = ['T_surf', 'SOC']  # Primary = T_surf, Secondary = SOC

    X_raw = df[feature_cols].values.astype(np.float32)
    y_raw = df[target_cols].values.astype(np.float32)

    # Min-Max Normalization
    x_min, x_max = X_raw.min(axis=0), X_raw.max(axis=0) + 1e-8
    y_min, y_max = y_raw.min(axis=0), y_raw.max(axis=0) + 1e-8

    X_scaled = (X_raw - x_min) / (x_max - x_min)
    y_scaled = (y_raw - y_min) / (y_max - y_min)

    # Slide window sequences
    num_samples = len(df) - seq_len
    X_seq = np.zeros((num_samples, seq_len, len(feature_cols)), dtype=np.float32)
    y_seq = np.zeros((num_samples, len(target_cols)), dtype=np.float32)

    for i in range(num_samples):
        X_seq[i] = X_scaled[i : i + seq_len]
        y_seq[i] = y_scaled[i + seq_len]

    # Shuffle sequence indices for balanced ambient temperature & C-rate representation across splits
    indices = np.arange(num_samples)
    np.random.seed(42)
    np.random.shuffle(indices)

    X_shuffled = X_seq[indices]
    y_shuffled = y_seq[indices]

    # Split Train / Val / Test
    n_train = int(num_samples * train_ratio)
    n_val = int(num_samples * val_ratio)

    X_train, y_train = X_shuffled[:n_train], y_shuffled[:n_train]
    X_val, y_val = X_shuffled[n_train : n_train + n_val], y_shuffled[n_train : n_train + n_val]
    X_test, y_test = X_shuffled[n_train + n_val:], y_shuffled[n_train + n_val:]

    return {
        'train_ds': RealBatterySequenceDataset(X_train, y_train),
        'val_ds': RealBatterySequenceDataset(X_val, y_val),
        'test_ds': RealBatterySequenceDataset(X_test, y_test),
        'feature_cols': feature_cols,
        'target_cols': target_cols,
        'norm_params': {
            'x_min': x_min, 'x_max': x_max,
            'y_min': y_min, 'y_max': y_max
        }
    }
