import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from datetime import datetime, timedelta

# Simulate 48 hours of hourly data
hours = 48
start_time = datetime.now()
times = [start_time + timedelta(hours=i) for i in range(hours)]

# Set random seed for reproducibility
np.random.seed(42) 

# Generate parameters
fuel_flow = np.random.uniform(100, 200, hours)
boiler_load = np.random.uniform(50, 100, hours)
ambient_temp = np.random.uniform(20, 30, hours)
capture_on_off = np.random.choice([0, 1], hours)

# Compute baseline CO2
noise = np.random.normal(0, 5, hours)
stack_CO2_baseline = 100 + 0.1 * fuel_flow + 0.05 * boiler_load + noise

# Compute actual CO2 with reduction if capture is on
reduction_factor = np.random.uniform(0.6, 0.7, hours)  # 30-40% reduction
stack_CO2_% = np.where(capture_on_off == 0, stack_CO2_baseline, stack_CO2_baseline * reduction_factor)

# Create full dataset DataFrame
df_full = pd.DataFrame({
    'time': times,
    'fuel_flow': fuel_flow,
    'boiler_load': boiler_load,
    'ambient_temp': ambient_temp,
    'capture_on_off': capture_on_off,
    'stack_CO2_%': stack_CO2_%
})

# Save synthetic_data.csv
df_full.to_csv('dataset/data/synthetic_data.csv', index=False)
print("synthetic_data.csv saved successfully in dataset/data/.")

# Create baseline comparison DataFrame
df_comparison = pd.DataFrame({
    'time': times,
    'baseline_CO2': stack_CO2_baseline,
    'reduced_CO2': stack_CO2_%
})

# Save baseline_comparison.csv
df_comparison.to_csv('dataset/data/baseline_comparison.csv', index=False)
print("baseline_comparison.csv saved successfully in dataset/data/.")

# Optional: Create and save matplotlib plot
plt.figure(figsize=(12, 6))
plt.plot(times, stack_CO2_baseline, label='Baseline CO2', color='red', linewidth=2)
plt.plot(times, stack_CO2_%, label='Reduced CO2', color='blue', linewidth=2)
plt.xlabel('Time')
plt.ylabel('Stack CO2 %')
plt.title('Baseline vs Reduced CO2 Comparison Over 48 Hours')
plt.legend()
plt.xticks(rotation=45)
plt.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig('dataset/data/co2_comparison_plot.png', dpi=300, bbox_inches='tight')
print("CO2 comparison plot saved as co2_comparison_plot.png in dataset/data/.")
plt.close()  # Close the plot to free memory