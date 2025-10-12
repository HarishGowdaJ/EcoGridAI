# dashboard/app.py
import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))


import streamlit as st
import pandas as pd
import plotly.graph_objs as go
from models.predict import predict_single
import joblib
from pathlib import Path
import time

MODEL_PATH = Path("DevOps/models/model.pkl")

st.set_page_config(page_title="CarbonTrackAI", layout="wide")

# --- header
st.title("CarbonTrackAI — Real-time CO₂ Prediction")
st.markdown("Interactively predict stack CO₂% for a thermal plant and see capture impact.")

# --- sidebar inputs
st.sidebar.header("Plant inputs")
fuelflow = st.sidebar.slider("Fuel flow (tons/hr)", 50.0, 400.0, 180.0, step=1.0)
boilerload = st.sidebar.slider("Boiler load (MW)", 50.0, 800.0, 320.0, step=1.0)
ambient_temp = st.sidebar.slider("Ambient temperature (°C)", -10.0, 50.0, 28.0, step=0.1)
capture_on = st.sidebar.checkbox("Carbon capture ON", value=True)

# optional: load model once and cache it
@st.cache_resource
def load_model(path):
    return joblib.load(path)

if not MODEL_PATH.exists():
    st.error(f"Model not found at {MODEL_PATH}. Run training first.")
else:
    model = load_model(MODEL_PATH)

    # --- prediction
    input_dict = {
        "fuelflow": float(fuelflow),
        "boilerload": float(boilerload),
        "ambient_temp": float(ambient_temp),
        "capture_on": int(capture_on),
    }
    predicted = predict_single(input_dict, model=model, model_path=str(MODEL_PATH))

    # Baseline estimate: same inputs but capture_off -> use predict_single
    baseline_input = input_dict.copy()
    baseline_input["capture_on"] = 0
    baseline_pred = predict_single(baseline_input, model=model, model_path=str(MODEL_PATH))

    avoided = baseline_pred - predicted

    # --- layout: two columns
    c1, c2 = st.columns([1, 2])

    with c1:
        st.metric("Predicted CO₂ (%)", f"{predicted:.4f}")
        st.metric("Baseline CO₂ (%)", f"{baseline_pred:.4f}", delta=f"{avoided:.4f}")
        st.markdown("---")
        st.write("Last updated:", time.strftime("%Y-%m-%d %H:%M:%S"))

    with c2:
        # Line chart: show current predicted vs baseline (single point)
        fig = go.Figure()
        fig.add_trace(go.Bar(x=["Baseline"], y=[baseline_pred], name="Baseline", marker_color="#FF5252"))
        fig.add_trace(go.Bar(x=["Predicted"], y=[predicted], name="Predicted (with capture)", marker_color="#4CAF50"))
        fig.update_layout(title="CO₂: Baseline vs Predicted", yaxis_title="CO₂ (%)", showlegend=True)
        st.plotly_chart(fig, use_container_width=True)

    # Optional: show a small historical simulation (e.g., vary fuel_flow)
    if st.checkbox("Show sensitivity: fuel flow vs CO₂"):
        import numpy as np
        values = np.linspace(max(0, fuelflow - 80), fuelflow + 80, 50)
        df_sim = pd.DataFrame({
            "fuelflow": values,
            "boilerload": [boilerload] * len(values),
            "ambient_temp": [ambient_temp] * len(values),
            "capture_on": [int(capture_on)] * len(values),
        })
        preds = [predict_single(row.to_dict(), model=model, model_path=str(MODEL_PATH)) for _, row in df_sim.iterrows()]
        fig2 = go.Figure()
        fig2.add_trace(go.Line(x=values, y=preds, name="Predicted CO₂"))
        fig2.update_layout(title="Sensitivity: Fuel flow vs Predicted CO₂", xaxis_title="Fuel flow", yaxis_title="CO₂ (%)")
        st.plotly_chart(fig2, use_container_width=True)
