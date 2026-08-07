# Thermion Backend Infrastructure

FastAPI application layer serving real-time 3D battery core thermal predictions, autonomous AI safety agent advisories, control mitigations, and battery health degradation forecasts.

---

## 🏗️ Architecture & Component Topology

```text
[ Client / React Frontend ]
           |
           | HTTP REST (JSON) / OpenAPI v1
           v
[ FastAPI Core Application (`backend/main.py`) ]
  • RequestTracingMiddleware (UUID correlation & X-Process-Time headers)
  • Global Exception Handler Framework (`backend/utils/exceptions.py`)
  • Physics Validator Guard Layer (`backend/utils/physics_validation.py`)
           |
           v
[ Service Layer Logic (`backend/services/`) ]
  ├── PredictionService       (PyTorch model singleton + GeometryMeshCache)
  ├── BatterySafetyAgent      (Risk classifier & Markdown advisory generator)
  ├── RecommendationEngine   (C-rate throttling & cooling coefficient solver)
  ├── BatteryHealthAgent      (Arrhenius SOH & RUL cycle forecaster)
  ├── HeatmapGenerator        (Dense 3D voxel spatial grid interpolator)
  └── SystemStatusService     (Hardware, RAM, PyTorch, & uptime diagnostics)
```

---

## 📂 Backend Project Structure

- `backend/api/v1/`: Endpoints controller (`endpoints.py`) and router aggregator (`router.py`).
- `backend/config/`: Environment configuration hub (`settings.py`).
- `backend/middleware/`: Request tracing and performance measurement middleware (`request_tracing.py`).
- `backend/models/`: Pydantic schema re-exports (`schemas.py`).
- `backend/services/`: Domain business logic and PyTorch inference engine.
- `backend/tests/`: Automated unit and integration test suite (`test_api.py`, `conftest.py`).
- `backend/utils/`: Global exception handlers (`exceptions.py`), physics validator (`physics_validation.py`), structured logger (`logger.py`), and startup validator (`startup_validation.py`).

---

## ⚡ Local Development Launch

### 1. Environment Setup
```bash
# Create and activate virtual environment
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Launch FastAPI Dev Server
```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```
- **Interactive Swagger Documentation**: `http://localhost:8000/docs`
- **ReDoc API Portal**: `http://localhost:8000/redoc`
- **System Diagnostics Endpoint**: `http://localhost:8000/api/v1/system/status`

---

## 🧪 Testing Suite Execution

Run the complete automated pytest suite:
```bash
python -m pytest backend/tests/
```

---

## 🔧 Troubleshooting Guide

### 1. PyTorch Checkpoint Missing (`ai/pretrained_models/thermal_pino_latest.pt`)
- **Symptom**: Startup log displays warning `PyTorch model checkpoint not found at 'ai/pretrained_models/thermal_pino_latest.pt'`.
- **Solution**: The backend automatically activates the PINN Physics Thermal Solver fallback mode. The API remains 100% operational. To test full model weight loading, place a valid PyTorch `.pt` file in `ai/pretrained_models/thermal_pino_latest.pt`.

### 2. Port Conflict (`8000` occupied)
- **Symptom**: `[Errno 10048] error while attempting to bind on address ('0.0.0.0', 8000)`.
- **Solution**: Pass an alternative port: `uvicorn backend.main:app --reload --port 8001`.
