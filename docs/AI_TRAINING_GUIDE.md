# AI Model Training Guide

Guide for training computer vision models on Kenyan building plans for automated compliance analysis.

## Overview

The AI service uses deep learning models to:
1. Detect building elements (walls, doors, windows, rooms)
2. Analyze compliance with Kenya Building Code
3. Calculate Floor Area Ratio (FAR)
4. Identify potential violations

## Dataset Requirements

### Data Collection Strategy

To train effective models, you need a dataset of Kenyan building plans with annotations.

**Minimum Dataset Size:**
- Training: 5,000+ annotated building plans
- Validation: 1,000+ plans
- Testing: 500+ plans

**Sources for Building Plans:**
1. **County Government Archives**
   - Request historical approved plans from county planning departments
   - Ensure proper data use agreements
   - Anonymize sensitive information

2. **Architectural Firms**
   - Partner with local architecture firms
   - Collect approved plan samples
   - Ensure variety in building types

3. **Educational Institutions**
   - University of Nairobi Architecture Department
   - Jomo Kenyatta University of Agriculture and Technology
   - Technical University of Kenya

4. **Synthetic Data Generation**
   - Use CAD software to generate synthetic plans
   - Vary parameters (plot size, building types, counties)
   - Ensure compliance with Kenya Building Code variations

### Data Annotation

Each building plan requires annotations for:

1. **Object Detection**
   - Bounding boxes around walls, doors, windows
   - Room segmentations with labels
   - Staircase and emergency exit locations

2**Compliance Labels**
   - Overall compliance score (0-100)
   - Specific violations with categories
   - FAR calculations
   - Setback measurements
   - Site coverage percentages

3. **Metadata**
   - County
   - Building type (residential, commercial, industrial)
   - Number of floors
   - Plot size

**Annotation Tools:**
- [CVAT](https://github.com/opencv/cvat) - For bounding boxes and segmentation
- [Label Studio](https://labelstud.io/) - For multi-task annotation
- [VGG Image Annotator](http://www.robots.ox.ac.uk/~vgg/software/via/) - Lightweight option

**Annotation Format (JSON):**
```json
{
  "image_path": "plans/nairobi/residential_001.pdf",
  "county": "Nairobi",
  "building_type": "residential",
  "plot_size": 500.0,
  "compliance_score": 85,
  "far_value": 1.8,
  "violations": [
    {
      "category": "Accessibility",
      "severity": "minor",
      "description": "Ramp gradient exceeds recommended ratio"
    }
  ],
  "detections": {
    "walls": [...],
    "doors": [...],
    "windows": [...]
  }
}
```

---

## Training Infrastructure

### Option 1: AWS SageMaker

**Setup:**
```bash
# Create SageMaker notebook instance
aws sagemaker create-notebook-instance \
  --notebook-instance-name iap-training \
  --instance-type ml.p3.2xlarge \
  --role-arn arn:aws:iam::YOUR_ACCOUNT:role/SageMakerRole

# Upload training data to S3
aws s3 sync ./dataset s3://iap-training-data/
```

**Training Job:**
```python
import sagemaker
from sagemaker.pytorch import PyTorch

estimator = PyTorch(
    entry_point='train/train_model.py',
    role='SageMakerRole',
    instance_type='ml.p3.2xlarge',
    instance_count=1,
    framework_version='2.1.0',
    py_version='py310',
    hyperparameters={
        'epochs': 50,
        'batch-size': 16,
        'learning-rate': 0.0001
    }
)

estimator.fit({'training': 's3://iap-training-data/'})
```

### Option 2: Google AI Platform

**Setup:**
```bash
# Create bucket for training data
gsutil mb gs://iap-training-data

# Upload dataset
gsutil -m cp -r ./dataset gs://iap-training-data/

# Submit training job
gcloud ai-platform jobs submit training iap_model_v1 \
  --region=us-central1 \
  --master-image-uri=gcr.io/cloud-aiplatform/training/pytorch-gpu.2-1:latest \
  --master-machine-type=n1-highmem-8 \
  --master-accelerator=count=1,type=nvidia-tesla-v100 \
  --job-dir=gs://iap-model-output \
  -- \
  --config=config/model_config.yaml
```

### Option 3: Local Training (Development)

**Requirements:**
- NVIDIA GPU with 8GB+ VRAM
- CUDA 11.8+
- 32GB+ RAM

**Setup:**
```bash
cd ai_service

# Install training dependencies
pip install -r requirements-training.txt

# Prepare data
python train/prepare_data.py --input ./dataset --output ./processed

# Start training
python train/train_model.py --config config/model_config.yaml
```

---

## Training Process

### 1. Data Preparation

```bash
# Convert PDFs to images
python scripts/pdf_to_image.py --input dataset/raw --output dataset/images

# Split data
python scripts/split_data.py \
  --input dataset/images \
  --train-ratio 0.7 \
  --val-ratio 0.2 \
  --test-ratio 0.1
```

### 2. Training

```bash
python train/train_model.py \
  --config config/model_config.yaml \
  --data-dir /data/building_plans \
  --output-dir ./checkpoints \
  --epochs 50 \
  --batch-size 16 \
  --learning-rate 0.0001
```

**Monitor Training:**
```bash
# Start TensorBoard
tensorboard --logdir=./checkpoints/logs

# View at http://localhost:6006
```

### 3. Validation

After each epoch, the model validates on the validation set and saves the best model.

**Key Metrics:**
- **Compliance Accuracy**: % of correct compliance score predictions
- **Violation Precision/Recall**: Accuracy of violation detection
- **FAR MAE**: Mean Absolute Error for FAR predictions
- **Detection mAP**: Mean Average Precision for object detection

### 4. Model Export

```bash
# Export best model for inference
python scripts/export_model.py \
  --checkpoint ./checkpoints/best_model_epoch_45.pth \
  --output ./models/production_model_v1.pth
```

---

## Model Evaluation

### Performance Benchmarks

Target metrics for production model:
- Compliance accuracy: >90%
- Violation detection F1-score: >0.85
- FAR prediction MAE: <0.2
- Inference time: <10 seconds per plan

### Testing

```bash
# Run evaluation on test set
python train/evaluate.py \
  --model ./models/production_model_v1.pth \
  --test-data /data/building_plans/test \
  --output ./evaluation_results.json
```

### Cross-Validation

Test model performance across different counties:
```python
# County-specific evaluation
python scripts/county_evaluation.py \
  --model ./models/production_model_v1.pth \
  --counties Nairobi,Mombasa,Kisumu,Nakuru
```

---

## Deployment

### 1. Upload Model to Cloud Storage

**AWS S3:**
```bash
aws s3 cp ./models/production_model_v1.pth \
  s3://iap-models/v1/production_model_v1.pth
```

**Google Cloud Storage:**
```bash
gsutil cp ./models/production_model_v1.pth \
  gs://iap-models/v1/production_model_v1.pth
```

### 2. Update AI Service

Modify `ai_service/app.py` to load the trained model:

```python
import torch
from train.train_model import BuildingPlanModel

# Load model on startup
model = BuildingPlanModel()
model.load_state_dict(torch.load('./models/production_model_v1.pth'))
model.eval()
```

### 3. Test in Production

```bash
# Deploy updated AI service
docker build -t iap-ai-service:v2 ./ai_service
docker push YOUR_REGISTRY/iap-ai-service:v2

# Update ECS/Cloud Run service
# ... use deployment commands from DEPLOYMENT.md
```

---

## Continuous Improvement

### Active Learning

1. **Collect Predictions**
   - Log all AI predictions in production
   - Identify low-confidence predictions
   - Flag for manual review

2. **Human-in-the-Loop**
   - County officials review flagged cases
   - Corrections feed back into training data
   - Retrain model quarterly

3. **Model Versioning**
   - Track model versions (v1, v2, etc.)
   - A/B test new models against production
   - Gradual rollout of improvements

### Retraining Schedule

- **Minor updates**: Monthly (bug fixes, small improvements)
- **Major updates**: Quarterly (new data, architecture changes)
- **Emergency**: As needed (critical bugs, compliance changes)

---

## Data Privacy and Security

### Compliance Requirements

1. **Kenya Data Protection Act, 2019**
   - Obtain consent for data collection
   - Anonymize personal information
   - Secure data storage and transmission

2. **Data Retention**
   - Training data: Retain indefinitely (anonymized)
   - Raw plans: Delete after annotation
   - Personal information: Delete after 90 days

3. **Access Control**
   - Restrict training data access
   - Audit all data access
   - Encrypt data at rest and in transit

---

## Troubleshooting

### Low Accuracy

**Causes:**
- Insufficient training data
- Data quality issues
- Class imbalance

**Solutions:**
- Collect more diverse data
- Apply data augmentation
- Use weighted loss functions

### Overfitting

**Signs:**
- High training accuracy, low validation accuracy
- Large gap between train and val loss

**Solutions:**
- Add dropout layers
- Use data augmentation
- Reduce model complexity
- Collect more data

### Long Training Time

**Solutions:**
- Use mixed precision training
- Increase batch size
- Use multiple GPUs
- Reduce image resolution (if acceptable)

---

## Cost Estimates

### AWS SageMaker Training

- **ml.p3.2xlarge** (1x V100 GPU): ~$3.80/hour
- 50 epochs @ 6 hours: ~$230
- Data storage (S3): ~$5/month

### Google AI Platform

- **n1-highmem-8 + V100**: ~$2.50/hour
- 50 epochs @ 6 hours: ~$150
- Data storage (GCS): ~$5/month

### Total Project Cost Estimate

- Initial training: $200-300
- Monthly retraining: $100-150
- Data storage: $10-20/month
- **Annual cost**: ~$1,500-2,500

---

## Support and Resources

- **PyTorch Documentation**: https://pytorch.org/docs
- **Computer Vision Tutorials**: https://pytorch.org/tutorials
- **Kenya Building Code**: Available from NCA

For technical assistance:
- Email: support@instantapproval.co.ke
- Developers: Kelvin Karani, Margaret Waithera
