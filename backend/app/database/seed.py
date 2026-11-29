"""
Database seed helper – populates SQLite with realistic student accounts and data
on first startup if they do not already exist.
"""
from __future__ import annotations

import json
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.models import (
    ChatConversation,
    ChatMessage,
    LearningRoadmap,
    ProgressRecord,
    RoadmapTask,
    Skill,
    StudentProfile,
    User,
)
from app.services.career_service import (
    compute_career_readiness_score,
    compute_profile_completion,
)


def seed_initial_users(db: Session) -> None:
    """Create initial demo student accounts with full profiles, skills, roadmaps, and progress."""
    if db.query(User).filter(User.email == "aarav@careercompass.ai").first():
        return

    # ------------------------------------------------------------------
    # Student 1: Aarav Sharma (Full Stack Developer)
    # ------------------------------------------------------------------
    aarav = User(
        email="aarav@careercompass.ai",
        hashed_password=get_password_hash("Student@123"),
        full_name="Aarav Sharma",
        is_active=True,
    )
    db.add(aarav)
    db.commit()
    db.refresh(aarav)

    aarav_skills_data = [
        ("HTML", "tools", "intermediate", 1.5),
        ("CSS", "tools", "intermediate", 1.5),
        ("JavaScript", "programming", "intermediate", 1.0),
        ("Python", "programming", "intermediate", 1.5),
        ("Git", "tools", "beginner", 0.5),
        ("SQL", "databases", "beginner", 0.5),
    ]
    aarav_skills = []
    for name, cat, lvl, yrs in aarav_skills_data:
        sk = Skill(
            user_id=aarav.id,
            name=name,
            category=cat,
            proficiency_level=lvl,
            years_experience=yrs,
        )
        db.add(sk)
        aarav_skills.append(sk)
    db.commit()

    aarav_profile = StudentProfile(
        user_id=aarav.id,
        education_level="Undergraduate",
        degree="B.Tech",
        branch="Computer Science",
        academic_year="3rd Year",
        experience_level="fresher",
        target_career="Full Stack Developer",
        target_industry="Technology",
        learning_streak=5,
    )
    aarav_profile.profile_completion = compute_profile_completion(aarav_profile, len(aarav_skills))
    aarav_profile.career_readiness_score = compute_career_readiness_score(aarav_profile, aarav_skills)
    aarav_profile.skills_mastered = sum(
        1 for s in aarav_skills if s.proficiency_level in ("intermediate", "advanced", "expert")
    )
    db.add(aarav_profile)
    db.commit()

    # Aarav Roadmap
    aarav_tasks_spec = [
        ("Master Semantic HTML5 & Responsive CSS Grid", "Build a responsive portfolio layout.", "Frontend", "high", 1, True),
        ("Modern JavaScript ES6+ & Async/Await", "Practice promises, fetch API, and array methods.", "Programming", "high", 2, True),
        ("React Components, Props & Hooks", "Build an interactive task tracker with React.", "Frameworks", "high", 3, True),
        ("React Router & State Management", "Connect multi-page views and shared state.", "Frameworks", "high", 4, False),
        ("Node.js & Express REST APIs", "Create CRUD endpoints with validation.", "Backend", "high", 5, False),
        ("SQL & PostgreSQL Schema Design", "Design normalized tables and joins.", "Databases", "medium", 6, False),
        ("Authentication with JWT & bcrypt", "Secure API endpoints with tokens.", "Backend", "medium", 7, False),
        ("Full Stack Capstone & Cloud Deploy", "Deploy frontend and API to production.", "DevOps", "medium", 8, False),
    ]
    rm1 = LearningRoadmap(
        user_id=aarav.id,
        career_path="Full Stack Developer",
        title="Full Stack Developer – 90-Day Roadmap",
        description="Personalized roadmap built from Aarav's existing web skills.",
        total_tasks=len(aarav_tasks_spec),
        completed_tasks=3,
        estimated_weeks=8,
    )
    db.add(rm1)
    db.commit()
    db.refresh(rm1)

    for title, desc, cat, prio, wk, done in aarav_tasks_spec:
        db.add(
            RoadmapTask(
                roadmap_id=rm1.id,
                title=title,
                description=desc,
                skill_category=cat,
                priority=prio,
                week_number=wk,
                is_completed=done,
                resources=json.dumps([{"title": f"{cat} Official Guide", "url": "https://developer.mozilla.org"}]),
                completed_at=datetime.utcnow() if done else None,
            )
        )
    db.commit()

    # Aarav 7-day Progress Records
    today = datetime.utcnow().date()
    for offset, hrs, tasks in [(6, 1.5, 1), (5, 2.0, 1), (4, 1.0, 0), (3, 2.5, 1), (2, 1.5, 1), (1, 2.0, 1), (0, 1.5, 1)]:
        d = (today - timedelta(days=offset)).strftime("%Y-%m-%d")
        db.add(
            ProgressRecord(
                user_id=aarav.id,
                date=d,
                study_hours=hrs,
                tasks_completed=tasks,
                skills_gained=1 if offset in (5, 2) else 0,
                notes="Consistent daily practice",
            )
        )
    db.commit()

    # Aarav Starter Chat
    convo = ChatConversation(user_id=aarav.id, title="Full Stack Career Plan")
    db.add(convo)
    db.commit()
    db.refresh(convo)
    db.add(
        ChatMessage(
            conversation_id=convo.id,
            role="user",
            content="What should I focus on next for Full Stack Development?",
        )
    )
    db.add(
        ChatMessage(
            conversation_id=convo.id,
            role="assistant",
            content=(
                "Hi Aarav! Since you already have **HTML, CSS, JavaScript, and Python** at an intermediate level, "
                "your highest-impact next step is **React Router & State Management** followed by **Node.js/Express REST APIs**.\n\n"
                "- Complete Week 4 in your roadmap\n- Build a small full-stack CRUD app connecting React to an API"
            ),
        )
    )
    db.commit()

    # ------------------------------------------------------------------
    # Student 2: Priya Nair (AI / ML Engineer)
    # ------------------------------------------------------------------
    priya = User(
        email="priya@careercompass.ai",
        hashed_password=get_password_hash("Student@123"),
        full_name="Priya Nair",
        is_active=True,
    )
    db.add(priya)
    db.commit()
    db.refresh(priya)

    priya_skills_data = [
        ("Python", "programming", "advanced", 2.0),
        ("NumPy", "frameworks", "intermediate", 1.0),
        ("Pandas", "frameworks", "intermediate", 1.0),
        ("SQL", "databases", "intermediate", 1.0),
        ("scikit-learn", "frameworks", "beginner", 0.5),
    ]
    priya_skills = []
    for name, cat, lvl, yrs in priya_skills_data:
        sk = Skill(
            user_id=priya.id,
            name=name,
            category=cat,
            proficiency_level=lvl,
            years_experience=yrs,
        )
        db.add(sk)
        priya_skills.append(sk)
    db.commit()

    priya_profile = StudentProfile(
        user_id=priya.id,
        education_level="Undergraduate",
        degree="B.Tech",
        branch="Artificial Intelligence & Data Science",
        academic_year="4th Year",
        experience_level="1-2years",
        target_career="AI / ML Engineer",
        target_industry="Technology",
        learning_streak=7,
    )
    priya_profile.profile_completion = compute_profile_completion(priya_profile, len(priya_skills))
    priya_profile.career_readiness_score = compute_career_readiness_score(priya_profile, priya_skills)
    priya_profile.skills_mastered = sum(
        1 for s in priya_skills if s.proficiency_level in ("intermediate", "advanced", "expert")
    )
    db.add(priya_profile)
    db.commit()
