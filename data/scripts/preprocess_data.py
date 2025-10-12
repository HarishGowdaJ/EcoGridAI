import pandas as pd
from sklearn.preprocessing import MinMaxScaler

# Load the synthetic data
df = pd.read_csv('dataset/data/synthetic_data.csv')
print("Loaded synthetic_data.csv successfully.")

# Check for missing values
missing_values = df.isnull().sum().sum()
if missing_values > 0:
    print(f"Found {missing_values} missing values. Filling with column means.")
    df.fillna(df.mean(numeric_only=True), inplace=True)
else:
    print("No missing values found in the dataset.")

# Normalize specified features using MinMaxScaler
scaler = MinMaxScaler()
features_to_normalize = ['fuel_flow', 'boiler_load', 'ambient_temp']
df[features_to_normalize] = scaler.fit_transform(df[features_to_normalize])
print("Normalized features: fuel_flow, boiler_load, ambient_temp using MinMaxScaler.")

# Save the preprocessed dataset
df.to_csv('dataset/data/synthetic_data_preprocessed.csv', index=False)
print("synthetic_data_preprocessed.csv saved successfully in dataset/data/.")