"""
Training utilities for YOLO + OCR pipelines.

This file provides:
- start_training_job(data_yaml, epochs) that registers a simple background job (returns job id).
- A wrapper to call Ultralytics YOLO training programmatically.

You must provide a `data.yaml` for YOLO with train/val paths and class names.
"""

import os, uuid, subprocess, logging

logger = logging.getLogger("ai_service.train")

TRAIN_LOG_DIR = os.path.join(os.getcwd(), "train_runs")
os.makedirs(TRAIN_LOG_DIR, exist_ok=True)

def start_training_job(data_yaml, epochs=50, weights="yolov8n.pt"):
    """
    Starts a training subprocess (non-blocking) and returns a job id.
    For production use a job queue (Celery, Airflow, Kubernetes job).
    """
    job_id = str(uuid.uuid4())
    out_dir = os.path.join(TRAIN_LOG_DIR, job_id)
    os.makedirs(out_dir, exist_ok=True)
    cmd = [
        "python", "-c",
        ("from ultralytics import YOLO; m=YOLO('%s'); m.train(data='%s', epochs=%d, project='%s')" %
         (weights, data_yaml, int(epochs), out_dir))
    ]
    logger.info("Starting training job %s: %s", job_id, cmd)
    # Start as background process
    try:
        subprocess.Popen(cmd)
    except Exception as e:
        logger.error("Failed to start training: %s", e)
        raise
    return job_id
