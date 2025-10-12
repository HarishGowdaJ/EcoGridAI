#!/usr/bin/env python3
import os, yaml, argparse
from smoke_co2.datasets import SmokeSegmentationDataset, default_transforms
from smoke_co2.models import SegmentationNet, CNNEmbedder, RegressionHead
from smoke_co2.trainer import train_regression
from torch.utils.data import DataLoader

def load_cfg(path):
    with open(path) as f:
        return yaml.safe_load(f)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default="configs/default.yaml")
    args = parser.parse_args()
    cfg = load_cfg(args.config)
    os.makedirs(cfg["checkpoints_dir"], exist_ok=True)

    ds = SmokeSegmentationDataset(data_dir=cfg["data_dir"], metadata_csv=os.path.join(cfg["data_dir"], "metadata.csv"),
                                  img_size=cfg["img_size"], transforms=default_transforms(cfg["img_size"]))
    dl = DataLoader(ds, batch_size=cfg["batch_size"], shuffle=True, num_workers=2)

    # load seg model
    seg = SegmentationNet()
    seg_path = os.path.join(cfg["checkpoints_dir"], "seg_best.pth")
    if os.path.exists(seg_path):
        seg.load_state_dict(torch.load(seg_path, map_location="cpu"))
        print("Loaded segmentation model:", seg_path)
    else:
        print("WARNING: seg_best.pth not found; using random seg model (not recommended)")

    embedder = CNNEmbedder()
    reg_head = RegressionHead(cnn_feat_dim=embedder.out_dim, scalar_dim=1)
    device = cfg.get("device", "cuda")
    embedder, reg_head = train_regression(seg, embedder, reg_head, dl, cfg, device)
    print("Regression training finished. Best models in checkpoints/")
