from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from services.ebk_oauth import verify_ebk_license
from services.nca_api import verify_nca_license
from services.boraqs import verify_boraqs
from services.nema import verify_nema

app = FastAPI(title="Kenya Professional & License Verification API", version="1.0")

class VerifyPayload(BaseModel):
    ebk: str | None = None
    nca: str | None = None
    boraqs: str | None = None
    nema: str | None = None

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/verify/all")
def verify_all(payload: VerifyPayload):
    """
    Unified verification endpoint.
    """
    results = {}

    if payload.ebk:
        results["ebk"] = verify_ebk_license(payload.ebk)

    if payload.nca:
        results["nca"] = verify_nca_license(payload.nca)

    if payload.boraqs:
        results["boraqs"] = verify_boraqs(payload.boraqs)

    if payload.nema:
        results["nema"] = verify_nema(payload.nema)

    return {"ok": True, "results": results}

@app.get("/verify/ebk/{license_no}")
def verify_ebk(license_no):
    return verify_ebk_license(license_no)

@app.get("/verify/nca/{reg_no}")
def verify_nca(reg_no):
    return verify_nca_license(reg_no)

@app.get("/verify/boraqs/{reg_no}")
def verify_boraqs_reg(reg_no):
    return verify_boraqs(reg_no)

@app.get("/verify/nema/{license_id}")
def verify_nema_license(license_id):
    return verify_nema(license_id)
