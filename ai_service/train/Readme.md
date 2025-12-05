# Training recipes (YOLO + OCR)

1. Prepare dataset
   - Convert DWG/PDF -> high-res PNG (300 DPI).
   - Label with LabelImg/CVAT/Roboflow and export YOLOv8 or COCO format.
   - Use classes for architectural symbols: wall, door, window, column, beam, staircase, gabion, title_block, scale_bar, dimension_line, room_label, north_arrow.

2. Create data.yaml for ultralytics with paths to train/val and class names.

3. Run training (example):
   - `python -c "from ultralytics import YOLO; m=YOLO('yolov8n.pt'); m.train(data='data.yaml', epochs=100, imgsz=1280, batch=8)"`

4. Place best weights at `models/weights/<your_weights>.pt` and update MODEL_WEIGHTS in .env.

5. For OCR, collect title-block text crops and fine-tune OCR models (PaddleOCR recommended).
