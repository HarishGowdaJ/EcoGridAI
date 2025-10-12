# models/utils.py
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

def _normalize_column_names(df: pd.DataFrame) -> pd.DataFrame:
    # Map commonly used names in your CSVs to canonical internal names
    mapping = {
        "fuel_flow": "fuelflow",
        "fuelflow": "fuelflow",
        "boiler_load": "boilerload",
        "boilerload": "boilerload",
        "ambient_temp": "ambient_temp",
        "ambienttemp": "ambient_temp",
        "carbon_capture": "capture_on",
        "carboncapture": "capture_on",
        "capture_on": "capture_on",
        "co2_emission": "co2_emission",
        "stack_CO2_percent": "co2_emission",
        "co2": "co2_emission",
        "plant_type": "plant_type",
        "fuel_type": "fuel_type",
        "timestamp": "timestamp",
        "region": "region",
    }
    present = {k: v for k, v in mapping.items() if k in df.columns}
    df = df.rename(columns=present)
    return df

def load_data(
    csv_path: str,
    target: str = "co2_emission",
    test_size: float = 0.2,
    random_state: int = 42,
):
    """
    Load CSV, normalize columns, create features and target, one-hot encode categorical features,
    return X_train, X_test, y_train, y_test, full_df, feature_columns, scaler

    Expected numeric features (if present): fuelflow, boilerload, ambient_temp
    Categorical: plant_type, fuel_type
    Binary flag: capture_on (0/1)
    Target column name: co2_emission (can be percent like 12.3)
    """

    df = pd.read_csv(csv_path)
    df = _normalize_column_names(df)

    # Ensure required columns exist
    required = ["capture_on"]
    # If numeric columns missing, create with zeros (so model doesn't break)
    numeric_feats = ["fuelflow", "boilerload", "ambient_temp"]
    for c in numeric_feats:
        if c not in df.columns:
            df[c] = 0.0

    # Standardize target name
    if target not in df.columns:
        raise KeyError(f"Target column '{target}' not found in CSV. Available: {df.columns.tolist()}")

    # Ensure capture_on is binary 0/1
    if df["capture_on"].dtype not in [np.int64, np.int32, "int64", "int32"]:
        df["capture_on"] = df["capture_on"].apply(
            lambda x: 1 if str(x).strip().lower() in ("1","true","t","yes","y","on") else 0
        ).astype(int)

    # Fill missing numeric with median
    for c in numeric_feats:
        df[c] = pd.to_numeric(df[c], errors="coerce")
        if df[c].isna().any():
            df[c].fillna(df[c].median(), inplace=True)

    # Categorical handling: one-hot encode plant_type and fuel_type if present
    cat_cols = []
    categorical_features = {}
    for c in ("plant_type", "fuel_type"):
        if c in df.columns:
            df[c] = df[c].fillna("unknown").astype(str)
            cat_cols.append(c)
            # Store unique values for later
            categorical_features[c] = sorted(df[c].unique().tolist())

    # One-hot encode categories (prefix to keep consistent)
    if cat_cols:
        dummies = pd.get_dummies(df[cat_cols], prefix=cat_cols, drop_first=False)
        df = pd.concat([df.drop(columns=cat_cols), dummies], axis=1)

    # Define features: everything except timestamp, target, region (if present)
    exclude = {"timestamp", target, "region"}
    feature_columns = [c for c in df.columns if c not in exclude]

    # Ensure deterministic column order
    feature_columns = sorted(feature_columns)

    X = df[feature_columns].copy()
    y = pd.to_numeric(df[target], errors="coerce")
    
    # Handle any NaN in target
    if y.isna().any():
        y = y.fillna(method="ffill").fillna(method="bfill")
    
    y = y.astype(float)

    # Split data BEFORE scaling to prevent data leakage
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, shuffle=True
    )

    # Scale numeric features only (not binary capture_on or one-hot encoded features)
    scaler = StandardScaler()
    numeric_cols = [c for c in numeric_feats if c in X.columns]
    
    if numeric_cols:
        X_train[numeric_cols] = scaler.fit_transform(X_train[numeric_cols])
        X_test[numeric_cols] = scaler.transform(X_test[numeric_cols])

    return X_train, X_test, y_train, y_test, df, feature_columns, scaler, categorical_features