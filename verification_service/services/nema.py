def verify_nema(license_id):
    if license_id.startswith("NEMA"):
        return {
            "valid": True,
            "issuer": "NEMA",
            "license_id": license_id,
            "category": "EIA/EA"
        }
    return {"valid": False, "issuer": "NEMA"}
