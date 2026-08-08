# THERMION — SCIENTIFIC VALIDATION & BENCHMARK REPORT

## Executive Summary
Thermion utilizes a 2-layer Gated Recurrent Unit (GRU) neural network model trained on experimental A123 20Ah $\text{LiFePO}_4$ battery cycling telemetry. The model predicts cell surface temperature $T_{surf}$ from a 10-step sequence of 9 physical battery features. Spatial thermography across 75 nodes is generated via an analytical 3D heat distribution model.

---

## Production Model Specification
- **Architecture**: `BatteryTemperatureGRU` (2-Layer Stacked GRU + 2-Layer Regressor MLP Head)
- **Active Production Checkpoint**: [ai/pretrained_models/thermal_pino_latest.pt](file:///d:/PROJECTS/thermo/Thermion/ai/pretrained_models/thermal_pino_latest.pt)
- **SHA-256 Checkpoint Hash**: `ca6672256c624ba441c07b252219e3a646a1a064b6302dfa875db48d07a1f769`
- **Input Tensor**: $10 \text{ time steps} \times 9 \text{ features}$ per sequence window
- **Target Variable**: Surface Temperature $T_{surf}$ ($^\circ\text{C}$)

---

## Production Benchmark Results

### 1. Interpolation Benchmark (Random-Window Split)
*Measures in-domain interpolation performance across mixed cycle windows.*
- **Mean Absolute Error (MAE)**: $0.7510^\circ\text{C}$
- **Root Mean Squared Error (RMSE)**: $1.1029^\circ\text{C}$
- **Mean Squared Error (MSE)**: $1.2164$
- **$R^2$ Score**: $0.9862$
- **Mean Absolute Percentage Error (MAPE)**: $3.58\%$

### 2. Primary Strict Benchmark (Held-Out Condition: `BC_22.xlsx`)
*Measures true out-of-distribution generalization on held-out ambient condition $22^\circ\text{C}$.*
- **Primary Judge Metric (MAE)**: **$1.1165^\circ\text{C}$**
- **Root Mean Squared Error (RMSE)**: $1.6515^\circ\text{C}$
- **Mean Squared Error (MSE)**: $2.7274$
- **$R^2$ Score**: $0.8941$
- **Prediction Bias**: $-0.7100^\circ\text{C}$
- **95th Percentile Absolute Error**: $4.1200^\circ\text{C}$

---

## Model Provenance & Output Classification
1. **`DIRECT_AI_OUTPUT`**: Predicted surface temperature ($T_{surf}$).
2. **`DERIVED_OUTPUT`**: Estimated core temperature ($T_{core} = T_{surf} + 3.4^\circ\text{C}$, unverified model-derived offset).
3. **`ANALYTICAL_SPATIAL_PROJECTION`**: 75-node spatial thermal field mapping.
4. **`BACKEND_DERIVED`**: Thermal risk level (SAFE, WARNING, CRITICAL) and actionable recommendations.
5. **`DEMO SIMULATION`**: Real-time simulated telemetry for demonstration.

---

## Rejected Experimentation History
- **Experiment V1 (20-Step + Transient Physics Loss)**: *FAILED*. Step-to-step neural noise caused physics loss gradient spikes ($[-9,694\text{W}, +98\text{W}]$) that overpowered supervised data loss ($>44,000 : 1$), causing underfitting.
- **Experiment A (20-Step Pure Supervised Control)**: *FAILED*. Expanding sequence memory to 20 steps developed a systematic $+3.27^\circ\text{C}$ over-prediction shift on out-of-distribution $22^\circ\text{C}$ test conditions (MAE $3.2969^\circ\text{C}$ vs Production $1.1165^\circ\text{C}$).
- **Decision**: Production model `thermal_pino_latest.pt` retained.

---

## External Data Status: NASA Battery Aging Dataset
- **Status**: **RESEARCH ONLY / CONDITIONALLY COMPATIBLE**
- **Reasoning**: NASA uses $\text{LiNiCoAlO}_2$ (NCA / 18650 cylindrical cells, $C_{th} = 37.35\text{ J/K}$) whereas production uses A123 $\text{LiFePO}_4$ pouch cells ($C_{th} = 545.6\text{ J/K}$). NASA requires chemistry-specific OCV/Rint models and uniform 1-second resampling before potential future integration.
