"""
AI Model Training Pipeline for Building Plan Analysis
Trains computer vision models on Kenyan building plans
"""

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset
import torchvision.transforms as transforms
from torchvision import models
import os
import yaml
from datetime import datetime
import logging
from pathlib import Path
import json
from PIL import Image
import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class BuildingPlanDataset(Dataset):
    """Dataset for building plan images with annotations"""
    
    def __init__(self, root_dir, annotations_file, transform=None):
        self.root_dir = Path(root_dir)
        self.transform = transform
        
        with open(annotations_file, 'r') as f:
            self.annotations = json.load(f)
    
    def __len__(self):
        return len(self.annotations)
    
    def __getitem__(self, idx):
        annotation = self.annotations[idx]
        
        img_path = self.root_dir / annotation['image_path']
        image = Image.open(img_path).convert('RGB')
        
        if self.transform:
            image = self.transform(image)
        
        # Extract labels (compliance score, violations, etc.)
        label = {
            'compliance_score': annotation.get('compliance_score', 0),
            'violations': annotation.get('violations', []),
            'far_value': annotation.get('far_value', 0),
        }
        
        return image, label


class BuildingPlanModel(nn.Module):
    """Computer vision model for building plan analysis"""
    
    def __init__(self, num_classes=10):
        super(BuildingPlanModel, self).__init__()
        
        # Use ResNet50 as backbone
        self.backbone = models.resnet50(pretrained=True)
        
        # Replace final layer
        num_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Linear(num_features, 512)
        
        # Additional layers for multi-task learning
        self.compliance_head = nn.Sequential(
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Linear(256, 1),
            nn.Sigmoid()  # Compliance score 0-1
        )
        
        self.violation_head = nn.Sequential(
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes),
            nn.Sigmoid()  # Multi-label classification
        )
        
        self.far_head = nn.Sequential(
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, 128),
            nn.ReLU(),
            nn.Linear(128, 1),
            nn.ReLU()  # FAR value (positive)
        )
    
    def forward(self, x):
        features = self.backbone(x)
        
        compliance = self.compliance_head(features)
        violations = self.violation_head(features)
        far = self.far_head(features)
        
        return {
            'compliance_score': compliance,
            'violations': violations,
            'far_value': far
        }


class Trainer:
    """Training pipeline for building plan model"""
    
    def __init__(self, config_path):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        logger.info(f"Using device: {self.device}")
        
        # Initialize model
        self.model = BuildingPlanModel(
            num_classes=self.config['model']['num_violation_classes']
        ).to(self.device)
        
        # Setup data transforms
        self.train_transform = transforms.Compose([
            transforms.Resize((512, 512)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ColorJitter(brightness=0.2, contrast=0.2),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])
        
        self.val_transform = transforms.Compose([
            transforms.Resize((512, 512)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])
        
        # Setup optimizer and loss
        self.optimizer = optim.AdamW(
            self.model.parameters(),
            lr=self.config['training']['learning_rate'],
            weight_decay=self.config['training']['weight_decay']
        )
        
        self.scheduler = optim.lr_scheduler.ReduceLROnPlateau(
            self.optimizer, mode='min', patience=5, factor=0.5
        )
        
        self.compliance_loss = nn.BCELoss()
        self.violation_loss = nn.BCELoss()
        self.far_loss = nn.MSELoss()
        
        # Create output directories
        self.checkpoint_dir = Path(self.config['training']['checkpoint_dir'])
        self.checkpoint_dir.mkdir(parents=True, exist_ok=True)
    
    def load_data(self):
        """Load training and validation datasets"""
        train_dataset = BuildingPlanDataset(
            self.config['data']['train_dir'],
            self.config['data']['train_annotations'],
            transform=self.train_transform
        )
        
        val_dataset = BuildingPlanDataset(
            self.config['data']['val_dir'],
            self.config['data']['val_annotations'],
            transform=self.val_transform
        )
        
        self.train_loader = DataLoader(
            train_dataset,
            batch_size=self.config['training']['batch_size'],
            shuffle=True,
            num_workers=4
        )
        
        self.val_loader = DataLoader(
            val_dataset,
            batch_size=self.config['training']['batch_size'],
            shuffle=False,
            num_workers=4
        )
        
        logger.info(f"Loaded {len(train_dataset)} training samples")
        logger.info(f"Loaded {len(val_dataset)} validation samples")
    
    def train_epoch(self):
        """Train for one epoch"""
        self.model.train()
        total_loss = 0
        
        for batch_idx, (images, labels) in enumerate(self.train_loader):
            images = images.to(self.device)
            
            self.optimizer.zero_grad()
            outputs = self.model(images)
            
            # Compute multi-task loss
            loss = 0
            if 'compliance_score' in labels:
                compliance_targets = torch.tensor(
                    labels['compliance_score'], dtype=torch.float32
                ).to(self.device).unsqueeze(1)
                loss += self.compliance_loss(outputs['compliance_score'], compliance_targets)
            
            # Add other losses as needed
            
            loss.backward()
            self.optimizer.step()
            
            total_loss += loss.item()
            
            if batch_idx % 10 == 0:
                logger.info(f"Batch {batch_idx}/{len(self.train_loader)}, Loss: {loss.item():.4f}")
        
        return total_loss / len(self.train_loader)
    
    def validate(self):
        """Validate model"""
        self.model.eval()
        total_loss = 0
        
        with torch.no_grad():
            for images, labels in self.val_loader:
                images = images.to(self.device)
                outputs = self.model(images)
                
                # Compute validation loss
                loss = 0
                if 'compliance_score' in labels:
                    compliance_targets = torch.tensor(
                        labels['compliance_score'], dtype=torch.float32
                    ).to(self.device).unsqueeze(1)
                    loss += self.compliance_loss(outputs['compliance_score'], compliance_targets)
                
                total_loss += loss.item()
        
        return total_loss / len(self.val_loader)
    
    def train(self):
        """Complete training loop"""
        best_val_loss = float('inf')
        
        for epoch in range(self.config['training']['num_epochs']):
            logger.info(f"\nEpoch {epoch + 1}/{self.config['training']['num_epochs']}")
            
            train_loss = self.train_epoch()
            val_loss = self.validate()
            
            logger.info(f"Train Loss: {train_loss:.4f}, Val Loss: {val_loss:.4f}")
            
            # Learning rate scheduling
            self.scheduler.step(val_loss)
            
            # Save checkpoint
            if val_loss < best_val_loss:
                best_val_loss = val_loss
                checkpoint_path = self.checkpoint_dir / f'best_model_epoch_{epoch}.pth'
                torch.save({
                    'epoch': epoch,
                    'model_state_dict': self.model.state_dict(),
                    'optimizer_state_dict': self.optimizer.state_dict(),
                    'train_loss': train_loss,
                    'val_loss': val_loss,
                }, checkpoint_path)
                logger.info(f"Saved best model to {checkpoint_path}")
        
        logger.info("Training completed!")


if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        config_path = 'config/model_config.yaml'
    else:
        config_path = sys.argv[1]
    
    trainer = Trainer(config_path)
    trainer.load_data()
    trainer.train()
