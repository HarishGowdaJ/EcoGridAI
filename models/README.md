Absolutely ✅ — here’s a **clean, professional `README.md`** for your `EcoGrid/models` directory.
It documents training, prediction, dependencies, file structure, and integration clearly — ideal for both developers and DevOps usage.

---

### 📘 `EcoGrid/models/README.md`

```markdown
# 🧠 EcoGrid AI — Model Training & Prediction

This folder contains all **Machine Learning components** of the EcoGrid AI platform —  
responsible for **training**, **evaluating**, and **predicting** CO₂ emissions from thermal power plant data.

---

## 📂 Folder Overview

```

EcoGrid/models/
│
├── train_model.py     # Train a regression model on processed datasets
├── predict.py         # Load trained model and run CO₂ emission predictions
├── utils.py           # Shared helper functions (data loading, splitting, scaling)
└── README.md          # This documentation

```

Trained artifacts and metadata are stored in:
```

EcoGrid/DevOps/models/
├── model.pkl          # Serialized model (LightGBM / sklearn)
└── metadata.json      # Training metrics and metadata

````

---

## ⚙️ 1. Environment Setup

Before using any script, ensure your environment is prepared:

```bash
conda activate ax2     # or your virtualenv name
pip install -r requirements.txt
````

**Dependencies (core):**

* `lightgbm`
* `scikit-learn`
* `pandas`
* `numpy`
* `joblib`

---

## 🏋️ 2. Model Training

Train a new regression model using your processed dataset.

### Command:

```bash
python -m models.train_model \
  --data data/processed_synthetic_data_7days.csv \
  --out_dir DevOps/models \
  --model_name model.pkl
```

### Arguments:

| Argument       | Description                                  | Default             |
| -------------- | -------------------------------------------- | ------------------- |
| `--data`       | Path to training CSV file                    | **required**        |
| `--target`     | Target column name                           | `stack_CO2_percent` |
| `--out_dir`    | Directory to save trained model and metadata | `DevOps/models`     |
| `--model_name` | Output filename                              | `model.pkl`         |

### Example Output:

```
[INFO] Using LightGBM LGBMRegressor
[DONE] Training complete.
Metrics: R2=0.9609, MAE=0.0351, RMSE=0.0428
Model saved to DevOps/models/model.pkl
```

---

## 🔮 3. Prediction (Standalone)

You can test model predictions directly using Python:

```bash
python - <<'PY'
from models.predict import predict_single

sample_input = {
    'fuelflow': 180,
    'boilerload': 320,
    'ambient_temp': 28,
    'capture_on': 1
}

prediction = predict_single(
    input_dict=sample_input,
    model_path='DevOps/models/model.pkl'
)

print(f"Predicted CO₂ emission: {prediction:.4f}")
PY
```

✅ Output example:

```
Predicted CO₂ emission: 0.3871
```

*(Depending on dataset scale, this might represent 38.71 % CO₂ — see notes below.)*

---

## 🌡️ 4. Input Feature Schema

| Feature        | Description                      | Example | Unit      |
| -------------- | -------------------------------- | ------- | --------- |
| `fuelflow`     | Rate of fuel input to the boiler | 180     | tons/hour |
| `boilerload`   | Current load of the boiler       | 320     | MW        |
| `ambient_temp` | External ambient temperature     | 28      | °C        |
| `capture_on`   | Carbon capture system flag       | 0 / 1   | binary    |

**Target:**
`stack_CO2_percent` — measured or simulated CO₂ percentage in exhaust stack.

---

## 🧩 5. Integration in Backend / API

The backend (Flask or Node proxy) calls:

```
POST /api/predict
{
  "fuelflow": 180,
  "boilerload": 320,
  "ambient_temp": 28,
  "capture_on": 1
}
```

→ returns:

```json
{
  "predictions": [0.3871],
  "baseline": [0.8712],
  "avoided": [48.47],
  "metadata": {
    "model_version": "2025-10-10",
    "r2": 0.9609
  }
}
```

---

## 🧮 6. Notes on Scale and Units

* The model was trained on **synthetic data** where `stack_CO2_percent` values are between **0.3–0.9**.
* These values correspond to **fractions** (e.g., `0.39 ≈ 39%` CO₂).
* If real datasets use actual percent values (10–15), remove scaling or multiply predictions by 100.

To apply scaling automatically, you can modify `predict.py`:

```python
y_pred = model.predict(X)
y_pred = y_pred * 100  # convert to %
```

---

## 🧠 7. Retraining Best Practices

1. Generate new synthetic dataset:

   ```bash
   python data/scripts/generate_data.py
   ```
2. Verify dataset variance:

   ```bash
   python - <<'PY'
   import pandas as pd
   df = pd.read_csv("data/processed_synthetic_data_7days.csv")
   print(df.describe())
   PY
   ```
3. Retrain and save:

   ```bash
   python -m models.train_model --data data/processed_synthetic_data_7days.csv
   ```

---

## 📈 8. Future Extensions

* Integrate periodic auto-retraining via DevOps pipeline.
* Store model metrics in MongoDB or PostgreSQL.
* Add experiment tracking via **MLflow** or **Weights & Biases**.
* Support multiple models (energy forecasting, emission anomaly detection, etc.)

---

**Author:** EcoGrid AI Team
**Date:** October 2025
**License:** MIT

```

---


```
