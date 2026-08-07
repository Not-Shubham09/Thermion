# THERMION: Autonomous Battery Intelligence Platform
### *Startup Engineering Handbook & Project Blueprint*

This document serves as the master knowledge base and single source of truth for all developers and AI assistants working on **THERMION**. Every contributor must read, understand, and adhere to this context before modifying the codebase or generating code.

---

## 1. Project Overview

### What is Thermion?
Thermion is an enterprise-grade, real-time Autonomous Battery Intelligence Platform. It bridges the gap between raw battery physical behaviors and intelligent software management by mapping and predicting localized, internal cell thermography without placing intrusive sensor grids inside the cell core.

### Why It Exists & The Problem It Solves
As battery packs increase in energy density and charge rates (C-rate), thermal management becomes the primary bottleneck for safety and lifespan. 
*   **The Physical Constraint**: Thermocouples can only measure surface temperatures of a battery cell. The internal core temperature—where thermal runaway begins—remains a black box.
*   **The Thermion Solution**: Thermion solves the 3D heat equation in real-time, predicting temperature distribution throughout the cell volume based solely on standard external telemetry inputs.

### Why Battery Thermal Prediction Matters
*   **Thermal Runaway Mitigation**: NMC and LFP chemistries experience catastrophic self-heating if core temperatures exceed $55^\circ\text{C}$ to $60^\circ\text{C}$.
*   **Degradation Control**: Operating outside optimal temperature bounds ($15^\circ\text{C}$ to $35^\circ\text{C}$) accelerates capacity fade, lithium plating, and impedance growth.

### Why PINN and PINO?
*   **Physics-Informed Neural Networks (PINN)**: Traditional deep learning models ignore physical boundaries, yielding predictions that violate conservation laws. PINNs integrate the 3D transient heat equation directly into the network's loss function, ensuring physical consistency even with limited training data.
*   **Physics-Informed Neural Operators (PINO)**: While standard PINNs solve equations for a single fixed boundary or grid configuration, PINOs learn the underlying operator mapping between parameters and solutions. This enables Thermion to generalize predictions across cylinder, pouch, and prismatic geometries without retraining the entire neural network.

### AI + Agentic AI
Thermion is not just a predictive modeling dashboard. It marries **numerical AI (PINN/PINO)** for fast heat field predictions with **cognitive Agentic AI (LLM Agents)**. When the numerical engine predicts a thermal anomaly, autonomous agents evaluate the situation, consult manufacturer safety data sheets, run mitigation simulations, and prescribe actions (e.g., cell balancing or charging limits).

---

## 2. Vision

Thermion is envisioned as a SaaS battery analytics platform serving high-growth physical sectors:

```
                  +-------------------------------------------------+
                  |          THERMION ENTERPRISE PLATFORM           |
                  +-----------------------+-------------------------+
                                          |
        +------------------+--------------+---------------+------------------+
        |                  |                              |                  |
+-------v-------+  +-------v-------+              +-------v-------+  +-------v-------+
|   Electric    |  |  Grid Energy  |              |   Autonomous  |  |  Battery Cell |
|   Vehicles    |  |    Storage    |              |    Robotics   |  | Manufacturing |
+---------------+  +---------------+              +---------------+  +---------------+
```

*   **Electric Vehicles (EV)**: Embedded edge integration to run real-time core predictions inside the Battery Management System (BMS), enabling safe ultra-fast charging.
*   **Grid Energy Storage**: Predicts hot spots in utility-scale battery banks (containerized storage) to prevent cascading fires.
*   **Autonomous Robotics & Drones**: Dynamic C-rate optimization during high-drain maneuvers.
*   **Battery Manufacturing**: Online digital twin creation for cell validation during formation testing.

---

## 3. System Architecture

Thermion is structured into decoupled, specialized software layers:

```mermaid
graph TD
    subgraph Frontend [Visualization Engine & Twin Dashboard]
        FE_UI["React Dashboard UI"] --> FE_3D["React Three Fiber (3D Twin Render)"]
        FE_UI --> FE_CH["Recharts (Telemetry Plots)"]
    end

    subgraph Backend [FastAPI Application Layer]
        API["FastAPI API Endpoints"] --> PE["Prediction Engine (PyTorch CPU)"]
        API --> WS["WebSocket Streaming Server"]
        API --> AG["Autonomous Agent Layer"]
        
        subgraph Agents [Cognitive Agents]
            AG --> AG_SF["Battery Safety Agent"]
            AG --> AG_HL["Battery Health Agent"]
            AG --> AG_RC["Recommendation Engine"]
        end
        
        PE --> HM["Heatmap Grid Interpolator"]
        DB[("PostgreSQL Database")] <--> API
    end

    subgraph AI_Core [AI Subsystem]
        AI_MODEL["PINN / PINO Models"] --> AI_TRAIN["PyTorch Training Loop"]
        AI_TRAIN --> AI_CHECK["Checkpoints (.pt)"]
        AI_CHECK --> AI_EXPORT["Export (thermal_pino_latest.pt)"]
    end

    %% Data Flow Bridges
    AI_EXPORT -.->|Loaded by| PE
    WS -.->|Telemetry Stream| FE_UI
    API -.->|REST Queries| FE_UI
```

*   **AI Core**: Built in PyTorch, defining physical parameters and training weights.
*   **Prediction Engine**: Fast inference wrapper loading the `.pt` models to output temperature tensors.
*   **Battery Safety Agent**: Autonomous LLM inspector evaluating thermal limits breaches.
*   **Battery Health Agent**: Arrhenius degradation model forecasting capacity state.
*   **Recommendation Engine**: Expert rule engine outputting control interventions.
*   **Heatmap Generator**: 3D spatial interpolator translating discrete nodes into dense voxel meshes.
*   **Digital Twin Dashboard**: React/TS web system.

---

## 4. Complete Folder Structure

The repository is organized to separate concerns, enforce modularity, and maximize developer development speed:

*   **`ai/`**: AI Engineering domain.
    *   `datasets/`: Raw and processed cycle records (ignored by Git except for READMEs).
    *   `training/`: Learning scripts (`train.py`) and training loop metrics loggers.
    *   `models/`: Network architectures (Multi-layer PINNs, Fourier operators).
    *   `physics/`: Physical residual equations (3D conduction loss, boundary limits).
    *   `notebooks/`: Prototyping scratchpads.
    *   `checkpoints/`: Model weights during training (Git-ignored).
    *   `pretrained_models/`: Saved state dictionaries (`thermal_pino_latest.pt`).
*   **`backend/`**: Backend Engineering domain.
    *   `api/`: FastAPI routers mapping REST endpoints and WebSockets connections.
    *   `services/`: Business logic, containing placeholders: `prediction.py`, `battery_agent.py`, `health_agent.py`, `recommendation_engine.py`, and `heatmap_generator.py`.
    *   `models/`: Pydantic data schemas.
    *   `database/`: Database engines and connections pool.
    *   `utils/`: Logger formats and math conversions.
    *   `config/`: System config parameters loading environment files.
*   **`frontend/`**: Frontend Engineering domain.
    *   `src/components/`: Reusable widgets (Metric Cards, charts, 3D Canvas visualizers).
    *   `src/pages/`: Page containers (Dashboard layout, History log, Alert Center).
    *   `src/hooks/`: WebSocket handles and fetch operations.
    *   `src/services/`: HTTP request layers.
    *   `src/charts/`: Recharts templates.
    *   `src/animations/`: CSS transitions and Framer Motion configurations.
    *   `src/types/`: TS interfaces mirroring backend Pydantic models.
*   **`shared/`**: Modules common to both client and backend layers (schemas, bounds constants, validation utilities).
*   **`docs/`**: API specifications, architecture ADRs, and system math formulations.
*   **`presentation/`**: Pitch decks, notes, and demonstration scripts.
*   **`testing/`**: Integration and system end-to-end tests.
*   **`demo_assets/`**: Captured screencasts and stable demo JSON runs.

---

## 5. Team Structure

```
+-----------------------------------------------------------------------------------+
|                                  SHUBHAM (Project Lead)                           |
|                       GitHub, Architecture, Integration, CI/CD                     |
+--------+--------------------------+--------------------------+--------------------+
         |                          |                          |
+--------v-------+          +-------v-------+          +-------v-------+
|    RAJDEEP     |          |    GAUTAM     |          |    HARDIK     |
|   AI Training  |          |    Backend    |          |   Frontend    |
+----------------+          +---------------+          +---------------+
```

### 1. Project Lead: Shubham
*   **Responsibilities**: Repository management, branching permissions, CI/CD, docker configurations, integration verification, and deployment.
*   **Scope**: `.github/`, `docs/`, `presentation/`, `testing/`, `demo_assets/`, `docker-compose.yml`.

### 2. AI Training: Rajdeep
*   **Responsibilities**: Dataset extraction, physical loss calculations, PINN/PINO modeling, checkpoints generation, model evaluation, and exporting `.pt` files.
*   **Scope**: `ai/`.

### 3. Backend: Gautam
*   **Responsibilities**: FastAPI app setup, endpoints routing, WebSockets streaming, database migrations, model loading, and autonomous safety agent integrations.
*   **Scope**: `backend/`, `shared/`.

### 4. Frontend: Hardik
*   **Responsibilities**: Dashboard layouts, telemetry graphing, Three.js 3D battery core thermography, page transitions, and connecting backend interfaces.
*   **Scope**: `frontend/`, `shared/`.

---

## 6. Branch Strategy

We run four developers in parallel using isolated branches. Under no circumstances should anyone commit directly to `main`.

*   **Branch `ai`**: Rajdeep commits model architectures and training scripts here.
*   **Branch `backend`**: Gautam commits routes, services, database, and inference tasks here.
*   **Branch `frontend`**: Hardik commits dashboard UI, hooks, and 3D visualizers here.
*   **Branch `main`**: Reviewed and managed exclusively by Shubham (Project Lead).

### Pull Requests & Merging Policy
1.  All merges into `main` require a Pull Request (PR) from a developer branch (`ai`, `backend`, or `frontend`).
2.  The PR must use `PULL_REQUEST_TEMPLATE.md` and satisfy all checkboxes.
3.  Shubham is the only developer permitted to merge PRs into `main` after verifying `MERGE_CHECKLIST.md`.

---

## 7. Development Workflow

```
+-----------+     +--------------+     +-------------+     +--------------+
| Developer | --> | Check Branch | --> | Code & Test | --> | git commit   |
+-----------+     +-------^------+     +-------------+     +------+-------+
                          |                                       |
                   git pull origin                                v
                          |                                +--------------+
                    +-----+-----+     +--------------+     |  git push    |
                    | Git Merge | <-- | Review (PL)  | <-- | Pull Request |
                    +-----------+     +--------------+     +--------------+
```

1.  **Switch & Update**: `git checkout <your-branch>` followed by `git pull origin <your-branch>`.
2.  **Code & Validate**: Write modules and test locally (React server or Pytest).
3.  **Commit**: Format commits as semantic records (e.g. `feat(backend): add prediction service`).
4.  **Push**: `git push origin <your-branch>`.
5.  **Request**: Open a PR on GitHub comparing your branch to `main`.
6.  **Verify**: Project Lead reviews codes, executes checks, and merges.

---

## 8. AI Pipeline

```
+-----------+     +---------------+     +------------+     +------------+
|  Raw Data | --> | Preprocessing | --> | PINN Solver| --> | PINO Conv  |
+-----------+     +---------------+     +------------+     +-----+------+
                                                                 |
+-----------+     +---------------+     +------------+           |
| UI Visual | <-- | Model Load    | <-- | Weight .pt | <---------+
+-----------+     +---------------+     +------------+
```

1.  **Dataset**: Experimental discharge cycles (telemetry) combined with numerical simulation labels.
2.  **Preprocessing**: Data normalized between $[0, 1]$ and mapped onto 3D coordinates.
3.  **PINN**: Physical heat residual constraint calculates the loss for boundary conditions.
4.  **PINO**: Learns the temperature field operator mapping, enabling scaling to varying battery types.
5.  **Training**: Runs epochs, minimizing physical residuals and validation errors.
6.  **Checkpoint**: Saves weights in `ai/checkpoints/` as `.pt` states.
7.  **Export**: Saves finalized state to `ai/pretrained_models/thermal_pino_latest.pt`.
8.  **Backend**: Loads the model via PyTorch `torch.load()`.
9.  **Prediction**: Evaluates new telemetry in 10ms.
10. **Frontend**: Render mesh voxel coordinates in the React client.

---

## 9. Backend Pipeline

For every telemetry sample posted to the API:

```
[Telemetry Input JSON]
         |
         v
[Pydantic Validation (shared/schemas)]
         |
         v
[Trigger Battery Safety Agent (Anomalies Check)]
         |
         v
[Model Inference (PyTorch CPU predict)]
         |
         v
[Generate Control Recommendations (Recommendation Engine)]
         |
         v
[Evaluate State of Health (Health Agent SOH calculations)]
         |
         v
[Return Combined Response JSON]
```

---

## 10. Frontend Pipeline

How users interact with the dashboard:

```
[Landing Page (Platform overview)]
         |
         v
[Main Dashboard Layout]
         |
         v
[Telemetry Input (Form / WebSocket simulator)]
         |
         v
[API Call to Backend]
         |
         v
[Plot Dynamic Telemetry Curves (Recharts)]
         |
         v
[Render 3D Thermal Grid Voxel Mesh (Three.js)]
         |
         v
[Display AI Safety Agent Advice Markdown Box]
```

---

## 11. API Contract

The communication endpoints between frontend and backend:

### 1. Predict Temperature Grid
*   **Endpoint**: `POST /api/v1/predict`
*   **Request JSON**:
    ```json
    {
      "current": 4.5,
      "voltage": 3.82,
      "soc": 0.90,
      "ambient_temp": 25.0,
      "c_rate": 3.0,
      "battery_type": "prismatic"
    }
    ```
*   **Response JSON**:
    ```json
    {
      "max_temp": 48.2,
      "avg_temp": 36.5,
      "temp_distribution": [
        {"x": 0.0, "y": 0.0, "z": 0.0, "temp": 32.1},
        {"x": 0.5, "y": 0.5, "z": 1.0, "temp": 48.2}
      ],
      "status": "success"
    }
    ```

### 2. Battery Safety Analysis
*   **Endpoint**: `POST /api/v1/analysis`
*   **Request JSON**:
    ```json
    {
      "max_temp": 48.2,
      "c_rate": 3.0,
      "battery_type": "prismatic"
    }
    ```
*   **Response JSON**:
    ```json
    {
      "risk_level": "WARNING",
      "safety_status": "Core temperature approaching threshold limits.",
      "anomalies": ["Hotspot detected near positive terminal tab coordinate (0.5, 0.5, 1.0)"]
    }
    ```

### 3. Generate Control Recommendations
*   **Endpoint**: `POST /api/v1/recommendation`
*   **Request JSON**:
    ```json
    {
      "risk_level": "WARNING",
      "current": 4.5,
      "c_rate": 3.0
    }
    ```
*   **Response JSON**:
    ```json
    {
      "recommended_c_rate": 1.5,
      "cooling_action": "Increase convective cooling fan speed (Target h: 18 W/m²K)",
      "estimated_temp_decrease": 4.5
    }
    ```

### 4. Evaluate State of Health (SOH)
*   **Endpoint**: `POST /api/v1/health`
*   **Request JSON**:
    ```json
    {
      "battery_id": "cell_18650_001",
      "cumulative_cycles": 450,
      "average_operating_temp": 42.5
    }
    ```
*   **Response JSON**:
    ```json
    {
      "state_of_health_pct": 88.4,
      "internal_resistance_growth": 1.12,
      "remaining_useful_life_cycles": 320
    }
    ```

---

## 12. Data Flow

```
[User Action / Telemetry Feed]
       | (React components event / Form input)
       v
[Frontend State Store]
       | (Axios HTTP POST Payload / WebSocket client)
       v
[FastAPI Route Controller]
       | (Parameters mapped to scaled float lists)
       v
[PyTorch Model Inference]
       | (Runs model.forward() on coordinate grid)
       v
[Raw Heat Matrix Predictions]
       | (Interpolated by HeatmapGenerator service)
       v
[JSON Response Broadcast]
       | (React UI catches JSON stream)
       v
[Three.js Grid Render & Recharts update]
```

---

## 13. Coding Standards

### Python (AI & Backend)
*   **Format**: Strict adherence to **PEP 8**. Use `black` and `isort` for formatting.
*   **Type Safety**: Use Pydantic schemas for API inputs and output parameters.
*   **Testing**: Write functional test scripts inside `backend/tests/` using `pytest`.

### React & TypeScript (Frontend)
*   **Format**: ESLint with TypeScript strict configuration.
*   **Component Structure**: Decouple logic into custom hooks under `src/hooks/`. Keep UI views clean in `src/pages/`.
*   **Naming Conventions**:
    *   *Files*: PascalCase for React components (`MetricCard.tsx`), camelCase for helpers (`useWebSocket.ts`).
    *   *Folders*: Lowercase (`components`, `pages`, `hooks`).

### Git Commits
Conform to semantic commits defined in `COMMIT_GUIDELINES.md`:
*   `feat(<scope>): ...`
*   `fix(<scope>): ...`
*   `docs: ...`

---

## 14. UI Design Language

The Thermion dashboard must convey the aesthetic of a premium industrial software platform:

*   **Colors**:
    *   Background: Charcoal `#09090b` (Deep Space Dark)
    *   Panels: Glassmorphic borders with translucent slate `#18181b`
    *   Accents: Neon Cyan `#06b6d4` and Safety Amber `#f59e0b`
*   **Layout**: Balanced, high-density scientific dashboard. Left sidebar for controls, middle grid for 3D cells thermography, right panel for AI Agent safety advices.
*   **Visual Effects**: Smooth CSS animations, glassmorphism borders (`backdrop-filter: blur()`), and subtle glowing status rings on cell grids.

---

## 15. Project Goals

### Phase 1: MVP (Hour 24)
*   React dashboard displaying live charts and a basic 3D grid layout of a cell.
*   FastAPI backend executing model inference on standard inputs.
*   AI Core exporting a trained PINN model representing a cylindrical NMC cell.

### Phase 2: Good Version (Hour 36)
*   Autonomous safety agent parsing predictions and returning text recommendations in the UI.
*   Interpolated smooth heatmaps displaying thermal cores.
*   WebSockets streaming high-frequency mock cycles.

### Phase 3: Best Version (Hour 48)
*   PINO generalization enabling users to swap between Cylindrical and Prismatic cells.
*   State of Health degradation curves calculations.
*   Dockerized multi-container deployment ready to launch.

### Phase 4: Stretch Goals
*   Real-time electrochemical impedance spectroscopy (EIS) estimation.
*   Multi-cell pack monitoring simulations.

---

## 16. Current Status

*   **Repository Structure**: ✅ Complete (Directories mapped and populated with structural documentation)
*   **Architecture ADRs**: ✅ Complete (Decisions finalized in `DECISIONS.md`)
*   **AI Training Loop**: ❌ Not Started
*   **Backend Endpoints**: ❌ Not Started
*   **Frontend Components**: ❌ Not Started
*   **Platform Integration**: ❌ Not Started
*   **Production Deployment**: ❌ Not Started

---

## 17. Phase Plan

*   **Hour 0-2**: Align developers workspace setups, pull repo structure, lock PyTorch versions.
*   **Hour 2-6**: Code PINN loss math (`ai/physics/`), setup database migrations and FastAPI routers structure.
*   **Hour 6-12**: Train baseline NMC model, create React layout pages and Recharts bindings.
*   **Hour 12-24**: Link PyTorch weights loading to backend; implement 3D cell visualization mesh grids.
*   **Hour 24-36**: Code safety/health agent services, integrate WebSockets streams, add Framer Motion transitions.
*   **Hour 36-48**: Run integration tests, resolve UI performance issues, compile presentation slides, deploy.

---

## 18. Hackathon Demo Flow

This is the exact sequence the judges will interact with during the demo:

```
[Start Demo Screen]
       | (Thermion Platform splash and tagline)
       v
[Select Cell Geometry]
       | (User chooses 18650 NMC Cylindrical or Prismatic cell)
       v
[Run Cycling Profile]
       | (User clicks 'Fast Charge' / 'High Discharge' preset)
       v
[Observe Live Twin]
       | (3D core mesh animates. Core reaches 52°C. Warning triggers!)
       v
[View AI Agent Advice]
       | (Safety Agent generates real-time report detailing hotspot locations)
       v
[Apply Recommendation]
       | (User clicks 'Activate Mitigation'. C-rate throttles. Temperature decreases)
       v
[Inspect Battery Health]
       | (Health Agent displays SOH decay percentage and remaining useful cycles)
```

---

## 19. Future Scope

*   **Real Sensor Integration**: Connecting database inputs directly to hardware CAN-bus streams.
*   **IoT Telemetry Gateway**: Streaming cell stats directly from battery packs via ESP32 microcontrollers.
*   **Physical BMS Integration**: Exporting the PINO operator weights into low-power edge chips (e.g. STM32) for direct onboard calculations.
*   **Mobile Analytics Portal**: Responsive iOS/Android monitoring platform for field engineers.

---

## 20. Development Rules

For all developers and AI assistants:

1.  **Read this document** in full before writing or refactoring any code.
2.  **No structural edits**: Do not create new top-level directories or move files outside this architecture blueprint.
3.  **Respect domains**: Do not edit files outside your assigned module (e.g. AI modelers should not change backend config code).
4.  **No ONNX**: Build native PyTorch loading chains. All models must load via `torch.load()`.
5.  **No Code Placeholders**: When coding, write complete, syntactically correct logic. Do not insert empty templates unless specifically requested.
