AI Service - Drawing Reader

Endpoints:
- GET /health
- POST /analyze (multipart file upload)
- POST /analyze-by-url (json: { url, jobId })
- GET /models
- POST /train (dev only)

Notes:
- Replace stub logic in inference.py with production-grade geometry extraction and Kenya Building Code rules.
- Add GPU-enabled PyTorch & CUDA image for heavy training/inference.
- Secure training endpoints in production and move heavy training to dedicated infra.
