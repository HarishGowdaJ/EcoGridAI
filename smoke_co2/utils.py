import torch
import numpy as np
import os
from sklearn.metrics import mean_squared_error

def sigmoid(x):
    return 1/(1+np.exp(-x))

def mask_iou(pred_mask, true_mask, thr=0.5):
    pred = (pred_mask > thr).astype(np.uint8)
    true = (true_mask > 0.5).astype(np.uint8)
    inter = (pred & true).sum()
    union = (pred | true).sum()
    if union == 0:
        return 1.0 if inter==0 else 0.0
    return inter / union

def area_px_from_mask(mask_tensor):
    # mask_tensor: torch tensor (B,1,H,W) or numpy (H,W)
    if isinstance(mask_tensor, torch.Tensor):
        arr = mask_tensor.detach().cpu().numpy()
    else:
        arr = mask_tensor
    # assume binary/prob map; count > 0.5
    if arr.ndim == 4:
        arr = arr[:,0,:,:]
    return (arr > 0.5).sum(axis=(1,2))  # returns per-batch counts

def compute_physical_area(area_px, gsd):
    # area_px: scalar or array, gsd in meters/pixel
    return area_px * (gsd ** 2)
