# THERMION AI MODEL CARD

## Model Details
- **Model Name**: Physics-Aware Thermal GRU (`BatteryTemperatureGRU`)
- **Model Type**: Stacked Gated Recurrent Unit Time-Series Regressor
- **Developer**: Thermion AI / Scientific Validation Engineering Team
- **Active Production Checkpoint**: [ai/pretrained_models/thermal_pino_latest.pt](file:///d:/PROJECTS/thermo/Thermion/ai/pretrained_models/thermal_pino_latest.pt)
- **SHA-256 Checkpoint Hash**: `ca6672256c624ba441c07b252219e3a646a1a064b6302dfa875db48d07a1f769`

---

## Intended Use
- **Primary Function**: Real-time thermal surface temperature prediction ($T_{surf}$) for lithium-ion battery cells under variable discharge cycling loads.
- **Target Application**: EV Battery Management Systems (BMS), thermal risk monitoring, and 3D digital twin thermography.

---

## Model Architecture & Hyperparameters
- **Input Dimensions**: 10 time steps $\times$ 9 features per sequence window
- **Features**: `Current`, `Voltage`, `T_amb`, `SOC`, `C_rate`, `OCV`, `Rint`, `Q_joule`, `V_diff`
- **GRU Architecture**: 2 GRU Layers (`hidden_dim = 64`, `dropout = 0.1`)
- **Head Architecture**: 2-Layer Linear MLP (`Linear(64, 32)` $\to$ `SiLU` $\to$ `Linear(32, 1)`)
- **Output**: Single scalar predicted surface temperature $T_{surf}$ ($^\circ\text{C}$)

---

## Training Data & Performance Metrics
- **Training Corpus**: A123 Systems AMP20M1C7 20Ah $\text{LiFePO}_4$ Pouch Cell experimental cycling datasets ([BC_5.xlsx](file:///d:/PROJECTS/thermo/Thermion/ai/datasets/raw/BC_5.xlsx), [BC_15.xlsx](file:///d:/PROJECTS/thermo/Thermion/ai/datasets/raw/BC_15.xlsx), [BC_25.xlsx](file:///d:/PROJECTS/thermo/Thermion/ai/datasets/raw/BC_25.xlsx), [BC_35.xlsx](file:///d:/PROJECTS/thermo/Thermion/ai/datasets/raw/BC_35.xlsx)).
- **Primary Strict Held-Out MAE (`BC_22.xlsx`)**: **$1.1165^\circ\text{C}$**
- **Strict Held-Out RMSE**: **$1.6515^\circ\text{C}$**
- **Strict Held-Out $R^2$ Score**: **$0.8941$**
- **Inference Latency**: **$2.50\text{ ms}$** (PyTorch CPU execution)

---

## Known Limitations & Disclosures
1. **Target Boundary**: Predicts cell exterior surface temperature ($T_{surf}$). Internal core temperature ($T_{core}$) is estimated via an unverified model offset ($+3.4^\circ\text{C}$).
2. **Domain Boundaries**: Trained on A123 20Ah $\text{LiFePO}_4$ chemistry. External datasets (e.g., NASA NCA 18650) are held as research data only.
3. **Telemetry Mode**: Demo mode streams realistic simulated telemetry explicitly labeled `● DEMO SIMULATION`.
