import os
import pandas as pd
import numpy as np
from PIL import Image
from torch.utils.data import Dataset
import albumentations as A
from albumentations.pytorch import ToTensorV2

def default_transforms(img_size):
    return A.Compose([
        A.Resize(img_size, img_size),
        A.HorizontalFlip(p=0.5),
        A.RandomBrightnessContrast(p=0.5),
        A.Normalize(),
        ToTensorV2(),
    ])

class SmokeSegmentationDataset(Dataset):
    def __init__(self, data_dir, metadata_csv, img_size=256, transforms=None):
        self.data_dir = data_dir
        self.meta = pd.read_csv(metadata_csv)
        self.img_dir = os.path.join(data_dir, "images")
        self.mask_dir = os.path.join(data_dir, "masks")
        self.transforms = transforms if transforms is not None else default_transforms(img_size)
        self.img_size = img_size

    def __len__(self):
        return len(self.meta)

    def __getitem__(self, idx):
        row = self.meta.iloc[idx]
        img_path = os.path.join(self.img_dir, row["filename"])
        mask_path = os.path.join(self.mask_dir, row["mask"])
        img = np.array(Image.open(img_path).convert("RGB"))
        mask = np.array(Image.open(mask_path).convert("L"))
        mask = (mask > 127).astype("float32")[..., None]

        augmented = self.transforms(image=img, mask=mask)
        image = augmented["image"]
        mask = augmented["mask"].permute(2,0,1).float() if isinstance(augmented["mask"], np.ndarray) else augmented["mask"]  # ensure shape (1,H,W)

        # scalar features
        gsd = float(row.get("gsd_m_per_px", 1.0))
        # compute area in pixels (before transforms: estimate scale later if needed)
        # we'll compute physical area during training/validation via mask sum and gsd
        co2 = float(row.get("co2_kg", 0.0))

        scalar = np.array([gsd], dtype=np.float32)  # can expand to more features
        return image, mask, scalar, co2, row["filename"]
