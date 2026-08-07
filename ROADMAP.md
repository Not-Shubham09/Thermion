# THERMION - Hackathon Roadmap (48 Hours)

A timeline outlining responsibilities, tasks, and sequence dependencies.

---

## ⏱️ Timeline & Milestones

### Hour 0-2: Scoping, Setup & Environment Alignment
*   **AI Engineer**: Setup PyTorch locally, configure GPU workspace, download raw cell cycles.
*   **Backend Engineer**: Spin up FastAPI server, verify local PostgreSQL connection.
*   **Frontend Engineer**: Scaffold Vite/React app with TailwindCSS, setup main pages routing.
*   **Project Lead**: Establish repo branching policy, verify GitHub CI status.
*   *Dependencies*: Root configurations (`.env.example`, `.gitignore`) must be set.

### Hour 2-6: Foundation & Early Prototypes
*   **AI Engineer**: Code PINN loss equation in `ai/physics/`, verify input/output shapes in Jupyter.
*   **Backend Engineer**: Define SQL database schema and create API routing skeleton.
*   **Frontend Engineer**: Build layout grid, sidebar, and metric display card templates.
*   **Project Lead**: Set up Docker-compose mounting volumes.
*   *Dependencies*: Database schema approved before backend coding begins.

### Hour 6-12: Core Feature Implementation
*   **AI Engineer**: Train early PINO models; optimize data loss weights vs physical weights.
*   **Backend Engineer**: Integrate the PyTorch load engine (`torch.load`) and run initial inference scripts.
*   **Frontend Engineer**: Build 2D telemetry curves with Recharts; integrate WebSocket feeds.
*   **Project Lead**: Build continuous database seeds for manufacturer guidelines.
*   *Dependencies*: AI model exported as `thermal_pino_latest.pt` before backend inference testing.

### Hour 12-24: Intelligent Agents & 3D Twins
*   **AI Engineer**: Optimize PINN spatial boundary predictions; finalize `.pt` export.
*   **Backend Engineer**: Develop the Safety Agent, Health Agent, and Recommendation Engine templates.
*   **Frontend Engineer**: Build the 3D cell visualizer using React Three Fiber.
*   **Project Lead**: Integrate LangChain/OpenAI calls in safety agent checks.
*   *Dependencies*: Backend WebSocket pushes dynamic matrices before 3D dashboard visualizer integrates.

### Hour 24-36: Integration & Stress Testing
*   **AI Engineer**: Validate model latency, document prediction bounds in `ai/README.md`.
*   **Backend Engineer**: Connect dashboard metrics with active agent recommendation routes.
*   **Frontend Engineer**: Add Framer Motion micro-animations, hook up alert notification cards.
*   **Project Lead**: Write integration checks in `testing/`, debug WebSocket delays.
*   *Dependencies*: All components must run inside `docker-compose up --build`.

### Hour 36-48: Deployment, Video & Presentation
*   **AI Engineer**: Verify weights are exported, clean training notebooks of output blobs.
*   **Backend & Frontend Engineers**: Fix dashboard UI bugs, optimize styling.
*   **Project Lead**: Deploy to cloud provider, capture demo video, assemble the pitch deck.
*   *Dependencies*: Deployment stabilized before recording demo walk-throughs.
