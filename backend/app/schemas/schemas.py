from __future__ import annotations

from datetime import datetime
from typing import List, Optional, Any, Dict

from pydantic import BaseModel, EmailStr, Field, field_validator


# ---------------------------------------------------------------------------
# Auth / User schemas
# ---------------------------------------------------------------------------

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=1)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    email: str
    full_name: str
    is_active: bool
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ---------------------------------------------------------------------------
# Student Profile schemas
# ---------------------------------------------------------------------------

class StudentProfileCreate(BaseModel):
    education_level: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    academic_year: Optional[str] = None
    experience_level: Optional[str] = None
    target_career: Optional[str] = None
    target_industry: Optional[str] = None


class StudentProfileUpdate(BaseModel):
    education_level: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    academic_year: Optional[str] = None
    experience_level: Optional[str] = None
    target_career: Optional[str] = None
    target_industry: Optional[str] = None


class StudentProfileResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    user_id: int
    education_level: Optional[str]
    degree: Optional[str]
    branch: Optional[str]
    academic_year: Optional[str]
    experience_level: Optional[str]
    target_career: Optional[str]
    target_industry: Optional[str]
    profile_completion: int
    career_readiness_score: int
    learning_streak: int
    skills_mastered: int
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Skill schemas
# ---------------------------------------------------------------------------

PROFICIENCY_LEVELS = ["beginner", "intermediate", "advanced", "expert"]
SKILL_CATEGORIES = ["programming", "frameworks", "databases", "tools", "cloud", "soft_skills", "other"]


class SkillCreate(BaseModel):
    name: str = Field(..., min_length=1)
    category: str
    proficiency_level: str = "beginner"
    years_experience: float = 0.0
    is_target_skill: bool = False
    target_proficiency: Optional[str] = None

    @field_validator("proficiency_level", "target_proficiency", mode="before")
    @classmethod
    def validate_proficiency(cls, v):
        if v is not None and v not in PROFICIENCY_LEVELS:
            raise ValueError(f"proficiency_level must be one of {PROFICIENCY_LEVELS}")
        return v


class SkillUpdate(BaseModel):
    proficiency_level: Optional[str] = None
    years_experience: Optional[float] = None
    is_target_skill: Optional[bool] = None
    target_proficiency: Optional[str] = None


class SkillResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    user_id: int
    name: str
    category: str
    proficiency_level: str
    years_experience: float
    is_target_skill: bool
    target_proficiency: Optional[str]
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Roadmap schemas
# ---------------------------------------------------------------------------

class ResourceItem(BaseModel):
    title: str
    url: str
    type: str = "article"  # article, video, course, book, documentation
    is_free: bool = True


class RoadmapTaskResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    roadmap_id: int
    title: str
    description: Optional[str]
    skill_category: Optional[str]
    priority: str
    week_number: int
    is_completed: bool
    resources: Optional[str]  # raw JSON string
    completed_at: Optional[datetime]

    @property
    def resources_parsed(self) -> List[Dict]:
        import json
        if self.resources:
            try:
                return json.loads(self.resources)
            except Exception:
                return []
        return []


class RoadmapTaskUpdate(BaseModel):
    is_completed: bool


class RoadmapResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    user_id: int
    career_path: str
    title: str
    description: Optional[str]
    total_tasks: int
    completed_tasks: int
    estimated_weeks: int
    created_at: datetime
    updated_at: datetime
    tasks: List[RoadmapTaskResponse] = []

    @property
    def completion_percentage(self) -> float:
        if self.total_tasks == 0:
            return 0.0
        return round((self.completed_tasks / self.total_tasks) * 100, 1)


# ---------------------------------------------------------------------------
# Chat schemas
# ---------------------------------------------------------------------------

class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1)
    conversation_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    conversation_id: int
    role: str
    content: str
    created_at: datetime


class ConversationCreate(BaseModel):
    title: str = "New Conversation"


class ConversationResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    user_id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageResponse] = []


class ChatResponse(BaseModel):
    message: ChatMessageResponse
    conversation_id: int


# ---------------------------------------------------------------------------
# Progress schemas
# ---------------------------------------------------------------------------

class ProgressRecordCreate(BaseModel):
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    tasks_completed: int = Field(0, ge=0)
    study_hours: float = Field(0.0, ge=0.0)
    skills_gained: int = Field(0, ge=0)
    notes: Optional[str] = None


class ProgressResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    user_id: int
    date: str
    tasks_completed: int
    study_hours: float
    skills_gained: int
    notes: Optional[str]
    created_at: datetime


# ---------------------------------------------------------------------------
# Onboarding combined payload
# ---------------------------------------------------------------------------

class OnboardingData(BaseModel):
    # Profile fields
    education_level: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    academic_year: Optional[str] = None
    experience_level: Optional[str] = None
    target_career: Optional[str] = None
    target_industry: Optional[str] = None

    # Skills
    skills: List[SkillCreate] = []

    # Interests (stored as skills with category "interests")
    interests: List[str] = []

    # Career goal / notes
    career_goal: Optional[str] = None


# ---------------------------------------------------------------------------
# Dashboard / generic response
# ---------------------------------------------------------------------------

class DashboardMetrics(BaseModel):
    profile_completion: int
    career_readiness_score: int
    learning_streak: int
    skills_mastered: int
    total_tasks: int
    completed_tasks: int
    roadmap_progress: float
    weekly_study_hours: float
    recent_achievements: List[Dict[str, Any]] = []
    weekly_activity: List[Dict[str, Any]] = []


class MessageResponse(BaseModel):
    message: str
    success: bool = True
