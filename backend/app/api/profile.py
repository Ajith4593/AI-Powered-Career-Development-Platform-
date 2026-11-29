from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import Skill, StudentProfile, User
from app.schemas.schemas import (
    MessageResponse,
    OnboardingData,
    SkillCreate,
    SkillResponse,
    StudentProfileResponse,
    StudentProfileUpdate,
)
from app.services.career_service import (
    compute_career_readiness_score,
    compute_profile_completion,
)

router = APIRouter()


def _recalculate_scores(db: Session, profile: StudentProfile, user_id: int) -> None:
    skills = db.query(Skill).filter(Skill.user_id == user_id).all()
    profile.profile_completion = compute_profile_completion(profile, len(skills))
    profile.career_readiness_score = compute_career_readiness_score(profile, skills)
    profile.skills_mastered = sum(
        1 for s in skills if s.proficiency_level in ("intermediate", "advanced", "expert")
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)


@router.get("/me", response_model=StudentProfileResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id, learning_streak=1)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.put("/me", response_model=StudentProfileResponse)
def update_my_profile(
    updates: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in updates.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    _recalculate_scores(db, profile, current_user.id)
    return profile


@router.post("/onboarding", response_model=StudentProfileResponse)
def submit_onboarding(
    data: OnboardingData,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id, learning_streak=1)
        db.add(profile)

    profile.education_level = data.education_level
    profile.degree = data.degree
    profile.branch = data.branch
    profile.academic_year = data.academic_year
    profile.experience_level = data.experience_level
    profile.target_career = data.target_career
    profile.target_industry = data.target_industry
    db.commit()
    db.refresh(profile)

    # Save skills
    if data.skills:
        existing_names = {
            s.name.lower()
            for s in db.query(Skill).filter(Skill.user_id == current_user.id).all()
        }
        for sk in data.skills:
            if sk.name.lower() not in existing_names:
                db.add(
                    Skill(
                        user_id=current_user.id,
                        name=sk.name,
                        category=sk.category,
                        proficiency_level=sk.proficiency_level,
                        years_experience=sk.years_experience,
                        is_target_skill=sk.is_target_skill,
                        target_proficiency=sk.target_proficiency,
                    )
                )
        db.commit()

    # Save interests as skills with category 'interests' if not present
    if data.interests:
        existing_names = {
            s.name.lower()
            for s in db.query(Skill).filter(Skill.user_id == current_user.id).all()
        }
        for interest in data.interests:
            if interest.lower() not in existing_names:
                db.add(
                    Skill(
                        user_id=current_user.id,
                        name=interest,
                        category="interests",
                        proficiency_level="beginner",
                    )
                )
        db.commit()

    _recalculate_scores(db, profile, current_user.id)
    return profile


@router.get("/skills", response_model=List[SkillResponse])
def get_skills(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(Skill).filter(Skill.user_id == current_user.id).all()


@router.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
def add_skill(
    skill_in: SkillCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(Skill)
        .filter(Skill.user_id == current_user.id, Skill.name.ilike(skill_in.name))
        .first()
    )
    if existing:
        existing.proficiency_level = skill_in.proficiency_level
        existing.category = skill_in.category
        existing.years_experience = skill_in.years_experience
        db.commit()
        db.refresh(existing)
        skill = existing
    else:
        skill = Skill(
            user_id=current_user.id,
            name=skill_in.name,
            category=skill_in.category,
            proficiency_level=skill_in.proficiency_level,
            years_experience=skill_in.years_experience,
            is_target_skill=skill_in.is_target_skill,
            target_proficiency=skill_in.target_proficiency,
        )
        db.add(skill)
        db.commit()
        db.refresh(skill)

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if profile:
        _recalculate_scores(db, profile, current_user.id)

    return skill


@router.delete("/skills/{skill_id}", response_model=MessageResponse)
def delete_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    skill = (
        db.query(Skill)
        .filter(Skill.id == skill_id, Skill.user_id == current_user.id)
        .first()
    )
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found.")

    db.delete(skill)
    db.commit()

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if profile:
        _recalculate_scores(db, profile, current_user.id)

    return MessageResponse(message="Skill removed successfully", success=True)
