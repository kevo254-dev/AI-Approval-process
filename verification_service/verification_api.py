from flask import Flask, request, jsonify
from datetime import datetime, timedelta
import random
import os
import logging

# Import real API clients
try:
    from services.api_clients import ebk_client, boraqs_client, nca_client, isk_client
    USE_REAL_API = os.getenv('USE_REAL_API', 'false').lower() == 'true'
except ImportError:
    USE_REAL_API = False
    logging.warning("API clients not available, using mock data")

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Mock database for development/testing (fallback)
MOCK_PROFESSIONALS = {
    # EBK - Engineers Board of Kenya
    "EBK": {
        "E001234": {"name": "John Kamau", "status": "active", "expiry": "2025-12-31", "specialization": "Civil Engineering"},
        "E005678": {"name": "Mary Wanjiru", "status": "active", "expiry": "2026-06-30", "specialization": "Structural Engineering"},
        "E009876": {"name": "Peter Omondi", "status": "suspended", "expiry": "2024-03-15", "specialization": "Electrical Engineering"},
    },
    # BORAQS - Board of Registration of Architects & Quantity Surveyors
    "BORAQS": {
        "A002345": {"name": "Sarah Njeri", "status": "active", "expiry": "2025-09-30", "type": "Architect"},
        "Q003456": {"name": "David Kipchoge", "status": "active", "expiry": "2026-01-15", "type": "Quantity Surveyor"},
        "A007890": {"name": "Grace Akinyi", "status": "expired", "expiry": "2023-12-31", "type": "Architect"},
    },
    # NCA - National Construction Authority
    "NCA": {
        "NCA12345": {"name": "James Mutua", "status": "active", "expiry": "2025-11-30", "class": "NCA1"},
        "NCA67890": {"name": "Lucy Wambui", "status": "active", "expiry": "2026-03-20", "class": "NCA2"},
        "NCA45678": {"name": "Thomas Otieno", "status": "inactive", "expiry": "2024-08-15", "class": "NCA3"},
    },
    # ISK - Institution of Surveyors of Kenya
    "ISK": {
        "ISK9876": {"name": "Daniel Mwangi", "status": "active", "expiry": "2025-10-31", "type": "Land Surveyor"},
        "ISK5432": {"name": "Ann Chebet", "status": "active", "expiry": "2026-05-15", "type": "Quantity Surveyor"},
        "ISK3210": {"name": "Michael Barasa", "status": "suspended", "expiry": "2024-02-28", "type": "Land Surveyor"},
    }
}

@app.route('/')
def index():
    return jsonify({
        "service": "Instant Approval Processes - Verification Service",
        "version": "2.0.0",
        "status": "running",
        "mode": "production" if USE_REAL_API else "development (mock)",
        "supported_boards": ["EBK", "BORAQS", "NCA", "ISK"],
        "developers": "Kelvin Karani & Margaret Waithera",
        "contact": "0704072989"
    })

@app.route('/health')
def health():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    })

@app.route('/verify/professional', methods=['POST'])
def verify_professional():
    """
    Verify professional credentials across all boards
    """
    try:
        data = request.get_json()
        registration_number = data.get('registrationNumber')
        verification_body = data.get('verificationBody')
        
        if not registration_number or not verification_body:
            return jsonify({
                "success": False,
                "error": "Registration number and verification body are required"
            }), 400
        
        # Use real API if enabled
        if USE_REAL_API:
            try:
                if verification_body == 'EBK':
                    result = ebk_client.verify_engineer(registration_number)
                elif verification_body == 'BORAQS':
                    result = boraqs_client.verify_professional(registration_number)
                elif verification_body == 'NCA':
                    result = nca_client.verify_contractor(registration_number)
                elif verification_body == 'ISK':
                    result = isk_client.verify_surveyor(registration_number)
                else:
                    return jsonify({
                        "success": False,
                        "error": f"Invalid verification body: {verification_body}"
                    }), 400
                return jsonify(result)
            except Exception as e:
                logger.error(f"Real API verification failed: {e}. Falling back to mock.")
                # Fall through to mock if real API fails
        
        # Mock verification (fallback or development)
        if verification_body not in MOCK_PROFESSIONALS:
            return jsonify({
                "success": False,
                "error": f"Invalid verification body: {verification_body}"
            }), 400
        
        professional = MOCK_PROFESSIONALS[verification_body].get(registration_number)
        
        if not professional:
            return jsonify({
                "success": False,
                "error": f"Professional with registration number {registration_number} not found in {verification_body} database"
            }), 404
        
        # Check expiry
        expiry_date = datetime.strptime(professional['expiry'], "%Y-%m-%d")
        is_expired = expiry_date < datetime.now()
        
        return jsonify({
            "success": True,
            "data": {
                "registrationNumber": registration_number,
                "name": professional['name'],
                "status": professional['status'],
                "verified": professional['status'] == 'active' and not is_expired,
                "licenseExpiry": professional['expiry'],
                "isExpired": is_expired,
                "verificationBody": verification_body,
                "verifiedAt": datetime.now().isoformat()
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/verify/ebk', methods=['POST'])
def verify_ebk():
    """
    Verify with Engineers Board of Kenya
    """
    try:
        data = request.get_json()
        registration_number = data.get('registrationNumber')
        
        professional = MOCK_PROFESSIONALS["EBK"].get(registration_number)
        
        if not professional:
            return jsonify({
                "success": False,
                "error": f"Engineer with registration number {registration_number} not found in EBK database"
            }), 404
        
        expiry_date = datetime.strptime(professional['expiry'], "%Y-%m-%d")
        is_expired = expiry_date < datetime.now()
        
        return jsonify({
            "success": True,
            "data": {
                "registrationNumber": registration_number,
                "name": professional['name'],
                "status": professional['status'],
                "verified": professional['status'] == 'active' and not is_expired,
                "licenseExpiry": professional['expiry'],
                "specialization": professional['specialization'],
                "board": "Engineers Board of Kenya"
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/verify/boraqs', methods=['POST'])
def verify_boraqs():
    """
    Verify with BORAQS
    """
    try:
        data = request.get_json()
        registration_number = data.get('registrationNumber')
        
        professional = MOCK_PROFESSIONALS["BORAQS"].get(registration_number)
        
        if not professional:
            return jsonify({
                "success": False,
                "error": f"Professional with registration number {registration_number} not found in BORAQS database"
            }), 404
        
        expiry_date = datetime.strptime(professional['expiry'], "%Y-%m-%d")
        is_expired = expiry_date < datetime.now()
        
        return jsonify({
            "success": True,
            "data": {
                "registrationNumber": registration_number,
                "name": professional['name'],
                "status": professional['status'],
                "verified": professional['status'] == 'active' and not is_expired,
                "licenseExpiry": professional['expiry'],
                "type": professional['type'],
                "board": "Board of Registration of Architects & Quantity Surveyors"
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/verify/nca', methods=['POST'])
def verify_nca():
    """
    Verify with National Construction Authority
    """
    try:
        data = request.get_json()
        registration_number = data.get('registrationNumber')
        
        professional = MOCK_PROFESSIONALS["NCA"].get(registration_number)
        
        if not professional:
            return jsonify({
                "success": False,
                "error": f"Contractor with registration number {registration_number} not found in NCA database"
            }), 404
        
        expiry_date = datetime.strptime(professional['expiry'], "%Y-%m-%d")
        is_expired = expiry_date < datetime.now()
        
        return jsonify({
            "success": True,
            "data": {
                "registrationNumber": registration_number,
                "name": professional['name'],
                "status": professional['status'],
                "verified": professional['status'] == 'active' and not is_expired,
                "licenseExpiry": professional['expiry'],
                "class": professional['class'],
                "authority": "National Construction Authority"
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/verify/isk', methods=['POST'])
def verify_isk():
    """
    Verify with Institution of Surveyors of Kenya
    """
    try:
        data = request.get_json()
        registration_number = data.get('registrationNumber')
        
        professional = MOCK_PROFESSIONALS["ISK"].get(registration_number)
        
        if not professional:
            return jsonify({
                "success": False,
                "error": f"Surveyor with registration number {registration_number} not found in ISK database"
            }), 404
        
        expiry_date = datetime.strptime(professional['expiry'], "%Y-%m-%d")
        is_expired = expiry_date < datetime.now()
        
        return jsonify({
            "success": True,
            "data": {
                "registrationNumber": registration_number,
                "name": professional['name'],
                "status": professional['status'],
                "verified": professional['status'] == 'active' and not is_expired,
                "licenseExpiry": professional['expiry'],
                "type": professional['type'],
                "institution": "Institution of Surveyors of Kenya"
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8001, debug=True)
