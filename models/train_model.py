# models/train_model.py
import argparse
import json
import time
from pathlib import Path
import joblib
import numpy as np

from models.utils import load_data

def train(args):
    print(f"[INFO] Loading data from: {args.data} (target={args.target})")
    X_train, X_test, y_train, y_test, df, feature_columns, scaler, categorical_features = load_data(
        args.data, target=args.target
    )

    print(f"[INFO] Train size: {len(X_train)}, Test size: {len(X_test)}")
    print(f"[INFO] Target range: {y_train.min():.3f} - {y_train.max():.3f}")
    print(f"[INFO] Features: {len(feature_columns)}")
    
    # Try LightGBM, fallback to sklearn HistGradientBoostingRegressor
    try:
        import lightgbm as lgb
        
        n_estimators = 1000
        
        # Try to use GPU if available
        device = 'gpu' if args.gpu else 'cpu'
        if device == 'gpu':
            print("[INFO] Attempting to use GPU (RTX 4070)...")
        
        model = lgb.LGBMRegressor(
            n_estimators=n_estimators,
            learning_rate=0.03,
            num_leaves=31,
            max_depth=8,
            min_child_samples=20,
            subsample=0.8,
            colsample_bytree=0.8,
            reg_alpha=0.1,
            reg_lambda=0.1,
            random_state=42,
            device=device,
            gpu_platform_id=0,
            gpu_device_id=0,
            verbose=1,  # Show progress during training
            n_jobs=-1
        )
        algo_name = f"LightGBM ({device.upper()})"
        print(f"[INFO] Using LightGBM LGBMRegressor on {device.upper()}")
    except Exception as e:
        print(f'[WARN] LightGBM with GPU not available: {e}')
        print('[INFO] Falling back to sklearn HistGradientBoostingRegressor (CPU)')
        from sklearn.ensemble import HistGradientBoostingRegressor
        model = HistGradientBoostingRegressor(
            random_state=42, 
            max_iter=1000,
            learning_rate=0.03,
            max_depth=8,
            min_samples_leaf=20,
            l2_regularization=0.1,
            verbose=1  # Enable verbose for sklearn
        )
        algo_name = "HistGradientBoosting"

    # Fit
    print("[INFO] Training model...")
    start_time = time.time()
    model.fit(X_train, y_train)
    train_time = time.time() - start_time
    print(f"\n[INFO] Training completed in {train_time:.2f} seconds")

    # Predict
    print("[INFO] Predicting on train and test sets...")
    train_preds = model.predict(X_train)
    test_preds = model.predict(X_test)

    # Metrics
    from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
    
    train_r2 = r2_score(y_train, train_preds)
    train_mae = mean_absolute_error(y_train, train_preds)
    train_rmse = mean_squared_error(y_train, train_preds) ** 0.5
    
    test_r2 = r2_score(y_test, test_preds)
    test_mae = mean_absolute_error(y_test, test_preds)
    test_rmse = mean_squared_error(y_test, test_preds) ** 0.5

    print("\n" + "="*60)
    print("TRAINING METRICS:")
    print(f"  R² Score: {train_r2:.4f}")
    print(f"  MAE: {train_mae:.4f}")
    print(f"  RMSE: {train_rmse:.4f}")
    print("\nTEST METRICS:")
    print(f"  R² Score: {test_r2:.4f}")
    print(f"  MAE: {test_mae:.4f}")
    print(f"  RMSE: {test_rmse:.4f}")
    print("="*60 + "\n")

    # Save model + metadata + feature columns + scaler
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    model_path = out_dir / args.model_name
    joblib.dump(model, model_path)

    meta = {
        "model_path": str(model_path),
        "trained_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "train_r2": float(train_r2),
        "train_mae": float(train_mae),
        "train_rmse": float(train_rmse),
        "test_r2": float(test_r2),
        "test_mae": float(test_mae),
        "test_rmse": float(test_rmse),
        "algo": algo_name,
        "feature_columns": feature_columns,
        "target_range": {"min": float(y_train.min()), "max": float(y_train.max())},
        "categorical_features": categorical_features
    }
    meta_path = out_dir / "metadata.json"
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)

    # Save preprocessor info (feature list + scaler) for predict time
    prep_path = out_dir / "preprocessor.joblib"
    joblib.dump({
        "feature_columns": feature_columns,
        "scaler": scaler,
        "categorical_features": categorical_features
    }, prep_path)

    # If LightGBM, save feature importances in readable form
    try:
        fi = getattr(model, "feature_importances_", None)
        if fi is not None:
            fi_map = dict(zip(feature_columns, fi.tolist()))
            # Sort by importance
            fi_sorted = sorted(fi_map.items(), key=lambda x: x[1], reverse=True)
            with open(out_dir / "feature_importances.json", "w") as f:
                json.dump(dict(fi_sorted), f, indent=2)
            print("\nTop 10 Most Important Features:")
            for feat, imp in fi_sorted[:10]:
                print(f"  {feat}: {imp:.4f}")
    except Exception:
        pass

    print("\n[DONE] Training complete.")
    print(f"Model saved to: {model_path}")
    print(f"Metadata saved to: {meta_path}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=str, required=True, help="Path to processed CSV")
    parser.add_argument("--target", type=str, default="co2_emission")
    parser.add_argument("--out_dir", type=str, default="DevOps/models")
    parser.add_argument("--model_name", type=str, default="model.pkl")
    parser.add_argument("--gpu", action="store_true", help="Use GPU acceleration (requires LightGBM GPU version)")
    args = parser.parse_args()
    train(args)