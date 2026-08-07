# Architecture Decision Records (ADR)

Technical selections and reasons for Thermion architecture.

---

## ⚡ ADR 01: FastAPI for Backend API
*   **Decision**: Use **FastAPI** as the core backend framework.
*   **Reason**: Out-of-the-box support for asynchronous operations, automatic OpenAPI documentation, and Python-native Pydantic validation which matches AI/ML model integrations.
*   **Date**: 2026-08-07
*   **Owner**: Backend Engineer

## ⚛️ ADR 02: React for Frontend Dashboard
*   **Decision**: Use **React** (via Vite) for dashboard interface.
*   **Reason**: Large component ecosystem (Three.js wrappers, tailwind support) allowing rapid visual assembly in a 48-hour hackathon.
*   **Date**: 2026-08-07
*   **Owner**: Frontend Engineer

## 🔬 ADR 03: Native PyTorch for AI Models
*   **Decision**: Deploy models using native **PyTorch** (`torch.load()`).
*   **Reason**: Avoids translation compilation steps to ONNX; allows direct PyTorch tensor loading and retains model properties for active learning.
*   **Date**: 2026-08-07
*   **Owner**: AI Engineer

## 🧬 ADR 04: Physics-Informed Neural Operators (PINO)
*   **Decision**: Implement **PINO** instead of basic PINNs.
*   **Reason**: While PINNs solve individual cell parameters, PINOs allow operators to generalize across different cell geometries and mesh configurations without retraining.
*   **Date**: 2026-08-07
*   **Owner**: AI Engineer

## 📊 ADR 05: Plotly for Exploratory Charts
*   **Decision**: Use **Plotly** inside research Jupyter Notebooks.
*   **Reason**: Provides interactive zooming and spatial coordinate inspection when examining simulated 3D temperature grids before dashboard rendering.
*   **Date**: 2026-08-07
*   **Owner**: AI Engineer
