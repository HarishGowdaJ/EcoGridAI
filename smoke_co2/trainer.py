import os
import time
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from tqdm import tqdm
import numpy as np
from .utils import mask_iou, area_px_from_mask, compute_physical_area

def train_segmentation(model, dataloader, cfg, device):
    model.to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=cfg["learning_rate"])
    bce = nn.BCEWithLogitsLoss()
    best_loss = 1e9
    for epoch in range(cfg["epochs_seg"]):
        model.train()
        running = 0.0
        pbar = tqdm(dataloader, desc=f"Train Seg Epoch {epoch+1}/{cfg['epochs_seg']}")
        for imgs, masks, _, _, _ in pbar:
            imgs = imgs.to(device).float()
            masks = masks.to(device).float()
            logits = model(imgs)
            loss = bce(logits, masks)
            opt.zero_grad()
            loss.backward()
            opt.step()
            running += loss.item() * imgs.size(0)
            pbar.set_postfix(loss=loss.item())
        epoch_loss = running / len(dataloader.dataset)
        print(f"[Seg] Epoch {epoch+1} loss {epoch_loss:.6f}")
        # save
        if epoch_loss < best_loss:
            best_loss = epoch_loss
            torch.save(model.state_dict(), os.path.join(cfg["checkpoints_dir"], "seg_best.pth"))
    return model

def train_regression(seg_model, embedder, reg_head, dataloader, cfg, device):
    seg_model.to(device)
    embedder.to(device)
    reg_head.to(device)
    # freeze seg_model if desired (we assume seg_model already trained)
    seg_model.eval()
    opt = torch.optim.AdamW(list(embedder.parameters()) + list(reg_head.parameters()), lr=cfg["learning_rate"])
    criterion = nn.MSELoss()
    best_rmse = 1e9
    for epoch in range(cfg["epochs_reg"]):
        embedder.train()
        reg_head.train()
        running_loss = 0.0
        pbar = tqdm(dataloader, desc=f"Train Reg Epoch {epoch+1}/{cfg['epochs_reg']}")
        for imgs, masks, scalars, co2s, _ in pbar:
            imgs = imgs.to(device).float()
            masks = masks.to(device).float()
            # produce mask prediction and use it to crop or compute features
            with torch.no_grad():
                logits = seg_model(imgs)
                probs = torch.sigmoid(logits)
            # compute area in px per item
            area_px = (probs.detach().cpu().numpy() > 0.5).sum(axis=(2,3))  # (B,)
            # compute physical area using scalar gsd (scalars[:,0] is gsd)
            gsd = scalars[:,0].numpy()
            physical_area = area_px * (gsd ** 2)
            # Build scalar features (physical_area normalized)
            # Convert to torch
            scalar_feat = torch.from_numpy(np.stack([physical_area], axis=1).astype(np.float32)).to(device)
            # Optionally, crop masked region and feed into embedder - here use full image for simplicity
            emb = embedder(imgs)
            preds = reg_head(emb, scalar_feat)
            target = torch.tensor(co2s, dtype=torch.float32).to(device)
            loss = criterion(preds, target)
            opt.zero_grad()
            loss.backward()
            opt.step()
            running_loss += loss.item() * imgs.size(0)
            pbar.set_postfix(loss=loss.item())
        epoch_loss = running_loss / len(dataloader.dataset)
        rmse = np.sqrt(epoch_loss)
        print(f"[Reg] Epoch {epoch+1} RMSE {rmse:.4f}")
        if rmse < best_rmse:
            best_rmse = rmse
            torch.save(embedder.state_dict(), os.path.join(cfg["checkpoints_dir"], "embedder_best.pth"))
            torch.save(reg_head.state_dict(), os.path.join(cfg["checkpoints_dir"], "reghead_best.pth"))
    return embedder, reg_head
