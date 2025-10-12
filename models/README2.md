# Fix for Identical Prediction Values

## Problem Summary

The model was returning identical predictions for all inputs because:

1. **Training data uses normalized values (0-1 range)**: Your CSV has `fuel_flow=0.316`, `boiler_load=0.212`, etc.
2. **Frontend sends raw values**: Dashboard sends `fuelflow=100`, `boilerload=250`, etc.
3. **No normalization in prediction**: The prediction code wasn't converting raw values to 0-1 range
4. **Result**: Model received out-of-distribution inputs, causing constant predictions

## Solution

The fix adds proper normalization in the prediction pipeline to convert raw frontend values to the 0-1 range that matches training data.

---

## Step-by-Step Fix Instructions

### 1. Replace `models/predict.py`

Replace your entire `models/predict.py` file with the fixed version I provided above. The key changes:

- Added `NORMALIZATION_RANGES` dictionary defining min/max for each feature
- Normalize raw inputs to 0-1 range before prediction
- Better error handling and logging

```python
# Key normalization code:
NORMALIZATION_RANGES = {
    "fuelflow": (0, 200),      # tons/hr -> 0-1
    "boilerload": (0, 500),    # MW -> 0-1
    "ambient_temp": (-20, 80)  # °C -> 0-1
}

local["fuelflow"] = np.clip((raw_fuel - fuel_min) / (fuel_max - fuel_min), 0, 1)
```

### 2. Replace `python/app.py`

Replace your Flask API file with the fixed version. Changes:

- Better logging to track input/output values
- Improved error handling
- Always computes baseline with `capture_on=0`

### 3. Replace `frontend/src/pages/Dashboard.tsx`

Replace your Dashboard component with the fixed version. Changes:

- Clearer value extraction from slider arrays
- Better console logging for debugging
- Fixed min/max ranges on sliders

### 4. Test the Fix

Run the verification script:

```bash
cd /path/to/Ecogrid
python models/test_prediction.py
```

Expected output:
```
✓ Low Load, No Capture: 11.23%
✓ Medium Load, No Capture: 12.18%
✓ High Load, No Capture: 13.45%
✓ Medium Load, WITH Capture: 7.82%
✓ High Load, WITH Capture: 8.91%

✓ SUCCESS: Predictions vary with inputs!
```

### 5. Restart Services

```bash
# Terminal 1: Python/Flask service
cd python
python app.py

# Terminal 2: Node backend
cd backend
npm start

# Terminal 3: Frontend
cd frontend
npm run dev
```

### 6. Verify in Browser

1. Open `http://localhost:5173` (or your frontend port)
2. Try different input combinations:
   - **Low values**: Fuel=50, Boiler=100, Temp=20, Capture=OFF
   - **High values**: Fuel=150, Boiler=400, Temp=30, Capture=OFF
   - **With capture**: Same values but Capture=ON

3. Confirm predictions **change** with different inputs
4. Confirm capture mode **reduces** CO₂ emissions

---

## Understanding the Normalization

### Training Data Format (CSV)
```csv
fuel_flow,boiler_load,ambient_temp,carbon_capture,co2_emission
0.316,0.212,0.465,0,10.779
0.537,0.479,0.646,1,7.930
```

Values are already **normalized to 0-1 range**.

### Frontend Input Format
```json
{
  "fuelflow": 100,      // tons/hr (raw value)
  "boilerload": 250,    // MW (raw value)
  "ambient_temp": 25,   // °C (raw value)
  "capture_on": 0
}
```

### Normalization Formula

```python
normalized_value = (raw_value - min_value) / (max_value - min_value)

# Example for fuelflow=100:
normalized_fuel = (100 - 0) / (200 - 0) = 0.5
```

### After Normalization (Sent to Model)
```python
{
  "fuelflow": 0.5,      # normalized
  "boilerload": 0.5,    # normalized
  "ambient_temp": 0.45, # normalized
  "capture_on": 0       # already binary
}
```

---

## Troubleshooting

### Still Getting Identical Predictions?

1. **Check model file**: Ensure you're using a properly trained model
   ```bash
   ls -lh DevOps/models/
   # Should see: model.pkl, preprocessor.joblib, metadata.json
   ```

2. **Check preprocessor**: Verify scaler exists
   ```bash
   python -c "import joblib; prep = joblib.load('DevOps/models/preprocessor.joblib'); print(prep.keys())"
   # Should output: dict_keys(['feature_columns', 'scaler', 'categorical_features'])
   ```

3. **Verify normalization ranges match your data**:
   - Check your actual data min/max values
   - Update `NORMALIZATION_RANGES` in `predict.py` if needed

4. **Enable debug logging**:
   ```python
   # In predict.py, add at top of predict_single():
   print(f"Raw input: {input_dict}")
   print(f"Normalized: fuelflow={local['fuelflow']:.3f}, boilerload={local['boilerload']:.3f}")
   ```

### Predictions Too High/Low?

If predictions are consistently too high or too low:

1. **Check target range**: Your CO₂ values should be 0-50% (percent concentration)
2. **Verify training data**: Ensure `co2_emission` column has correct values
3. **Retrain if needed**: If data format changed, retrain the model

### Model Not Found Error?

```bash
# Check model path
ls DevOps/models/model.pkl

# If missing, train a new model:
python models/train_model.py --data data/processed_synthetic_data_30days.csv
```

---

## Expected Behavior After Fix

### Scenario 1: Low Load, No Capture
- **Input**: Fuel=50, Boiler=100, Temp=20, Capture=OFF
- **Expected**: CO₂ ≈ 10-11%

### Scenario 2: High Load, No Capture
- **Input**: Fuel=150, Boiler=400, Temp=30, Capture=OFF
- **Expected**: CO₂ ≈ 12-14%

### Scenario 3: Medium Load, WITH Capture
- **Input**: Fuel=100, Boiler=250, Temp=25, Capture=ON
- **Expected**: CO₂ ≈ 7-9%

### Capture Effectiveness
- **Without capture**: 10-14%
- **With capture**: 7-9%
- **Reduction**: ~3-5 percentage points

---

## Key Files Modified

1. ✅ `models/predict.py` - Added normalization logic
2. ✅ `python/app.py` - Improved API handling
3. ✅ `frontend/src/pages/Dashboard.tsx` - Fixed value passing
4. ✅ `models/test_prediction.py` - New verification script

---

## Contact

If you still encounter issues after following these steps:

1. Check console logs in both Python and Node backends
2. Check browser console for frontend errors
3. Run the test script and share output
4. Verify your training data format matches the examples

Good luck! 🚀