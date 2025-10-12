import torch
import torch.nn as nn
import segmentation_models_pytorch as smp
import torchvision.models as models

class SegmentationNet(nn.Module):
    def __init__(self, encoder_name="resnet34", encoder_weights="imagenet"):
        super().__init__()
        self.net = smp.Unet(encoder_name=encoder_name, encoder_weights=encoder_weights,
                            in_channels=3, classes=1, activation=None)

    def forward(self, x):
        return self.net(x)  # logits (B,1,H,W)

class CNNEmbedder(nn.Module):
    def __init__(self, backbone="resnet18", pretrained=True):
        super().__init__()
        net = getattr(models, backbone)(pretrained=pretrained)
        self.features = nn.Sequential(*list(net.children())[:-1])  # remove fc
        self.out_dim = net.fc.in_features

    def forward(self, x):
        f = self.features(x)
        f = f.view(f.size(0), -1)
        return f

class RegressionHead(nn.Module):
    def __init__(self, cnn_feat_dim, scalar_dim=1, hidden=256):
        super().__init__()
        self.mlp = nn.Sequential(
            nn.Linear(cnn_feat_dim + scalar_dim, hidden),
            nn.ReLU(),
            nn.Linear(hidden, hidden//2),
            nn.ReLU(),
            nn.Linear(hidden//2, 1)
        )

    def forward(self, cnn_feat, scalar_feat):
        x = torch.cat([cnn_feat, scalar_feat], dim=1)
        return self.mlp(x).squeeze(1)
