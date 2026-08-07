# Thermion Backend

FastAPI application serving battery thermal intelligence and autonomous agent advisories.

## 📂 Layout
*   `api/`: API router handlers (REST and WebSockets).
*   `services/`: Engine models (`prediction.py`, `battery_agent.py`, `health_agent.py`, `recommendation_engine.py`, `heatmap_generator.py`).
*   `models/`: Schema validations and representations (Pydantic / SQLModel).
*   `database/`: Connection engines and SQL schemas.
*   `utils/`: Loggers, telemetry decoders, and math tools.
*   `config/`: Environment configuration manager.

## ⚡ PyTorch Model Loading
Place trained weights in `ai/pretrained_models/thermal_pino_latest.pt`. The backend loads the model at startup:
```python
# app/services/prediction.py
self.model = torch.load("ai/pretrained_models/thermal_pino_latest.pt", map_location=self.device)
```

## 🛠️ Run Backend
1. Create virtual environment: `python3 -m venv venv && source venv/bin/activate`
2. Install packages: `pip install -r requirements.txt`
3. Launch: `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
