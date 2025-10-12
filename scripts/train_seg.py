#!/usr/bin/env python3
import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
print("Current Working Directory:", os.getcwd())

import yaml
import argparse
from smoke_co2.datasets import SmokeSegmentationDataset, default_transforms
from smoke_co2.models import SegmentationNet
from smoke_co2.trainer import train_segmentation
from torch.utils.data import DataLoader


def load_cfg(path):
    """Load YAML config and auto-convert common numeric fields."""
    with open(path, 'r') as f:
        cfg = yaml.safe_load(f)

    # Auto-convert to proper numeric types if given as strings
    if "learning_rate" in cfg:
        try:
            cfg["learning_rate"] = float(cfg["learning_rate"])
        except ValueError:
            raise ValueError(f"Invalid learning_rate value: {cfg['learning_rate']}")

    if "batch_size" in cfg:
        try:
            cfg["batch_size"] = int(cfg["batch_size"])
        except ValueError:
            raise ValueError(f"Invalid batch_size value: {cfg['batch_size']}")

    if "img_size" in cfg:
        try:
            cfg["img_size"] = int(cfg["img_size"])
        except ValueError:
            pass  # Some users might pass tuples like [256, 256]

    return cfg


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default="configs/default.yaml")
    args = parser.parse_args()

    cfg = load_cfg(args.config)
    os.makedirs(cfg["checkpoints_dir"], exist_ok=True)

    # --- Dataset ---
    ds = SmokeSegmentationDataset(
        data_dir=cfg["data_dir"],
        metadata_csv=os.path.join(cfg["data_dir"], "metadata.csv"),
        img_size=cfg["img_size"],
        transforms=default_transforms(cfg["img_size"])
    )

    dl = DataLoader(
        ds,
        batch_size=cfg["batch_size"],
        shuffle=True,
        num_workers=2
    )

    # --- Model + Training ---
    model = SegmentationNet()
    device = cfg.get("device", "cuda")
    print(f"Using device: {device}")
    print(f"Learning rate: {cfg['learning_rate']} | Batch size: {cfg['batch_size']}")

    model = train_segmentation(model, dl, cfg, device)
    print("Segmentation training finished. Best model at checkpoints/seg_best.pth")
