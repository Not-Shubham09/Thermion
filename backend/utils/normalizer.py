"""
Thermion — Feature Normaliser

Scales model input features to [0, 1] and reverses for output temperatures.
Used exclusively by prediction.py before constructing the model input tensor.

Owner: Gautam (Backend Engineer)

Feature ranges are based on the training data distribution.
⚠️  These bounds must match the normalisation used during model training (Rajdeep).
    Coordinate with Rajdeep before changing any value here.
"""

# Feature bounds — must match training normalisation in ai/training/train.py
FEATURE_BOUNDS = {
    "current":      (0.0,   500.0),
    "voltage":      (2.5,   4.5),
    "soc":          (0.0,   1.0),
    "ambient_temp": (-20.0, 60.0),
    "c_rate":       (0.0,   10.0),
}

# Temperature output bounds from training labels
TEMP_OUTPUT_BOUNDS = (0.0, 100.0)   # °C, adjust if model was trained on a different range


def normalize(value: float, min_val: float, max_val: float) -> float:
    """Scale a value to [0, 1]."""
    return (value - min_val) / (max_val - min_val)


def denormalize(value: float, min_val: float, max_val: float) -> float:
    """Reverse [0, 1] normalisation back to original units."""
    return value * (max_val - min_val) + min_val


def normalize_inputs(request: dict) -> list[float]:
    """
    Convert a PredictRequest dict into a normalised feature vector.
    Returns a list of 5 floats in the order:
      [current, voltage, soc, ambient_temp, c_rate]
    """
    features = ["current", "voltage", "soc", "ambient_temp", "c_rate"]
    return [
        normalize(request[feat], *FEATURE_BOUNDS[feat])
        for feat in features
    ]


def denormalize_temperature(value: float) -> float:
    """Convert model output (normalised) back to °C."""
    return denormalize(value, *TEMP_OUTPUT_BOUNDS)
