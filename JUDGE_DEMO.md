# THERMION — HACKATHON JUDGE DEMONSTRATION SCRIPT

---

## 30-Second Elevator Pitch
> *"Thermion is a real-time battery intelligence platform that transforms EV telemetry into AI-powered thermal predictions, a 3D thermal digital twin, risk analysis, and actionable recommendations."*

---

## Step-by-Step Judge Demonstration Flow

### STEP 1: Platform Launch & Cinematic Hero Experience
- Navigate to `http://localhost:3000/`.
- Observe the 7-stage Tesla Model 3 cinematic keynote opening experience.
- Watch camera choreography zoom into the EV chassis, reveal the 3D battery assembly, and transition smoothly into the Thermion control interface.

### STEP 2: Main Dashboard & Data Source Transparency
- Navigate to `/dashboard`.
- Verify the top navigation status badge explicitly displays:
  ```text
  ● DEMO SIMULATION
  ```
- Observe real-time pack telemetry updating (Power Output kW, C-rate Tachometer, Current, Voltage, SOC).
- Point out the Peak Core Temperature ($28.4^\circ\text{C}$) and Active Cooling Convection stream ($12\text{ W/m}^2\text{K}$).

### STEP 3: Interactive AI Temperature Inference
- Navigate to `/ai-predictions`.
- Adjust load parameters (Current: $4.5\text{A}$, Voltage: $3.85\text{V}$, SOC: $85\%$, Ambient: $25.0^\circ\text{C}$, C-rate: $2.5\text{C}$).
- Click **Execute AI Inference**.
- Observe live FastAPI backend inference response returning predicted surface temperature $28.4^\circ\text{C}$, thermal risk level (`SAFE`), and explicit output provenance metadata (`DIRECT_AI_OUTPUT`, `ANALYTICAL_SPATIAL_PROJECTION`).

### STEP 4: 3D Thermal Digital Twin & Voxel Heatmap
- Navigate to `/digital-twin`.
- Interact with the 75-node spatial thermal digital twin (Rotate, Zoom, Pan).
- Click node hotspots to inspect localized surface vs core node thermal readings.

### STEP 5: Real-Time Analytics & Safety Engine
- Navigate to `/analytics` and `/alerts`.
- View thermal degradation trends, cooling efficiency metrics, and risk classifications (SAFE / WARNING / CRITICAL) with clear diagnostic explanations (WHAT, WHY, ACTION).

### STEP 6: PDF / CSV Report Generation
- Navigate to `/reports`.
- Click **Export PDF Report** or **Export CSV Log** to download comprehensive telemetry diagnostics complete with explicit data source provenance (`DEMO SIMULATION`).

### STEP 7: System Settings & Model Health
- Navigate to `/settings`.
- Inspect backend health, PyTorch model status (`BatteryTemperatureGRU`), CPU inference latency ($2.50\text{ ms}$), and active model checkpoint (`thermal_pino_latest.pt`).
