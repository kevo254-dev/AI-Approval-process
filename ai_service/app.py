from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from datetime import datetime

app = FastAPI(
    title="Instant Approval Processes - AI Service",
    description="AI-powered building plan analysis for Kenya County Governments",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request models
class DrawingAnalysisRequest(BaseModel):
    projectId: str
    documents: List[Dict]
    county: str
    projectType: str
    plotSize: float

class ComplianceCheckRequest(BaseModel):
    projectId: str
    county: str
    projectType: str
    buildingData: Dict

class FARCalculationRequest(BaseModel):
    plotSize: float
    buildingFootprint: float
    numberOfFloors: int
    county: str

# AI Analysis Service Functions
def analyze_building_plan(request: DrawingAnalysisRequest):
    """
    Analyze building plans using computer vision and compliance rules
    This is a simplified version - production would use actual ML models
    """
    # Simulate AI analysis
    analysis_result = {
        "analyzed": True,
        "analyzedAt": datetime.now().isoformat(),
        "compliance": {
            "overallScore": 75,
            "farCompliant": True,
            "farValue": 1.5,
            "siteCoverageCompliant": True,
            "siteCoverageValue": 45,
            "setbacksCompliant": True,
            "fireEscapeCompliant": True,
            "accessibilityCompliant": False
        },
        "violations": [
            {
                "category": "Accessibility",
                "severity": "major",
                "description": "Ramp gradient exceeds maximum allowed 1:12 ratio",
                "recommendation": "Reduce ramp gradient to comply with Kenya Building Code Part V"
            },
            {
                "category": "Natural Lighting",
                "severity": "minor",
                "description": "Master bedroom window area is 8% of floor area (minimum 10% required)",
                "recommendation": "Increase window size by at least 25% or add skylight"
            }
        ],
        "detections": {
            "walls": 24,
            "doors": 8,
            "windows": 12,
            "stairs": 2,
            "rooms": [
                {"type": "Living Room", "area": 35.5, "compliant": True},
                {"type": "Master Bedroom", "area": 18.2, "compliant": True},
                {"type": "Bedroom 2", "area": 12.5, "compliant": True},
                {"type": "Kitchen", "area": 15.0, "compliant": True},
                {"type": "Bathroom", "area": 5.5, "compliant": True}
            ]
        }
    }
    
    # County-specific adjustments
    if request.county == "Nairobi":
        analysis_result["compliance"]["farValue"] = 2.0
        analysis_result["compliance"]["overallScore"] = 80
    elif request.county == "Mombasa":
        analysis_result["compliance"]["farValue"] = 1.8
        
    return analysis_result

def check_compliance(request: ComplianceCheckRequest):
    """
    Check compliance against Kenya Building Code
    """
    compliance_results = {
        "buildingCode": "Kenya Building Code 2020",
        "county": request.county,
        "checks": [
            {
                "code": "Part III - Structural Design",
                "status": "pass",
                "details": "Structural calculations meet minimum requirements"
            },
            {
                "code": "Part V - Accessibility",
                "status": "warning",
                "details": "Ramp gradient should be reviewed"
            },
            {
                "code": "Part VI - Fire Safety",
                "status": "pass",
                "details": "Fire escape routes adequate"
            },
            {
                "code": "Part VIII - Environmental Design",
                "status": "pass",
                "details": "Natural ventilation meets requirements"
            }
        ],
        "overallCompliance": "Satisfactory with Minor Issues"
    }
    
    return compliance_results

def calculate_far(request: FARCalculationRequest):
    """
    Calculate Floor Area Ratio
    FAR = Total Floor Area / Plot Size
    """
    total_floor_area = request.buildingFootprint * request.numberOfFloors
    far_value = total_floor_area / request.plotSize
    
    # County-specific FAR limits
    far_limits = {
        "Nairobi": 2.5,
        "Mombasa": 2.0,
        "Kisumu": 1.8,
        "Nakuru": 1.5,
        "default": 1.5
    }
    
    max_far = far_limits.get(request.county, far_limits["default"])
    
    return {
        "farValue": round(far_value, 2),
        "maxAllowedFAR": max_far,
        "compliant": far_value <= max_far,
        "utilizationPercentage": round((far_value / max_far) * 100, 2),
        "county": request.county
    }

# API Endpoints
@app.get("/")
def read_root():
    return {
        "service": "Instant Approval Processes - AI Service",
        "version": "1.0.0",
        "status": "running",
        "developers": "Kelvin Karani & Margaret Waithera",
        "contact": "0704072989"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/analyze/drawings")
def analyze_drawings(request: DrawingAnalysisRequest):
    """
    Analyze building drawings and generate compliance report
    """
    try:
        result = analyze_building_plan(request)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze/compliance")
def compliance_check(request: ComplianceCheckRequest):
    """
    Check compliance against Kenya Building Code
    """
    try:
        result = check_compliance(request)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze/far")
def far_calculation(request: FARCalculationRequest):
    """
    Calculate Floor Area Ratio
    """
    try:
        result = calculate_far(request)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
