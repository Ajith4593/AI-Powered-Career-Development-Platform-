import json
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import LearningRoadmap, ProgressRecord, RoadmapTask, Skill, StudentProfile, User
from app.services.ai.ai_service import analyze_skill_gaps, generate_roadmap

router = APIRouter()


class GenerateRoadmapRequest(BaseModel):
    career_path: Optional[str] = None


class TaskPatchRequest(BaseModel):
    is_completed: bool


def _serialize_roadmap(roadmap: LearningRoadmap) -> dict:
    tasks_out = []
    for t in roadmap.tasks:
        raw_res = t.resources_list
        # Normalize resources to list of strings for frontend RoadmapTask
        res_strings = []
        for r in raw_res:
            if isinstance(r, dict):
                title = r.get("title", "Resource")
                url = r.get("url", "")
                res_strings.append(f"{title} ({url})" if url else title)
            elif isinstance(r, str):
                res_strings.append(r)

        tasks_out.append(
            {
                "id": t.id,
                "roadmap_id": t.roadmap_id,
                "title": t.title,
                "description": t.description or "",
                "skill_category": t.skill_category or "General",
                "priority": t.priority if t.priority in ("high", "medium", "low") else "medium",
                "week_number": t.week_number,
                "is_completed": t.is_completed,
                "resources": res_strings,
                "completed_at": t.completed_at.isoformat() if t.completed_at else None,
            }
        )

    return {
        "id": roadmap.id,
        "career_path": roadmap.career_path,
        "title": roadmap.title,
        "description": roadmap.description or "",
        "total_tasks": roadmap.total_tasks,
        "completed_tasks": roadmap.completed_tasks,
        "estimated_weeks": roadmap.estimated_weeks,
        "tasks": tasks_out,
        "created_at": roadmap.created_at.isoformat(),
    }


@router.post("/generate")
def create_roadmap(
    body: GenerateRoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    target_career = body.career_path or (profile.target_career if profile and profile.target_career else "Full Stack Developer")

    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    skill_list = [{"name": s.name, "proficiency_level": s.proficiency_level} for s in skills]
    gaps = analyze_skill_gaps(skill_list, target_career)

    profile_dict = {
        "education_level": profile.education_level if profile else "Undergraduate",
        "experience_level": profile.experience_level if profile else "fresher",
        "skills": [s.name for s in skills],
    }
    generated = generate_roadmap(profile_dict, target_career, gaps)

    # Remove previous roadmaps for clean active roadmap experience
    db.query(LearningRoadmap).filter(LearningRoadmap.user_id == current_user.id).delete()
    db.commit()

    tasks_data = generated.get("tasks", [])
    roadmap = LearningRoadmap(
        user_id=current_user.id,
        career_path=target_career,
        title=generated.get("title", f"{target_career} Learning Roadmap"),
        description=generated.get("description", f"Personalized roadmap to become job-ready as a {target_career}."),
        total_tasks=len(tasks_data),
        completed_tasks=0,
        estimated_weeks=generated.get("estimated_weeks", 12),
    )
    db.add(roadmap)
    db.commit()
    db.refresh(roadmap)

    for t in tasks_data:
        task = RoadmapTask(
            roadmap_id=roadmap.id,
            title=t.get("title", "Learning Task"),
            description=t.get("description", ""),
            skill_category=t.get("skill_category", "Core"),
            priority=t.get("priority", "medium"),
            week_number=int(t.get("week_number", 1)),
            is_completed=False,
            resources=json.dumps(t.get("resources", [])),
        )
        db.add(task)

    db.commit()
    db.refresh(roadmap)
    return _serialize_roadmap(roadmap)


@router.get("")
@router.get("/me")
def get_my_roadmap(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .first()
    )
    if not roadmap:
        return None
    return _serialize_roadmap(roadmap)


@router.patch("/tasks/{task_id}")
@router.put("/tasks/{task_id}")
def update_task(
    task_id: int,
    body: TaskPatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = (
        db.query(RoadmapTask)
        .join(LearningRoadmap)
        .filter(RoadmapTask.id == task_id, LearningRoadmap.user_id == current_user.id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=404, detail="Roadmap task not found.")

    task.is_completed = body.is_completed
    task.completed_at = datetime.now(timezone.utc) if body.is_completed else None
    db.commit()

    roadmap = task.roadmap
    roadmap.completed_tasks = sum(1 for t in roadmap.tasks if t.is_completed)

    # Real-time sync with today's ProgressRecord
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_rec = (
        db.query(ProgressRecord)
        .filter(ProgressRecord.user_id == current_user.id, ProgressRecord.date == today_str)
        .first()
    )
    if not today_rec:
        today_rec = ProgressRecord(
            user_id=current_user.id,
            date=today_str,
            tasks_completed=1 if body.is_completed else 0,
            study_hours=0.5 if body.is_completed else 0.0,
            skills_gained=0,
        )
        db.add(today_rec)
    else:
        delta = 1 if body.is_completed else -1
        today_rec.tasks_completed = max(0, (today_rec.tasks_completed or 0) + delta)

    db.commit()
    db.refresh(task)

    raw_res = task.resources_list
    res_strings = [
        f"{r.get('title', 'Resource')} ({r.get('url', '')})" if isinstance(r, dict) else str(r)
        for r in raw_res
    ]
    return {
        "id": task.id,
        "roadmap_id": task.roadmap_id,
        "title": task.title,
        "description": task.description or "",
        "skill_category": task.skill_category or "General",
        "priority": task.priority,
        "week_number": task.week_number,
        "is_completed": task.is_completed,
        "resources": res_strings,
        "completed_at": task.completed_at.isoformat() if task.completed_at else None,
    }


@router.get("/progress")
def get_roadmap_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .first()
    )
    if not roadmap or roadmap.total_tasks == 0:
        return {"completed": 0, "total": 0, "percentage": 0}
    pct = round((roadmap.completed_tasks / roadmap.total_tasks) * 100, 1)
    return {
        "completed": roadmap.completed_tasks,
        "total": roadmap.total_tasks,
        "percentage": pct,
    }
