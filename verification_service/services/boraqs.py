def verify_boraqs(reg_no):
    if reg_no.startswith("BORAQS"):
        return {
            "valid": True,
            "name": "Registered Architect",
            "issuer": "BORAQS",
            "registration_no": reg_no
        }
    return {"valid": False, "issuer": "BORAQS"}
