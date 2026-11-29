from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import Skill, StudentProfile, User
from app.services.ai.ai_service import analyze_skill_gaps
from app.services.career_service import CAREER_PATHS, CAREER_PATH_INDEX, SKILL_CATEGORIES

router = APIRouter()


class SkillAssessmentItem(BaseModel):
    skill_id: int
    level: str


class SkillAssessRequest(BaseModel):
    assessments: List[SkillAssessmentItem]


def _resolve_career_id(target_career: Optional[str]) -> str:
    if not target_career:
        return "full_stack_dev"
    if target_career in CAREER_PATH_INDEX:
        return target_career
    tl = target_career.lower()
    for c in CAREER_PATHS:
        if c["title"].lower() == tl or tl in c["title"].lower():
            return c["id"]
    return "full_stack_dev"


@router.get("/gap")
@router.get("/gap-analysis")
def get_skill_gap(
    career_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()

    resolved_id = _resolve_career_id(career_id or (profile.target_career if profile else None))
    career = CAREER_PATH_INDEX.get(resolved_id, CAREER_PATHS[0])
    required_skills = career["required_skills"]

    user_skill_map: Dict[str, Skill] = {s.name.lower(): s for s in skills}

    existing_skills = []
    missing_skills = []
    improvement_skills = []

    level_rank = {"beginner": 1, "intermediate": 2, "advanced": 3, "expert": 4}

    for idx, req in enumerate(required_skills):
        matched: Optional[Skill] = None
        for uname, uobj in user_skill_map.items():
            if req.lower() in uname or uname in req.lower():
                matched = uobj
                break

        if matched:
            cur_rank = level_rank.get(matched.proficiency_level, 1)
            target_level = "intermediate" if idx >= 5 else "advanced"
            target_rank = level_rank[target_level]
            gap = max(0, target_rank - cur_rank)
            existing_skills.append(
                {
                    "name": req,
                    "level": matched.proficiency_level,
                    "target_level": target_level,
                    "gap": gap,
                }
            )
            if gap > 0:
                improvement_skills.append(
                    {
                        "name": req,
                        "current_level": matched.proficiency_level,
                        "target_level": target_level,
                        "priority": "high" if idx < 3 else "medium",
                    }
                )
        else:
            priority = "high" if idx < 4 else ("medium" if idx < 7 else "low")
            missing_skills.append(
                {
                    "name": req,
                    "priority": priority,
                    "estimated_weeks": 3 if priority == "high" else (2 if priority == "medium" else 1),
                }
            )

    total_req = max(len(required_skills), 1)
    readiness = int((len(existing_skills) / total_req) * 100)

    # Enrich with AI summary
    ai_gap = analyze_skill_gaps(
        [{"name": s.name, "proficiency_level": s.proficiency_level} for s in skills],
        career["title"],
    )
    summary = ai_gap.get("summary") or (
        f"For {career['title']}, you already have {len(existing_skills)} of {len(required_skills)} core skills. "
        f"Focus on high-priority gaps first: {', '.join(m['name'] for m in missing_skills[:3]) or 'advanced projects'}."
    )

    return {
        "existing_skills": existing_skills,
        "missing_skills": missing_skills,
        "improvement_skills": improvement_skills,
        "overall_readiness": readiness,
        "summary": summary,
    }


@router.get("/categories")
def get_categories():
    return SKILL_CATEGORIES


@router.post("/assess")
def assess_skills(
    payload: SkillAssessRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for item in payload.assessments:
        skill = (
            db.query(Skill)
            .filter(Skill.id == item.skill_id, Skill.user_id == current_user.id)
            .first()
        )
        if skill:
            skill.proficiency_level = item.level
    db.commit()
    return {"message": "Skill assessment updated", "success": True}
