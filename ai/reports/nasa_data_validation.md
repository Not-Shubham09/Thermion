# Thermion AI Core — Phase 4 NASA Data Validation Report

**Dataset Path**: `ai/datasets/processed/nasa_harmonized.parquet`  
**Validation Date**: August 7, 2026  
**Status**: ✅ **DATASET CLEAN, VALIDATED, & READY FOR TRAINING**

---

## 1. Sample Breakdown & Split Statistics

* **Total Raw Records**: 2,089,050
* **Valid Harmonized Rows**: **2,088,997**
* **Corrupted / Skipped Rows**: 940 (0.04%)
* **NaNs Detected**: **0**
* **Duplicates Detected**: **0**

### Sequence Split Allocation (Sequence Length = 10)
* **Train Set (70%)**: **1,462,290 samples**
* **Validation Set (15%)**: **313,348 samples**
* **Test Set (15%)**: **313,349 samples**

---

## 2. Feature Summary Statistics

| Feature / Target | Unit | Min | Max | Mean | Std Dev | Status |
|---|---|---|---|---|---|---|
| `Current` | Amperes ($A$) | $-4.5088$ | $+1.5360$ | $+0.3620$ | $0.9181$ | ✅ Validated |
| `Voltage` | Volts ($V$) | $0.0000$ | $8.3931$ | $4.0987$ | $0.2234$ | ✅ Validated |
| `T_amb` | Celsius ($^\circ\text{C}$) | $24.0000$ | $24.0000$ | $24.0000$ | $0.0000$ | ✅ Validated |
| `SOC` | Fraction ($0 - 1$) | $0.0000$ | $1.0000$ | $0.4194$ | $0.2478$ | ✅ Validated |
| `C_rate` | Multiplier | $0.0000$ | $2.2544$ | $0.3450$ | $0.3528$ | ✅ Validated |
| `OCV` | Volts ($V$) | $2.7050$ | $3.5150$ | $3.2833$ | $0.0516$ | ✅ Validated |
| `Rint` | Ohms ($\Omega$) | $0.0012$ | $0.0034$ | $0.0020$ | $0.0003$ | ✅ Validated |
| `Q_joule` | Watts ($W$) | $0.0000$ | $0.0325$ | $0.0016$ | $0.0021$ | ✅ Validated |
| `V_diff` | Volts ($V$) | $0.0000$ | $4.8881$ | $0.8206$ | $0.2262$ | ✅ Validated |
| **`T_surf` (Target)** | **Celsius ($^\circ\text{C}$)** | **$21.8102$** | **$42.3325$** | **$26.2469$** | **$2.8043$** | ✅ **Valid Target** |
