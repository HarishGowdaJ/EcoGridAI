import random
from models.predict import predict_single

# Define real-world value ranges
value_ranges = {
    "fuelflow": (0, 500),      # adjust to your actual min/max
    "boilerload": (0, 1000),   # adjust to your actual min/max
    "ambient_temp": (-10, 50)  # adjust to your actual min/max (Celsius)
}

# Generate and predict 10 random values
predictions = []

for _ in range(10):
    # Randomize parameters
    fuelflow = random.randint(value_ranges["fuelflow"][0], value_ranges["fuelflow"][1]) / 100  # in 100s
    boilerload = random.randint(value_ranges["boilerload"][0], value_ranges["boilerload"][1]) / 100  # in 100s
    ambient_temp = random.randint(value_ranges["ambient_temp"][0], value_ranges["ambient_temp"][1])
    capture_on = random.choice([0, 1])  # Randomize capture_on between 0 or 1
    plant_type = random.choice(["Coal", "Gas", "Nuclear", "Renewable"])  # Random plant type

    # Prediction
    result = predict_single(
        {
            "fuelflow": fuelflow,
            "boilerload": boilerload,
            "ambient_temp": ambient_temp,
            "capture_on": capture_on,
            "plant_type": plant_type
        },
        model_path="DevOps/models/model.pkl",
        normalize_inputs=True,
        value_ranges=value_ranges
    )
    
    predictions.append(result)

print(predictions)
