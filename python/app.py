# python/app.py
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import json
import traceback
import logging
import sys

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s: %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Resolve model path relative to repo root
ROOT = Path(__file__).resolve().parents[1]  # python/ -> repo root
MODEL_PATH = ROOT / "DevOps" / "models" / "model.pkl"
METADATA_PATH = ROOT / "DevOps" / "models" / "metadata.json"
PREPROCESSOR_PATH = ROOT / "DevOps" / "models" / "preprocessor.joblib"

# Define normalization ranges (raw input -> 0-1)
NORMALIZATION_RANGES = {
    "fuelflow": (0, 200),      # tons/hr
    "boilerload": (0, 500),    # MW
    "ambient_temp": (-20, 80)  # °C
}

# Load model and metadata on startup
model = None
metadata = None
scaler = None
feature_columns = None

def load_model():
    global model, metadata, scaler, feature_columns
    
    if model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
        model = joblib.load(MODEL_PATH)
        logger.info(f"✓ Model loaded from {MODEL_PATH}")
    
    if metadata is None and METADATA_PATH.exists():
        try:
            with open(METADATA_PATH, "r") as f:
                metadata = json.load(f)
            logger.info(f"✓ Metadata loaded")
        except Exception as e:
            logger.warning(f"Could not load metadata: {e}")
            metadata = None
    
    # Load preprocessor (scaler and feature columns)
    if PREPROCESSOR_PATH.exists():
        try:
            prep = joblib.load(PREPROCESSOR_PATH)
            scaler = prep.get("scaler")
            feature_columns = prep.get("feature_columns")
            logger.info(f"✓ Preprocessor loaded with {len(feature_columns)} features")
        except Exception as e:
            logger.warning(f"Could not load preprocessor: {e}")

load_model()

REQUIRED_FEATURES = ["fuelflow", "boilerload", "ambient_temp", "capture_on"]

def normalize_input(value, feature_name):
    """Normalize raw input value to 0-1 range"""
    if feature_name not in NORMALIZATION_RANGES:
        return value  # Don't normalize if no range defined
    
    min_val, max_val = NORMALIZATION_RANGES[feature_name]
    normalized = (value - min_val) / (max_val - min_val)
    return np.clip(normalized, 0, 1)

def validate_and_build_df(payload):
    """
    Validate payload and build DataFrame with normalized values
    """
    if isinstance(payload, list):
        rows = payload
    elif isinstance(payload, dict):
        rows = [payload]
    else:
        raise ValueError("Payload must be an object or list of objects")
    
    logger.info(f"Processing {len(rows)} row(s)")
    
    df = pd.DataFrame(rows)
    
    # Check for missing required fields
    missing = [c for c in REQUIRED_FEATURES if c not in df.columns]
    if missing:
        raise ValueError(f"Missing required fields: {missing}")
    
    # Log raw input values (first row only)
    if len(df) > 0:
        logger.info(f"Raw input: fuelflow={df['fuelflow'].iloc[0]}, "
                   f"boilerload={df['boilerload'].iloc[0]}, "
                   f"ambient_temp={df['ambient_temp'].iloc[0]}, "
                   f"capture_on={df['capture_on'].iloc[0]}")
    
    # Normalize capture_on to 0/1
    def _norm_capture(x):
        if pd.isna(x):
            return 0
        s = str(x).lower()
        return 1 if s in ("1", "true", "yes", "on") else 0
    
    df["capture_on"] = df["capture_on"].apply(_norm_capture)
    
    # Convert numeric fields
    for col in ["fuelflow", "boilerload", "ambient_temp"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    
    if df[["fuelflow", "boilerload", "ambient_temp"]].isnull().any().any():
        raise ValueError("Numeric fields contain invalid values")
    
    # NORMALIZE raw values to 0-1 range (matching training data)
    for col in ["fuelflow", "boilerload", "ambient_temp"]:
        df[col] = df[col].apply(lambda x: normalize_input(x, col))
    
    # Log normalized values (first row only)
    if len(df) > 0:
        logger.info(f"Normalized: fuelflow={df['fuelflow'].iloc[0]:.3f}, "
                   f"boilerload={df['boilerload'].iloc[0]:.3f}, "
                   f"ambient_temp={df['ambient_temp'].iloc[0]:.3f}")
    
    # Handle categorical features if present
    if "plant_type" in rows[0]:
        # One-hot encode if needed
        pass  # For now, we'll just use the numeric features
    
    # If we have feature_columns from preprocessor, ensure correct order
    if feature_columns:
        # Create DataFrame with all features, fill missing with 0
        result_df = pd.DataFrame(0, index=df.index, columns=feature_columns)
        
        # Fill in the features we have
        for col in REQUIRED_FEATURES:
            if col in result_df.columns:
                result_df[col] = df[col]
        
        # Handle plant_type if present
        if "plant_type" in rows[0]:
            plant_type = rows[0]["plant_type"]
            plant_col = f"plant_type_{plant_type}"
            if plant_col in result_df.columns:
                result_df[plant_col] = 1.0
                logger.info(f"Set plant_type={plant_type}")
        
        # Apply StandardScaler if available
        if scaler is not None:
            numeric_cols = [c for c in ["fuelflow", "boilerload", "ambient_temp"] 
                          if c in result_df.columns]
            if numeric_cols:
                result_df[numeric_cols] = scaler.transform(result_df[numeric_cols])
                logger.info(f"Applied StandardScaler to {numeric_cols}")
        
        return result_df
    else:
        # Fallback: just use the basic features
        return df[REQUIRED_FEATURES].copy()

@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        logger.info("=" * 60)
        logger.info("NEW PREDICTION REQUEST")
        
        payload = request.get_json(force=True)
        
        # Build and normalize input DataFrame
        df = validate_and_build_df(payload)
        
        # Make prediction with current settings
        logger.info("Making prediction...")
        preds = model.predict(df)
        logger.info(f"Prediction: {preds[0]:.2f}%")
        
        # Compute baseline (with capture_on=0)
        logger.info("Computing baseline (capture OFF)...")
        baseline_payload = payload.copy() if isinstance(payload, dict) else payload[0].copy()
        baseline_payload["capture_on"] = 0
        df_baseline = validate_and_build_df(baseline_payload)
        baseline_preds = model.predict(df_baseline)
        logger.info(f"Baseline: {baseline_preds[0]:.2f}%")
        
        # Compute avoided emissions
        avoided = []
        orig_capture = payload["capture_on"] if isinstance(payload, dict) else payload[0]["capture_on"]
        orig_capture = 1 if str(orig_capture).lower() in ("1", "true", "yes", "on") else 0
        
        for b, p in zip(baseline_preds.tolist(), preds.tolist()):
            if orig_capture == 1:
                avoided_val = float(b - p)
                avoided.append(avoided_val)
                logger.info(f"Avoided: {avoided_val:.2f}%")
            else:
                avoided.append(0.0)
        
        # Clamp predictions to realistic range
        preds = np.clip(preds, 0, 50)
        baseline_preds = np.clip(baseline_preds, 0, 50)
        
        response = {
            "predictions": [float(x) for x in preds.tolist()],
            "baseline": [float(x) for x in baseline_preds.tolist()],
            "avoided": [float(x) for x in avoided],
            "unit": "percent"
        }
        
        if metadata:
            response["metadata"] = metadata
        
        logger.info(f"Response: {response}")
        logger.info("=" * 60)
        
        return jsonify(response)
        
    except Exception as e:
        tb = traceback.format_exc()
        logger.error(f"ERROR: {e}")
        logger.error(tb)
        return jsonify({"error": str(e), "trace": tb}), 400

@app.route("/api/metadata", methods=["GET"])
def get_metadata():
    if metadata:
        return jsonify(metadata)
    return jsonify({"error": "no metadata available"}), 404

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "ML Model API",
        "model_loaded": model is not None,
        "preprocessor_loaded": scaler is not None
    })

if __name__ == "__main__":
    logger.info("=" * 60)
    logger.info("STARTING FLASK ML MODEL SERVICE")
    logger.info(f"Model path: {MODEL_PATH}")
    logger.info(f"Normalization ranges: {NORMALIZATION_RANGES}")
    logger.info(f"Port: 5050")
    logger.info("=" * 60)
    app.run(host="0.0.0.0", port=5050, debug=True)