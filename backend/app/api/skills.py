import io
import zipfile
import xml.etree.ElementTree as ET
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import Skill, StudentProfile, User
from app.services.ai.ai_service import analyze_resume_document, analyze_skill_gaps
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
    tl = target_career.lower().replace(" / ", "/")
    for c in CAREER_PATHS:
        ct = c["title"].lower().replace(" / ", "/")
        if ct == tl or tl in ct or ct in tl:
            return c["id"]
    return "full_stack_dev"


def _build_gap_payload(
    required_skills: List[str],
    skill_entries: List[Dict[str, str]],
    career_title: str,
    summary_override: Optional[str] = None,
) -> Dict:
    user_skill_map: Dict[str, str] = {
        s["name"].lower(): s.get("level", "intermediate")
        for s in skill_entries
        if s.get("name")
    }

    existing_skills = []
    missing_skills = []
    improvement_skills = []
    level_rank = {"beginner": 1, "intermediate": 2, "advanced": 3, "expert": 4}

    for idx, req in enumerate(required_skills):
        matched_level: Optional[str] = None
        for uname, ulevel in user_skill_map.items():
            if req.lower() in uname or uname in req.lower():
                matched_level = ulevel
                break

        if matched_level:
            cur_rank = level_rank.get(matched_level, 1)
            target_level = "intermediate" if idx >= 5 else "advanced"
            target_rank = level_rank[target_level]
            gap = max(0, target_rank - cur_rank)
            existing_skills.append(
                {
                    "name": req,
                    "level": matched_level,
                    "target_level": target_level,
                    "gap": gap,
                }
            )
            if gap > 0:
                improvement_skills.append(
                    {
                        "name": req,
                        "current_level": matched_level,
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
    summary = summary_override or (
        f"For {career_title}, you already have {len(existing_skills)} of {len(required_skills)} core skills. "
        f"Focus on high-priority gaps first: {', '.join(m['name'] for m in missing_skills[:3]) or 'advanced projects'}."
    )

    return {
        "existing_skills": existing_skills,
        "missing_skills": missing_skills,
        "improvement_skills": improvement_skills,
        "overall_readiness": readiness,
        "summary": summary,
    }


def _extract_document_text(filename: str, content: bytes) -> str:
    lower = (filename or "").lower()
    if lower.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages).strip()

    if lower.endswith(".docx"):
        with zipfile.ZipFile(io.BytesIO(content)) as zf:
            xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        texts = [elem.text for elem in root.iter() if elem.text]
        return " ".join(texts).strip()

    if lower.endswith(".txt") or lower.endswith(".md"):
        return content.decode("utf-8", errors="ignore").strip()

    raise HTTPException(
        status_code=400,
        detail="Unsupported file type. Please upload a PDF, DOCX, TXT, or MD document.",
    )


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

    skill_entries = [{"name": s.name, "level": s.proficiency_level} for s in skills if s.category != "interests"]
    ai_gap = analyze_skill_gaps(
        [{"name": s.name, "proficiency_level": s.proficiency_level} for s in skills],
        career["title"],
    )
    return _build_gap_payload(required_skills, skill_entries, career["title"], ai_gap.get("summary"))


@router.post("/analyze-document")
async def analyze_uploaded_document(
    file: UploadFile = File(...),
    career_id: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 5 MB.")

    try:
        text = _extract_document_text(file.filename or "document.txt", raw_bytes)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Could not parse the uploaded document.")

    if len(text) < 20:
        raise HTTPException(
            status_code=400,
            detail="Could not extract enough readable text from the document. Try a text-based PDF, DOCX, or TXT file.",
        )

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    resolved_id = _resolve_career_id(career_id or (profile.target_career if profile else None))
    career = CAREER_PATH_INDEX.get(resolved_id, CAREER_PATHS[0])

    analysis = analyze_resume_document(text, career["title"], career["required_skills"])
    gap_payload = _build_gap_payload(
        career["required_skills"],
        analysis["detected_skills"],
        career["title"],
        analysis["report_summary"],
    )

    return {
        "filename": file.filename or "document",
        "target_career": career["title"],
        "detected_skills": analysis["detected_skills"],
        "report_summary": analysis["report_summary"],
        "strengths": analysis["strengths"],
        "weaknesses": analysis["weaknesses"],
        "recommendations": analysis["recommendations"],
        "ai_powered": analysis["ai_powered"],
        "skill_gap": gap_payload,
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
