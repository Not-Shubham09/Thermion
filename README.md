# THERMION

**Autonomous Battery Intelligence Platform**

Thermion is a production-quality, enterprise-grade Autonomous Battery Intelligence Platform designed to monitor, predict, and optimize battery pack safety and longevity in real-time. By combining physics-informed machine learning with autonomous AI safety agents, Thermion delivers actionable operating parameters to prevent degradation and thermal runaways before they happen.

---

# Repository

*   **Repository URL**: https://github.com/Not-Shubham09/Thermion
*   **Clone Command**: 
    ```bash
    git clone https://github.com/Not-Shubham09/Thermion.git
    ```

### Purpose of the Repository
This repository contains the complete ecosystem of the Thermion platform. It acts as the single source of truth for the project, hosting the AI physics models and training pipelines, the FastAPI backend serving telemetry and hosting safety agents, and the React dashboard for live 3D digital twin rendering. It is structured to facilitate seamless integration and deployment during the hackathon.

---

## 🚀 Core Platform Modules

Thermion is structured into seven tightly integrated operational modules:

### 1. AI Core (`ai/`)
Powered by native **PyTorch**. Leverages **Physics-Informed Neural Networks (PINN)** and **Physics-Informed Neural Operators (PINO)** to solve transient 3D heat equations and generalize thermal behavior across multiple battery chemistries and form factors.

### 2. Prediction Engine (`backend/services/prediction.py`)
Loads pre-trained PyTorch weight checkpoints (`.pt`) to run fast, low-latency spatial temperature prediction passes on incoming cell telemetry (Current, Voltage, SOC, and C-rate).

### 3. Battery Safety Agent (`backend/services/battery_agent.py`)
An autonomous LLM-powered safety monitor that processes live temperature maps, detects localized hotspot risks, and raises active safety warnings.

### 4. Battery Health Agent (`backend/services/health_agent.py`)
Analyzes thermal cycling history, tracking state-of-health (SOH) and predicting capacity fade using Arrhenius-based degradation chemistry metrics.

### 5. Recommendation Engine (`backend/services/recommendation_engine.py`)
Derives real-time mitigation feedback controls, recommending adjustments to charging current caps (C-rate ceilings) and active cooling system settings.

### 6. Digital Twin Dashboard (`frontend/src/pages/`)
A responsive, high-performance web dashboard displaying real-time telemetry curves, safety agent logs, health forecasts, and system controls.

### 7. Visualization Engine (`frontend/src/components/`)
Renders interactive 3D thermal mesh distributions of battery packs using **Three.js** and **React Three Fiber**.

---

## 👥 Team & Roles

*   **Project Lead**: 
    *   *Responsibilities*: GitHub Manager, Integration, Deployment
*   **AI Engineer**: 
    *   *Responsibilities*: Model Training, PINN/PINO Architectures
*   **Backend Engineer**: 
    *   *Responsibilities*: FastAPI API, Services, Database Integration
*   **Frontend Engineer**: 
    *   *Responsibilities*: React Dashboard, 3D Twin Rendering

---

## 🛠️ Startup Architecture

```
+-------------------------------------------------------------+
|                     VISUALIZATION ENGINE                    |
|             React Dashboard & 3D Twin Render                |
+------------------------------+------------------------------+
                               | WebSockets / HTTP
                               v
+-------------------------------------------------------------+
|                       FASTAPI BACKEND                       |
|   +-----------------------------------------------------+   |
|   |                  PREDICTION ENGINE                  |   |
|   |         (Loads PyTorch model checkpoint)            |   |
|   +--------------------------+--------------------------+   |
|                              |                              |
|   +--------------------------v--------------------------+   |
|   |        SAFETY AGENT      |       HEALTH AGENT       |   |
|   +--------------------------+--------------------------+   |
|                              |                              |
|   +--------------------------v--------------------------+   |
|   |               RECOMMENDATION ENGINE                 |   |
|   +-----------------------------------------------------+   |
+------------------------------^------------------------------+
                               | torch.load()
+------------------------------+------------------------------+
|                           AI CORE                           |
|       PINN / PINO Architectures & Training Pipelines        |
+-------------------------------------------------------------+
```

---

## 📦 Local Launch
Spin up the platform stack (database, backend engine, and React client) using Docker Compose:
```bash
docker-compose up --build
```
*   **Web Portal**: `http://localhost:3000`
*   **FastAPI Engine**: `http://localhost:8000/docs`

---

## 🛡️ Battery Alert Acknowledgement Feature

### What It Does
Provides persistent technician and user acknowledgement for battery health records when thermal risk, degradation, or Remaining Useful Life (RUL) warnings are triggered. Allows technicians to attach notes, record inspection status, and track timestamps directly within the platform.

### How It Works
- **Backend API**: Endpoints `POST /api/v1/alerts/acknowledge`, `GET /api/v1/alerts/acknowledgements`, and `GET /api/v1/alerts/acknowledgements/{alert_id}` handle persistent storage of acknowledgement status (`ACKNOWLEDGED`), technician notes, user signatures, and UTC timestamps via `AlertAcknowledgementService`.
- **Frontend Integration**: Integrated into the Thermal Alert Notification Center (`AlertsPage.tsx`) and the Autonomous Safety Agent panel (`SafetyAgentPanel.tsx`). Displays `✓ Acknowledged` status badges, technician inspection notes, and input controls. Acknowledgements persist across page refreshes via backend REST API storage.

### How to Test
1. **Backend Tests**: Run `.venv/bin/pytest backend/tests/test_alert_acknowledgement.py`
2. **Frontend UI**: Navigate to `/alerts` or view the Autonomous Safety Agent panel on the Dashboard, click **[Acknowledge Alert]**, type an inspection note (e.g. *"Battery inspected and temperature is being monitored."*), save, and refresh the browser page. The record remains acknowledged.

*   **Interactive API documentation**: `http://localhost:8000/docs`
