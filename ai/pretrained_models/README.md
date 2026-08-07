# Pretrained Models

This folder holds the final, production-ready PyTorch model files.

## 📂 Model Format
*   **Filename**: `thermal_pino_latest.pt`
*   **Format**: Serialized PyTorch state dictionary or traced JIT script.
*   **Storage**: Git-ignored. Download using scripts or copy from checkpoints.

## 🔌 API Contract
The backend loads this file using:
```python
model = torch.load("models/thermal_pino_latest.pt", map_location=device)
```
Input tensor size is `[BatchSize, 6]` containing:
`[Current, Voltage, SOC, AmbientTemp, C_rate, BatteryType]`
Output tensor size is `[BatchSize, 1]` containing predicted core temperature.
