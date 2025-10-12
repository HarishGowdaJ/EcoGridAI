#!/usr/bin/env python3
import os
import random
import math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import pandas as pd

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
IM_DIR = os.path.join(OUT_DIR, "images")
MSK_DIR = os.path.join(OUT_DIR, "masks")
os.makedirs(IM_DIR, exist_ok=True)
os.makedirs(MSK_DIR, exist_ok=True)

def random_smoke_image(idx, size=512):
    img = Image.new("RGB", (size, size), (120, 140, 150))
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)

    # create several overlapping ellipses to mimic a plume
    n = random.randint(1, 5)
    for _ in range(n):
        rx = random.randint(30, 120)
        ry = random.randint(20, 80)
        cx = random.randint(50, size-50)
        cy = random.randint(50, size-50)
        bbox = (cx-rx, cy-ry, cx+rx, cy+ry)
        draw.ellipse(bbox, fill=255)
    # blur mask to simulate soft edges
    mask = mask.filter(ImageFilter.GaussianBlur(radius=random.uniform(3, 15)))

    # create smoke overlay: grayscale with alpha equal to mask intensity
    smoke = Image.new("RGBA", (size, size), (random.randint(80,200), random.randint(80,200), random.randint(80,200), 0))
    alpha = mask.point(lambda p: int(p*0.6))  # make semi-transparent
    smoke.putalpha(alpha)
    base = img.convert("RGBA")
    combined = Image.alpha_composite(base, smoke).convert("RGB")

    # Variation in brightness/contrast
    arr = np.array(combined).astype(np.float32)
    arr = arr * random.uniform(0.8, 1.1)
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    combined = Image.fromarray(arr)

    return combined, mask

def main(num=200):
    rows = []
    for i in range(num):
        img, mask = random_smoke_image(i, size=512)
        fname = f"img_{i:04d}.jpg"
        mname = f"img_{i:04d}.png"
        img.save(os.path.join(IM_DIR, fname))
        mask.save(os.path.join(MSK_DIR, mname))

        # generate random gsd (m/pixel) and co2 (kg) correlated with mask area
        mask_arr = np.array(mask)
        area_px = (mask_arr > 50).sum()
        gsd = random.uniform(0.05, 2.0)  # meters per pixel (drone close to satellite)
        # synthetic co2: proportional to physical area * random factor
        co2 = area_px * (gsd**2) * random.uniform(0.5, 2.0)
        rows.append({"filename": fname, "mask": mname, "gsd_m_per_px": gsd, "co2_kg": float(co2)})

    df = pd.DataFrame(rows)
    df.to_csv(os.path.join(OUT_DIR, "metadata.csv"), index=False)
    print("Generated synthetic dataset:", len(df), "items at", OUT_DIR)

if __name__ == "__main__":
    main(num=500)
