from typing import Dict, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import Skill, StudentProfile, User
from app.services.ai.ai_service import generate_career_recommendations
from app.services.career_service import (
    CAREER_PATHS,
    CAREER_PATH_INDEX,
    calculate_career_match,
)

router = APIRouter()

_CAREER_META = {
    "full_stack_dev": {"icon": "🌐", "color": "#D99335"},
    "python_backend_dev": {"icon": "🐍", "color": "#269B72"},
    "ai_ml_engineer": {"icon": "🤖", "color": "#6366F1"},
    "data_scientist": {"icon": "📊", "color": "#EC4899"},
    "data_analyst": {"icon": "📈", "color": "#0EA5E9"},
    "cloud_engineer": {"icon": "☁️", "color": "#8B5CF6"},
    "cybersecurity_analyst": {"icon": "🔒", "color": "#EF4444"},
    "mobile_app_developer": {"icon": "📱", "color": "#14B8A6"},
}


def _normalize_difficulty(diff: str) -> str:
    d = (diff or "intermediate").lower()
    if "beginner" in d:
        return "beginner"
    if "hard" in d or "advanced" in d:
        return "advanced"
    return "intermediate"


def _format_career_card(career: Dict, user_skills: List[str], why_matches: str = "") -> Dict:
    cid = career["id"]
    match_pct = calculate_career_match(user_skills, cid) if user_skills else career.get("match_percentage", 55)
    meta = _CAREER_META.get(cid, {"icon": "💼", "color": "#D99335"})
    missing = [
        s for s in career.get("required_skills", [])
        if not any(s.lower() in u.lower() or u.lower() in s.lower() for u in user_skills)
    ]
    next_skill = missing[0] if missing else "Portfolio Projects"
    return {
        "id": cid,
        "title": career["title"],
        "description": career["description"],
        "match_percentage": max(25, match_pct),
        "required_skills": career.get("required_skills", []),
        "difficulty": _normalize_difficulty(career.get("difficulty", "intermediate")),
        "avg_salary_range": career.get("avg_salary_inr", "Competitive"),
        "job_growth": career.get("growth_outlook", "High"),
        "why_matches": why_matches or f"Aligns with your current skills and interest in {career.get('industry', 'Technology')}.",
        "next_action": f"Start learning {next_skill}",
        "icon": meta["icon"],
        "color": meta["color"],
    }


class CompareRequest(BaseModel):
    career_ids: List[str]


@router.get("")
@router.get("/")
def list_careers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    skills = [s.name for s in db.query(Skill).filter(Skill.user_id == current_user.id).all()]
    return [_format_career_card(c, skills) for c in CAREER_PATHS]


@router.get("/recommendations")
@router.post("/recommend")
def recommend_careers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    skill_names = [s.name for s in skills]

    profile_dict = {
        "education_level": profile.education_level if profile else "Undergraduate",
        "branch": profile.branch if profile else "Computer Science",
        "experience_level": profile.experience_level if profile else "fresher",
        "target_career": profile.target_career if profile else None,
        "skills": skill_names,
    }
    ai_recs = generate_career_recommendations(profile_dict)
    ai_by_id = {r.get("id"): r for r in ai_recs}

    cards = []
    for c in CAREER_PATHS:
        rec = ai_by_id.get(c["id"], {})
        why = rec.get("note") or (
            f"Strong foundation match ({len([s for s in c['required_skills'] if any(s.lower() in u.lower() for u in skill_names)])} "
            f"of {len(c['required_skills'])} core skills)."
        )
        cards.append(_format_career_card(c, skill_names, why))

    cards.sort(key=lambda x: x["match_percentage"], reverse=True)
    return cards


@router.get("/{career_id}/skills")
def get_career_skills(career_id: str):
    career = CAREER_PATH_INDEX.get(career_id)
    if not career:
        raise HTTPException(status_code=404, detail="Career path not found.")
    return career["required_skills"]


@router.post("/compare")
def compare_careers(
    body: CompareRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    skills = [s.name for s in db.query(Skill).filter(Skill.user_id == current_user.id).all()]
    results = []
    for cid in body.career_ids:
        career = CAREER_PATH_INDEX.get(cid)
        if career:
            results.append(_format_career_card(career, skills))
    return results
