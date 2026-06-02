"""
MindCare AI - FastAPI Backend Application
Main server with all API endpoints for mental health screening.
"""

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session as DBSession
import json
import uuid
from datetime import datetime

from database import init_db, get_db, Session as SessionModel, Assessment
from questions import QUESTIONS, ANSWER_OPTIONS, INTRO_MESSAGES, EMERGENCY_MESSAGES, RISK_LABELS
from scoring import calculate_scores, check_crisis_text
from services.gemini import generate_ai_summary
from services.location import geocode_location, find_nearby_professionals

# Initialize FastAPI app
app = FastAPI(
    title="MindCare AI API",
    description="Mental Health Screening & Psychiatrist Recommendation System",
    version="1.0.0",
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────
# Pydantic Models (Request / Response)
# ──────────────────────────────────────

class SessionCreate(BaseModel):
    language: str = "en"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None


class AssessmentSubmit(BaseModel):
    session_id: str
    answers: dict  # {"Q1": 2, "Q2": 1, ...}
    language: str = "en"


class LocationSearch(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None
    radius_km: float = 10.0


class CrisisCheck(BaseModel):
    text: str
    language: str = "en"


# ──────────────────────────────────────
# Startup Event
# ──────────────────────────────────────

@app.on_event("startup")
async def startup():
    """Initialize the database on application startup."""
    init_db()


# ──────────────────────────────────────
# API Routes
# ──────────────────────────────────────

@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "ok",
        "app": "MindCare AI",
        "version": "1.0.0",
        "message": "Mental Health Screening & Psychiatrist Recommendation System",
    }


@app.post("/api/session")
async def create_session(data: SessionCreate, db: DBSession = Depends(get_db)):
    """Create a new screening session."""
    session_id = str(uuid.uuid4())

    new_session = SessionModel(
        id=session_id,
        language=data.language,
        latitude=data.latitude,
        longitude=data.longitude,
        location_name=data.location_name,
    )

    db.add(new_session)
    db.commit()

    return {
        "session_id": session_id,
        "language": data.language,
        "intro": INTRO_MESSAGES.get(data.language, INTRO_MESSAGES["en"]),
        "created_at": datetime.utcnow().isoformat(),
    }


@app.get("/api/questions/{lang}")
async def get_questions(lang: str = "en"):
    """Get all screening questions in the specified language."""
    if lang not in ("en", "ta"):
        lang = "en"

    questions = []
    for q in QUESTIONS:
        questions.append({
            "id": q["id"],
            "category": q["category"],
            "text": q.get(lang, q["en"]),
        })

    return {
        "language": lang,
        "questions": questions,
        "options": ANSWER_OPTIONS.get(lang, ANSWER_OPTIONS["en"]),
        "total": len(questions),
    }


@app.post("/api/assess")
async def submit_assessment(data: AssessmentSubmit, db: DBSession = Depends(get_db)):
    """
    Submit screening answers, calculate scores, generate AI summary.
    This is the core assessment endpoint.
    """
    # Validate session exists
    session = db.query(SessionModel).filter(SessionModel.id == data.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Calculate risk scores
    scores = calculate_scores(data.answers)

    # Generate AI summary
    ai_summary = await generate_ai_summary(scores, data.answers, data.language)

    # Get risk labels for the response
    risk_key = scores["overall_risk"].lower()
    risk_info = RISK_LABELS.get(data.language, RISK_LABELS["en"]).get(risk_key, {})

    # Save assessment to database
    assessment = Assessment(
        session_id=data.session_id,
        answers=json.dumps(data.answers),
        depression_score=scores["depression_score"],
        anxiety_score=scores["anxiety_score"],
        depression_risk=scores["depression_risk"],
        anxiety_risk=scores["anxiety_risk"],
        overall_risk=scores["overall_risk"],
        ai_summary=ai_summary,
        emergency_triggered=scores["emergency_triggered"],
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    response = {
        "assessment_id": assessment.id,
        "session_id": data.session_id,
        "scores": {
            "depression_score": scores["depression_score"],
            "depression_max": 15,
            "depression_risk": scores["depression_risk"],
            "anxiety_score": scores["anxiety_score"],
            "anxiety_max": 15,
            "anxiety_risk": scores["anxiety_risk"],
            "overall_risk": scores["overall_risk"],
        },
        "risk_info": risk_info,
        "ai_summary": ai_summary,
        "emergency_triggered": scores["emergency_triggered"],
        "created_at": assessment.created_at.isoformat() if assessment.created_at else datetime.utcnow().isoformat(),
    }

    # Add emergency info if triggered
    if scores["emergency_triggered"]:
        response["emergency"] = EMERGENCY_MESSAGES.get(
            data.language, EMERGENCY_MESSAGES["en"]
        )

    return response


@app.get("/api/history/{session_id}")
async def get_session_history(session_id: str, db: DBSession = Depends(get_db)):
    """Get assessment history for a specific session."""
    assessments = (
        db.query(Assessment)
        .filter(Assessment.session_id == session_id)
        .order_by(Assessment.created_at.desc())
        .all()
    )

    return {
        "session_id": session_id,
        "assessments": [
            {
                "id": a.id,
                "depression_score": a.depression_score,
                "anxiety_score": a.anxiety_score,
                "depression_risk": a.depression_risk,
                "anxiety_risk": a.anxiety_risk,
                "overall_risk": a.overall_risk,
                "ai_summary": a.ai_summary,
                "emergency_triggered": a.emergency_triggered,
                "answers": json.loads(a.answers) if a.answers else {},
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in assessments
        ],
        "total": len(assessments),
    }


@app.get("/api/history")
async def get_all_history(db: DBSession = Depends(get_db)):
    """Get all assessment history for the dashboard."""
    assessments = (
        db.query(Assessment)
        .order_by(Assessment.created_at.desc())
        .limit(50)
        .all()
    )

    return {
        "assessments": [
            {
                "id": a.id,
                "session_id": a.session_id,
                "depression_score": a.depression_score,
                "anxiety_score": a.anxiety_score,
                "depression_risk": a.depression_risk,
                "anxiety_risk": a.anxiety_risk,
                "overall_risk": a.overall_risk,
                "ai_summary": a.ai_summary,
                "emergency_triggered": a.emergency_triggered,
                "answers": json.loads(a.answers) if a.answers else {},
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in assessments
        ],
        "total": len(assessments),
    }


@app.post("/api/nearby")
async def find_nearby(data: LocationSearch):
    """Find nearby psychiatrists and mental health professionals."""
    lat = data.latitude
    lon = data.longitude

    # If coordinates not provided, try geocoding the location name
    if (not lat or not lon) and data.location_name:
        geo_result = await geocode_location(data.location_name)
        if geo_result:
            lat = geo_result["lat"]
            lon = geo_result["lon"]
        else:
            raise HTTPException(
                status_code=404,
                detail="Could not find the specified location. Please try a different location name.",
            )

    if not lat or not lon:
        raise HTTPException(
            status_code=400,
            detail="Please provide coordinates or a location name.",
        )

    professionals = await find_nearby_professionals(lat, lon, data.radius_km)

    return {
        "location": {
            "latitude": lat,
            "longitude": lon,
            "name": data.location_name or "Your Location",
        },
        "radius_km": data.radius_km,
        "professionals": professionals,
        "total": len(professionals),
    }


@app.post("/api/crisis-check")
async def crisis_check(data: CrisisCheck):
    """Check free-text input for crisis/self-harm indicators."""
    is_crisis = check_crisis_text(data.text)

    response = {"is_crisis": is_crisis}

    if is_crisis:
        response["emergency"] = EMERGENCY_MESSAGES.get(
            data.language, EMERGENCY_MESSAGES["en"]
        )

    return response


# ──────────────────────────────────────
# Run with: uvicorn main:app --reload
# ──────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
