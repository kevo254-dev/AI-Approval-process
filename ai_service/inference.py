"""
Inference glue: load detection model (YOLO) + OCR + layout parsing.
This file provides:
- load_models() -> loads YOLO model + OCR settings
- analyze_plan(file_bytes, filename) -> returns structured JSON
- list_models() -> available weight files
"""

import os
import io
import tempfile
from PIL import Image
import numpy as np
import pytesseract
import logging

# ultralytics YOLO model
try:
    from ultralytics import YOLO
except Exception:
    YOLO = None  # will raise if used without installation

# layoutparser for advanced document layout if available
try:
    import layoutparser as lp
except Exception:
    lp = None

logger = logging.getLogger("ai_service.inference")
MODEL = {"yolo": None, "weights_path": os.getenv("MODEL_WEIGHTS", "./models/weights/yolov8_arch_weights.pt")}

def list_models():
    base = os.path.dirname(MODEL["weights_path"])
    if not os.path.exists(base):
        return []
    files = [f for f in os.listdir(base) if f.endswith('.pt') or f.endswith('.onnx')]
    return files

def load_models():
    """
    Load YOLO model and configure OCR. This is intentionally simple;
    replace with more advanced loading (custom classes, mapping, anchors).
    """
    if MODEL["yolo"] is not None:
        return MODEL
    weights = MODEL["weights_path"]
    if not os.path.exists(weights):
        logger.warning(f"weights not found at {weights}; YOLO model not loaded")
        MODEL["yolo"] = None
        return MODEL
    if YOLO is None:
        raise RuntimeError("ultralytics YOLO not installed in environment")
    logger.info(f"Loading YOLO model from {weights}")
    MODEL["yolo"] = YOLO(weights)
    # configure tesseract if needed (set language)
    pytesseract.pytesseract.tesseract_cmd = os.getenv("TESSERACT_CMD", "/usr/bin/tesseract")
    return MODEL

def image_from_bytes(b):
    return Image.open(io.BytesIO(b)).convert("RGB")

def run_ocr(img_pil):
    # Use pytesseract; for better accuracy use PaddleOCR
    text = pytesseract.image_to_string(img_pil)
    data = pytesseract.image_to_data(img_pil, output_type=pytesseract.Output.DICT)
    return {"text": text, "data": data}

def detect_with_yolo(img_pil):
    model = MODEL.get("yolo")
    if model is None:
        logger.debug("YOLO not loaded; skipping detection")
        return []
    # ultralytics returns a Results object; we convert to list of detections
    results = model(np.array(img_pil))
    dets = []
    for r in results:
        boxes = getattr(r, "boxes", None)
        if boxes is None:
            continue
        xyxy = boxes.xyxy.cpu().numpy()
        cls = boxes.cls.cpu().numpy()
        conf = boxes.conf.cpu().numpy()
        for b, c, confv in zip(xyxy, cls, conf):
            dets.append({"xyxy": b.tolist(), "class_id": int(c), "conf": float(confv)})
    return dets

def estimate_scale(ocr_text, detections):
    """
    Extract scale (e.g., 1:100) from title block using OCR text.
    If not available, fallback to heuristic / user-supplied scale.
    """
    # simple search for patterns like "1:100"
    import re
    txt = ocr_text or ""
    match = re.search(r'1\s*[:/]\s*(\d{2,4})', txt)
    if match:
        denom = int(match.group(1))
        # scale 1:denom -> px to meter conversion depends on DPI; we return denom for now
        return {"scale_text": match.group(0), "denom": denom}
    return {"scale_text": None, "denom": None}

def compute_basic_area(detections, img_size, px_to_m=0.001):
    """
    Placeholder: compute built-up area from detection masks (requires segmentation).
    Here we return a stub using number of room detections.
    """
    area_m2 = len(detections) * 10  # stub: 10 m2 per detected room
    return area_m2

def analyze_plan(file_bytes, filename="file"):
    """
    End-to-end analysis wrapper. Returns:
    {
      ok: bool,
      filename,
      aiScore,
      etaReductionPct,
      detections: [...],
      ocr: {...},
      scale: {...},
      builtUpArea: x,
      plotCoverage: 0.12,
      violations: [...],
      notes: ...
    }
    """
    # ensure models loaded
    try:
        if MODEL["yolo"] is None and os.path.exists(MODEL["weights_path"]):
            load_models()
    except Exception as e:
        logger.warning("Model load attempt failed: %s", e)

    # convert PDF to image if needed (pdf2image)
    try:
        img = image_from_bytes(file_bytes)
    except Exception:
        # try using pdf2image if PIL can't open
        from pdf2image import convert_from_bytes
        pages = convert_from_bytes(file_bytes, dpi=300)
        img = pages[0]

    ocr_out = run_ocr(img)
    detections = detect_with_yolo(img)
    scale = estimate_scale(ocr_out.get("text", ""), detections)
    built_up_area = compute_basic_area(detections, img.size)
    # compute ai score (simple heuristic)
    score = 50 + min(40, int(len(detections) * 2))
    eta_reduction = int((score / 100.0) * 66)

    # placeholder violation rules (you must implement Kenya Building Code rules)
    violations = []
    if built_up_area > 500: violations.append({"code":"B001","message":"Large built-up area - manual review recommended"})

    return {
        "ok": True,
        "filename": filename,
        "aiScore": score,
        "etaReductionPct": eta_reduction,
        "detections": detections,
        "ocr": {"text_snippet": (ocr_out.get("text") or "")[:1000], "raw": ocr_out},
        "scale": scale,
        "builtUpArea": built_up_area,
        "plotCoverage": round(built_up_area / 1000.0, 4),
        "violations": violations,
        "notes": "Simulated analysis — replace compute_basic_area & violation rules with proper geometry analysis"
    }
