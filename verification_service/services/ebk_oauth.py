import os
import requests

EBK_TOKEN_URL = os.getenv("EBK_TOKEN_URL")
CLIENT_ID = os.getenv("EBK_CLIENT_ID")
CLIENT_SECRET = os.getenv("EBK_CLIENT_SECRET")

def get_ebk_access_token():
    """
    Mock OAuth2 client_credentials flow.
    In production replace with real EBK endpoint.
    """
    try:
        # MOCKED response
        return {
            "access_token": "mocked-ebk-access-token",
            "token_type": "Bearer",
            "expires_in": 3600
        }
    except Exception:
        raise RuntimeError("Failed to get EBK OAuth token")

def verify_ebk_license(license_no):
    """
    Mock license verification.
    """
    token = get_ebk_access_token()["access_token"]
    # MOCK verification
    if license_no.startswith("EBK"):
        return {
            "valid": True,
            "name": "Registered Engineer",
            "license_number": license_no,
            "category": "Professional Engineer",
            "issuer": "EBK"
        }
    return {"valid": False, "issuer": "EBK"}
