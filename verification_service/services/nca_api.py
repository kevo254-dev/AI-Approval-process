import os

API_KEY = os.getenv("NCA_API_KEY")

def verify_nca_license(reg_no):
    """
    Mock NCA check.
    """
    if not API_KEY:
        raise RuntimeError("NCA API Key missing")

    if reg_no.startswith("NCA"):
        return {
            "valid": True,
            "contractor_name": "NCA Registered Contractor",
            "registration_no": reg_no,
            "category": "Building Works",
            "issuer": "NCA"
        }
    return {"valid": False, "issuer": "NCA"}
