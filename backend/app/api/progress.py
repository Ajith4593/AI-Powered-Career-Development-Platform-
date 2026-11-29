from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import LearningRoadmap, ProgressRecord, Skill, StudentProfile, User
from app.schemas.schemas import ProgressRecordCreate, ProgressResponse

router = APIRouter()


@router.get("/dashboard")
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .first()
    )
    records = (
        db.query(ProgressRecord)
        .filter(ProgressRecord.user_id == current_user.id)
        .order_by(ProgressRecord.date.desc())
        .limit(7)
        .all()
    )

    total_tasks = roadmap.total_tasks if roadmap else 0
    completed_tasks = roadmap.completed_tasks if roadmap else 0
    roadmap_completion = round((completed_tasks / total_tasks) * 100) if total_tasks > 0 else 0

    skills_mastered = sum(
        1 for s in skills if s.proficiency_level in ("intermediate", "advanced", "expert")
    )
    skills_remaining = max(0, 10 - skills_mastered)

    if records:
        weekly_activity = [
            {"day": r.date[-5:], "hours": r.study_hours, "tasks": r.tasks_completed}
            for r in reversed(records)
        ]
    else:
        weekly_activity = [
            {"day": "Mon", "hours": 0.0, "tasks": 0},
            {"day": "Tue", "hours": 0.0, "tasks": 0},
            {"day": "Wed", "hours": 0.0, "tasks": 0},
            {"day": "Thu", "hours": 0.0, "tasks": 0},
            {"day": "Fri", "hours": 0.0, "tasks": 0},
            {"day": "Sat", "hours": 0.0, "tasks": 0},
            {"day": "Sun", "hours": 0.0, "tasks": 0},
        ]

    upcoming_tasks = []
    if roadmap:
        for t in roadmap.tasks:
            if not t.is_completed:
                upcoming_tasks.append(
                    {
                        "id": t.id,
                        "title": t.title,
                        "skill_category": t.skill_category or "Core",
                        "priority": t.priority,
                        "week_number": t.week_number,
                    }
                )
            if len(upcoming_tasks) >= 5:
                break

    achievements = get_achievements(current_user=current_user, db=db)

    return {
        "career_readiness_score": profile.career_readiness_score if profile else 0,
        "profile_completion": profile.profile_completion if profile else 15,
        "learning_streak": profile.learning_streak if profile else 1,
        "skills_mastered": skills_mastered,
        "skills_remaining": skills_remaining,
        "roadmap_completion": roadmap_completion,
        "recommended_career": (profile.target_career if profile and profile.target_career else "Full Stack Developer"),
        "weekly_activity": weekly_activity,
        "recent_achievements": achievements,
        "upcoming_tasks": upcoming_tasks,
    }


@router.post("/record", response_model=ProgressResponse)
def log_progress(
    body: ProgressRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = ProgressRecord(
        user_id=current_user.id,
        date=body.date,
        tasks_completed=body.tasks_completed,
        study_hours=body.study_hours,
        skills_gained=body.skills_gained,
        notes=body.notes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/weekly")
@router.get("/weekly-activity")
def get_weekly_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    records = (
        db.query(ProgressRecord)
        .filter(ProgressRecord.user_id == current_user.id)
        .order_by(ProgressRecord.date.desc())
        .limit(7)
        .all()
    )
    if not records:
        return [
            {"day": d, "hours": 0.0, "tasks": 0}
            for d in ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        ]
    return [
        {"day": r.date[-5:], "hours": r.study_hours, "tasks": r.tasks_completed}
        for r in reversed(records)
    ]


@router.get("/achievements")
def get_achievements(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    roadmap = db.query(LearningRoadmap).filter(LearningRoadmap.user_id == current_user.id).first()

    earned = [
        {
            "title": "Welcome Aboard",
            "description": "Created your CareerCompass AI account",
            "earned_at": current_user.created_at.strftime("%Y-%m-%d"),
            "icon": "🧭",
        }
    ]
    if profile and profile.profile_completion >= 50:
        earned.append(
            {
                "title": "Profile Pioneer",
                "description": "Completed your student onboarding profile",
                "earned_at": profile.updated_at.strftime("%Y-%m-%d"),
                "icon": "🎯",
            }
        )
    if roadmap:
        earned.append(
            {
                "title": "Roadmap Starter",
                "description": "Generated your personalized learning roadmap",
                "earned_at": roadmap.created_at.strftime("%Y-%m-%d"),
                "icon": "🚀",
            }
        )
        if roadmap.completed_tasks >= 1:
            earned.append(
                {
                    "title": "First Step",
                    "description": "Completed your first roadmap task",
                    "earned_at": roadmap.updated_at.strftime("%Y-%m-%d"),
                    "icon": "📚",
                }
            )
    return earned
