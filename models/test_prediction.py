#!/usr/bin/env python3
"""
Test script to verify prediction normalization fix
Run this after retraining to ensure predictions vary with inputs
"""

import sys
from pathlib import Path

# Add project root to path
sys.path.append(str(Path(__file__).resolve().parents[1]))

from models.predict import predict_single

def test_predictions():
    """Test that predictions vary with different inputs"""
    
    print("=" * 70)
    print("PREDICTION NORMALIZATION TEST")
    print("=" * 70)
    
    # Test cases with varying inputs (RAW values as frontend sends)
    test_cases = [
        {
            "name": "Low Load, No Capture",
            "input": {
                "fuelflow": 50,
                "boilerload": 100,
                "ambient_temp": 20,
                "capture_on": 0,
                "plant_type": "Coal"
            }
        },
        {
            "name": "Medium Load, No Capture",
            "input": {
                "fuelflow": 100,
                "boilerload": 250,
                "ambient_temp": 25,
                "capture_on": 0,
                "plant_type": "Coal"
            }
        },
        {
            "name": "High Load, No Capture",
            "input": {
                "fuelflow": 150,
                "boilerload": 400,
                "ambient_temp": 30,
                "capture_on": 0,
                "plant_type": "Coal"
            }
        },
        {
            "name": "Medium Load, WITH Capture",
            "input": {
                "fuelflow": 100,
                "boilerload": 250,
                "ambient_temp": 25,
                "capture_on": 1,
                "plant_type": "Coal"
            }
        },
        {
            "name": "High Load, WITH Capture",
            "input": {
                "fuelflow": 150,
                "boilerload": 400,
                "ambient_temp": 30,
                "capture_on": 1,
                "plant_type": "Coal"
            }
        },
    ]
    
    results = []
    
    print("\nRunning predictions...\n")
    
    for test in test_cases:
        try:
            pred = predict_single(test["input"])
            results.append({
                "name": test["name"],
                "input": test["input"],
                "prediction": pred
            })
            print(f"✓ {test['name']}: {pred:.2f}%")
        except Exception as e:
            print(f"✗ {test['name']}: ERROR - {e}")
            results.append({
                "name": test["name"],
                "input": test["input"],
                "prediction": None,
                "error": str(e)
            })
    
    print("\n" + "=" * 70)
    print("ANALYSIS")
    print("=" * 70)
    
    # Check if predictions vary
    predictions = [r["prediction"] for r in results if r.get("prediction") is not None]
    
    if len(predictions) < 2:
        print("❌ FAILED: Not enough valid predictions")
        return False
    
    unique_preds = len(set(predictions))
    
    print(f"\nTotal predictions: {len(predictions)}")
    print(f"Unique values: {unique_preds}")
    print(f"Min prediction: {min(predictions):.2f}%")
    print(f"Max prediction: {max(predictions):.2f}%")
    print(f"Range: {max(predictions) - min(predictions):.2f}%")
    
    # Verify capture effect
    no_capture_preds = [r["prediction"] for r in results 
                        if r.get("prediction") and r["input"]["capture_on"] == 0]
    with_capture_preds = [r["prediction"] for r in results 
                          if r.get("prediction") and r["input"]["capture_on"] == 1]
    
    if no_capture_preds and with_capture_preds:
        avg_no_capture = sum(no_capture_preds) / len(no_capture_preds)
        avg_with_capture = sum(with_capture_preds) / len(with_capture_preds)
        print(f"\nAvg CO₂ without capture: {avg_no_capture:.2f}%")
        print(f"Avg CO₂ with capture: {avg_with_capture:.2f}%")
        print(f"Capture effectiveness: {avg_no_capture - avg_with_capture:.2f}% reduction")
    
    # Success criteria
    if unique_preds == 1:
        print("\n❌ FAILED: All predictions are identical!")
        print("   This indicates the model is not using input features properly.")
        return False
    
    if max(predictions) - min(predictions) < 0.5:
        print("\n⚠️  WARNING: Prediction range is very small (<0.5%)")
        print("   Model may not be sensitive enough to input changes.")
    
    print("\n✓ SUCCESS: Predictions vary with inputs!")
    print("=" * 70)
    return True

if __name__ == "__main__":
    try:
        success = test_predictions()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ TEST FAILED WITH ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)