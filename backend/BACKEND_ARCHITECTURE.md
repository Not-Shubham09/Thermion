# THERMION — Backend Architecture

**Owner: Gautam (Backend Engineer)**  
**Integration: Shubham (Project Lead)**

This document is the definitive reference for the `backend/` module. Every developer touching the backend must read this before writing code.

---

## Module Map

```
backend/
│
├── app/
│   └── main.py                  ← FastAPI app, CORS, lifespan, router mount
│
├── api/
│   ├── __init__.py
│   ├── routes.py                ← Route wiring (ALL 4 endpoints wired here)
│   └── websocket.py             ← WebSocket /ws endpoint for live streaming
│
├── config/
│   ├── __init__.py
│   └── settings.py              ← Pydantic BaseSettings, single .env reader
│
├── models/
│   ├── __init__.py
│   ├── schemas.py               ← Pydantic request/response models (API contract)
│   └── db_models.py             ← SQLAlchemy ORM table definitions
│
├── services/
│   ├── __init__.py
│   ├── prediction.py            ← PyTorch model load + inference
│   ├── battery_agent.py         ← Autonomous safety analysis agent (LLM)
│   ├── health_agent.py          ← SOH / RUL Arrhenius degradation agent
│   ├── recommendation_engine.py ← Control mitigation rule engine
│   └── heatmap_generator.py     ← 3D spatial grid interpolator
│
├── database/
│   ├── __init__.py
│   ├── session.py               ← Async SQLAlchemy engine + session factory
│   └── repository.py            ← CRUD helpers (no raw SQL in services)
│
├── utils/
│   ├── __init__.py
│   ├── logger.py                ← Structured logging setup
│   └── normalizer.py            ← Input feature scaling / denormalisation
│
├── requirements.txt             ← Pinned Python dependencies
└── Dockerfile                   ← Container definition
```

---

## Responsibility of Every Module

### `app/main.py`
- Instantiates the `FastAPI` application with title, description, version
- Registers CORS middleware (allows `localhost:3000` and the production origin)
- Mounts the API router under `/api/v1`
- Runs lifespan hooks (model load on startup, graceful shutdown)
- Exposes `GET /health` for Docker healthcheck probes

**Owner: Project Lead (Shubham) — integration concern. Do not modify without approval.**

---

### `api/routes.py`
- Declares the four REST endpoints: `POST /predict`, `/analysis`, `/recommendation`, `/health`
- Instantiates service singletons at module load time (not per request)
- Maps request models → service calls → response models
- No business logic here — only call the appropriate service and return

**Owner: Project Lead (Shubham). Route signatures are frozen by the API contract.**

### `api/websocket.py`
- Manages WebSocket connections on `ws://host/ws`
- Broadcasts prediction results to all connected frontend clients
- Runs on its own async loop separate from REST routes

**Owner: Gautam.**

---

### `config/settings.py`
- `class Settings(BaseSettings)` reads every value from `.env`
- Exported as a singleton: `from backend.config.settings import settings`
- Controls: `DATABASE_URL`, `PRETRAINED_MODEL_PATH`, `INFERENCE_DEVICE`, `OPENAI_API_KEY`, `ALLOWED_ORIGINS`
- Never hardcode env values anywhere else — always import `settings`

**Owner: Project Lead (Shubham). Add new fields here when a new config value is needed.**

---

### `models/schemas.py`
- All Pydantic v2 models for API inputs and outputs
- Mirrors `shared/schemas/api.ts` exactly — changes here require Hardik to update TypeScript types
- Models: `PredictRequest`, `PredictResponse`, `AnalysisRequest`, `AnalysisResponse`, `RecommendationRequest`, `RecommendationResponse`, `HealthRequest`, `HealthResponse`

**Owner: Project Lead (Shubham). API contract is locked — coordinate before changing.**

### `models/db_models.py`
- SQLAlchemy ORM table definitions
- Tables: `TelemetryRecord`, `PredictionLog`, `SafetyEvent`, `BatteryProfile`
- No database logic here — only table schema definitions (columns, types, relationships)

**Owner: Gautam.**

---

### `services/prediction.py`
- Loads `thermal_pino_latest.pt` via `torch.load()` at service instantiation
- Converts `PredictRequest` dict → normalised float tensor → model forward pass
- Denormalises output → returns `PredictResponse`-shaped dict
- Target latency: < 50ms per inference on CPU

**Owner: Gautam. Coordinate with Rajdeep on tensor input shape.**

### `services/battery_agent.py`
- Receives telemetry dict + prediction output
- Applies rule-based threshold classification using `shared/constants/thresholds.py`
- For `WARNING`/`CRITICAL`: optionally calls LLM (OpenAI / LangChain) for detailed safety narrative
- Returns `AnalysisResponse`-shaped dict

**Owner: Gautam.**

### `services/health_agent.py`
- Calculates State of Health (SOH) using the Arrhenius capacity fade formula:
  `SOH = 100 * exp(-A * exp(-Ea / (R * T)) * t)`
- Estimates Remaining Useful Life (RUL) from cycle count and thermal history
- Returns `HealthResponse`-shaped dict

**Owner: Gautam.**

### `services/recommendation_engine.py`
- Rule-based lookup: maps (`risk_level`, `c_rate`) → control action
- Calculates recommended C-rate ceiling (always ≤ `C_RATE_SAFE_MAX` from thresholds)
- No LLM call — deterministic, fast, always returns an action
- Returns `RecommendationResponse`-shaped dict

**Owner: Gautam.**

### `services/heatmap_generator.py`
- Takes sparse node list from `PredictResponse.temp_distribution`
- Uses `scipy.interpolate.griddata` (RBF or linear) to generate a dense 3D voxel grid
- Returns a structured dict Hardik renders in Three.js / React Three Fiber

**Owner: Gautam.**

---

### `database/session.py`
- Creates async SQLAlchemy engine from `settings.database_url`
- Exports `get_session()` as a FastAPI dependency
- All service methods that need DB access accept a `session` parameter — they do not import the engine directly

**Owner: Gautam.**

### `database/repository.py`
- CRUD helper functions: `save_telemetry()`, `get_prediction_history()`, `save_safety_event()`
- Accepts a `session` argument — no direct DB connection
- Services call repository functions, never raw SQLAlchemy directly

**Owner: Gautam.**

---

### `utils/logger.py`
- Configures `structlog` or stdlib `logging` with JSON output format
- One call: `from backend.utils.logger import logger`
- Consistent log format across all services

**Owner: Gautam.**

### `utils/normalizer.py`
- `normalize(value, min_val, max_val) → float` — scales inputs to `[0, 1]`
- `denormalize(value, min_val, max_val) → float` — reverses for output temperatures
- Used exclusively by `prediction.py` before building the model input tensor

**Owner: Gautam.**

---

## Data Flow Through the Backend

```
POST /api/v1/predict
        │
        ├─ Pydantic validates PredictRequest
        │
        ├─ utils/normalizer.py  →  scale inputs to [0,1] tensor
        │
        ├─ services/prediction.py  →  model.forward() → temp_distribution
        │
        ├─ services/heatmap_generator.py  →  dense 3D grid for frontend
        │
        ├─ database/repository.py  →  save_telemetry()   [async, non-blocking]
        │
        └─ return PredictResponse ──→ broadcast via api/websocket.py
                │
                ↓
POST /api/v1/analysis
        ├─ services/battery_agent.py  →  classify_risk() + optional LLM call
        └─ return AnalysisResponse
                │
                ↓
POST /api/v1/recommendation
        ├─ services/recommendation_engine.py  →  rule lookup
        └─ return RecommendationResponse
                │
                ↓
POST /api/v1/health
        ├─ services/health_agent.py  →  Arrhenius SOH + RUL
        └─ return HealthResponse
```

---

## Integration Points

| Connects To | Via | Contract |
|---|---|---|
| **AI Model (Rajdeep)** | `torch.load(settings.pretrained_model_path)` | Input: `Tensor[B, 6]`, Output: `Tensor[B, N, 1]` |
| **Frontend (Hardik)** | REST JSON + WebSocket | `shared/schemas/api.ts` |
| **Database** | `database/session.py` async engine | `DATABASE_URL` in `.env` |
| **LLM Agent** | `openai` / `langchain` via `settings.openai_api_key` | Optional — gracefully skip if key is empty |

---

## Running the Backend

```bash
# Local (development)
cd backend
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000

# Docker (full stack)
docker-compose up --build
```

Interactive API docs → `http://localhost:8000/docs`
