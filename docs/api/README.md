# API Specification Reference

FastAPI endpoint definitions.

*   `POST /api/v1/telemetry`: Submits sensor values (Current, Voltage, SOC, C-rate, Temp) for inference.
*   `POST /api/v1/agent/advice`: Requests safety actions from the autonomous AI Agent.
*   `WS /ws`: WebSocket route streaming live temperature arrays to the React client.
*   *Interactive Reference*: Visit `/docs` on the running API instance.
