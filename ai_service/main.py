"""
AI Service - FastAPI app exposing:
- /health
- /analyze (file upload)
- /analyze-by-url (download and analyze)
- /models (list / reload)
- /train (trigger training - optional, for dev)
"""

from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import os, io, aiohttp, tempfile, logging

from .inference import analyze_plan, load_models, list_models
from .train.train_utils import start_training_job

app = FastAPI(title="AI Drawing Reader Service", version="1.0")

logger = logging.getLogger("ai_service")
logger.setLevel(logging.INFO)

# load models lazily on first request
MODEL_STATE = {"loaded": False}

@app.on_event("startup")
def startup_event():
    # Attempt to load models in background to speed up first request
    try:
        load_models()
        MODEL_STATE["loaded"] = True
        logger.info("Models loaded on startup")
    except Exception as e:
        logger.warning(f"Model load deferred: {e}")

@app.get("/health")
async def health():
    return {"status": "ok", "models_loaded": MODEL_STATE["loaded"]}

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    """
    Upload a drawing (pdf/png/jpg) and receive structured JSON analysis:
    - title block metadata
    - detected symbols/rooms
    - dimensions & scale
    - plot coverage & basic code checks
    - aiScore and etaReductionPct
    """
    # check file size
    data = await file.read()
    max_mb = int(os.getenv("MAX_UPLOAD_MB", "25"))
    if len(data) > max_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large")

    try:
        result = analyze_plan(data, filename=file.filename)
        return JSONResponse(result)
    except Exception as e:
        logger.exception("analyze error")
        raise HTTPException(status_code=500, detail=str(e))

class AnalyzeUrlPayload(BaseModel):
    url: str
    jobId: str | None = None

@app.post("/analyze-by-url")
async def analyze_by_url(payload: AnalyzeUrlPayload):
    """
    Download a file and analyze it. Useful when backend hosts files and passes accessible URLs.
    """
    url = payload.url
    if not url:
        raise HTTPException(status_code=400, detail="Missing url")
    try:
        # download
        async with aiohttp.ClientSession() as session:
            async with session.get(url, timeout=60) as resp:
                if resp.status != 200:
                    raise HTTPException(status_code=400, detail=f"Failed to download: {resp.status}")
                data = await resp.read()
        result = analyze_plan(data, filename=os.path.basename(url))
        return JSONResponse(result)
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("analyze-by-url error")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/models")
async def models():
    """List available model weights."""
    try:
        return {"models": list_models()}
    except Exception as e:
        logger.error("models list error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))

# Optional: start a training job (for dev only; in prod use dedicated training infra)
class TrainPayload(BaseModel):
    data_yaml: str
    epochs: int = 50

@app.post("/train")
async def train(payload: TrainPayload, background_tasks: BackgroundTasks):
    # schedule training in background and return job id
    job_id = start_training_job(payload.data_yaml, epochs=payload.epochs)
    background_tasks.add_task(start_training_job, payload.data_yaml, payload.epochs)
    return {"ok": True, "job_id": job_id}
