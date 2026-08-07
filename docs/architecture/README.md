# System Architecture & Physics Formulation

Provides core heat transfer mathematics and operational layout flowcharts.

*   **Heat Conduction Equation**: $\rho C_p \frac{\partial T}{\partial t} - \nabla \cdot (k \nabla T) = q(t)$
*   **Convection Boundary Condition**: $-k \frac{\partial T}{\partial n} = h(T - T_{amb})$
*   **Design Schematic**: Ingest Sensor Stream -> FastAPI Inference (PyTorch) -> WebSocket Broadcast -> React (Three.js Twin UI).
