# models/predict.py
import joblib
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Dict, Any

def _load_model_and_prep(model_path: str):
    model_path = Path(model_path)
    out_dir = model_path.parent
    model = joblib.load(model_path)
    
    # load preprocessor (feature column order + scaler)
    prep_path = out_dir / "preprocessor.joblib"
    if prep_path.exists():
        prep = joblib.load(prep_path)
        feature_columns = prep.get("feature_columns", None)
        scaler = prep.get("scaler", None)
        categorical_features = prep.get("categorical_features", {})
    else:
        # fallback: try metadata.json
        meta_path = out_dir / "metadata.json"
        feature_columns = None
        scaler = None
        categorical_features = {}
        if meta_path.exists():
            import json
            with open(meta_path, "r") as f:
                meta = json.load(f)
            feature_columns = meta.get("feature_columns", None)
            categorical_features = meta.get("categorical_features", {})
    
    return model, feature_columns, scaler, categorical_features

def predict_single(input_dict: Dict[str, Any], model_path: str = "DevOps/models/model.pkl"):
    """
    Predict CO2 emissions from raw input values.
    
    IMPORTANT: This function expects RAW values from frontend:
      - fuelflow: 0-200 tons/hr
      - boilerload: 0-500 MW
      - ambient_temp: -20 to 80 °C
      - capture_on: 0 or 1
      - plant_type: "Coal", "Gas", "Biomass", or "Oil"
    
    These will be normalized to 0-1 range internally to match training data.
    
    Returns: CO2 emission percentage (0-50%)
    """
    model, feature_columns, scaler, categorical_features = _load_model_and_prep(model_path)
    if model is None:
        raise RuntimeError("Model could not be loaded from: " + model_path)
    
    if feature_columns is None:
        raise RuntimeError("Feature columns not found. Ensure preprocessor.joblib or metadata.json exists.")

    # Define normalization ranges (must match your training data ranges)
    # Based on your CSV example, the data is already normalized 0-1
    # So frontend raw values need to be normalized to 0-1
    NORMALIZATION_RANGES = {
        "fuelflow": (0, 200),      # tons/hr -> normalize to 0-1
        "boilerload": (0, 500),    # MW -> normalize to 0-1
        "ambient_temp": (-20, 80)  # °C -> normalize to 0-1
    }
    
    # Extract and normalize raw values
    local = {}
    
    # Get raw values
    raw_fuel = float(input_dict.get("fuelflow", input_dict.get("fuel_flow", 100)))
    raw_boiler = float(input_dict.get("boilerload", input_dict.get("boiler_load", 250)))
    raw_temp = float(input_dict.get("ambient_temp", input_dict.get("ambienttemp", 25)))
    
    # Normalize to 0-1 range (matching training data format)
    fuel_min, fuel_max = NORMALIZATION_RANGES["fuelflow"]
    boiler_min, boiler_max = NORMALIZATION_RANGES["boilerload"]
    temp_min, temp_max = NORMALIZATION_RANGES["ambient_temp"]
    
    local["fuelflow"] = np.clip((raw_fuel - fuel_min) / (fuel_max - fuel_min), 0, 1)
    local["boilerload"] = np.clip((raw_boiler - boiler_min) / (boiler_max - boiler_min), 0, 1)
    local["ambient_temp"] = np.clip((raw_temp - temp_min) / (temp_max - temp_min), 0, 1)
    
    # Handle capture_on (already 0/1)
    cap = input_dict.get("capture_on", input_dict.get("carbon_capture", input_dict.get("capture", 0)))
    if isinstance(cap, bool):
        cap = 1 if cap else 0
    local["capture_on"] = int(cap)

    # Create DataFrame with all feature columns initialized to 0
    X = pd.DataFrame(columns=feature_columns, data=np.zeros((1, len(feature_columns))))
    
    # Fill normalized numeric features
    for k in ["fuelflow", "boilerload", "ambient_temp"]:
        if k in X.columns:
            X.at[0, k] = local[k]
    
    # Handle capture_on
    if "capture_on" in X.columns:
        X.at[0, "capture_on"] = local["capture_on"]
    
    # Handle categorical features (one-hot encoding)
    for cat_key in ("plant_type", "fuel_type"):
        val = input_dict.get(cat_key, None)
        if val is not None:
            # Find matching one-hot column
            col_name = f"{cat_key}_{val}"
            if col_name in X.columns:
                X.at[0, col_name] = 1.0
            else:
                # Unknown category - try to find available categories
                cat_cols = [c for c in feature_columns if c.startswith(f"{cat_key}_")]
                if cat_cols:
                    print(f"[WARN] Unknown {cat_key} value: {val}. Known values: {[c.replace(f'{cat_key}_', '') for c in cat_cols]}")
                    # Use first available category as fallback
                    X.at[0, cat_cols[0]] = 1.0
    
    # Apply StandardScaler to numeric features (this was done during training)
    # The scaler expects the already-normalized 0-1 values
    if scaler is not None:
        numeric_cols = [c for c in ["fuelflow", "boilerload", "ambient_temp"] if c in X.columns]
        if numeric_cols:
            X[numeric_cols] = scaler.transform(X[numeric_cols])
    
    # Ensure correct data types
    X = X.astype(float)
    
    # Make prediction
    try:
        preds = model.predict(X)
    except Exception as e:
        raise RuntimeError(f"Prediction failed: {e}. Check that input features match training features.")
    
    # Return single scalar (first prediction)
    result = float(np.asarray(preds).flatten()[0])
    
    # Clamp to realistic CO2 emission range (0-50%)
    result = np.clip(result, 0.0, 50.0)
    
    return result

def predict_batch(csv_path: str, model_path: str = "DevOps/models/model.pkl", output_path: str = None):
    """
    Predict CO2 emissions for a batch CSV file.
    Returns DataFrame with predictions added as 'predicted_co2_emission' column.
    """
    df = pd.read_csv(csv_path)
    predictions = []
    
    for idx, row in df.iterrows():
        input_dict = row.to_dict()
        try:
            pred = predict_single(input_dict, model_path)
            predictions.append(pred)
        except Exception as e:
            print(f"[WARN] Failed to predict for row {idx}: {e}")
            predictions.append(np.nan)
    
    df["predicted_co2_emission"] = predictions
    
    if output_path:
        df.to_csv(output_path, index=False)
        print(f"Predictions saved to: {output_path}")
    
    return df