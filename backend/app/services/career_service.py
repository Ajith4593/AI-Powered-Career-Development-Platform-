"""
Career service – business logic for career matching, skill analysis, and scoring.
"""
from __future__ import annotations

from typing import Dict, List, Optional

from sqlalchemy.orm import Session

from app.models.models import StudentProfile, Skill

# ---------------------------------------------------------------------------
# Pre-defined career paths catalogue
# ---------------------------------------------------------------------------

CAREER_PATHS: List[Dict] = [
    {
        "id": "full_stack_dev",
        "title": "Full Stack Developer",
        "description": (
            "Build complete web applications from database to user interface. "
            "Work with both frontend (React, Vue) and backend (Node.js, Python) technologies."
        ),
        "required_skills": [
            "HTML", "CSS", "JavaScript", "React", "Node.js", "Express",
            "SQL", "MongoDB", "Git", "REST APIs",
        ],
        "optional_skills": ["TypeScript", "Docker", "Redis", "GraphQL", "AWS"],
        "difficulty": "Intermediate",
        "avg_salary_inr": "₹8–18 LPA",
        "growth_outlook": "Very High",
        "industry": "Technology",
        "time_to_job_ready": "6–9 months",
    },
    {
        "id": "python_backend_dev",
        "title": "Python Backend Developer",
        "description": (
            "Design and build scalable server-side applications using Python frameworks "
            "like FastAPI and Django. Specialize in API development, databases, and system architecture."
        ),
        "required_skills": [
            "Python", "FastAPI", "Django", "PostgreSQL", "Redis",
            "Docker", "REST APIs", "SQLAlchemy", "Git",
        ],
        "optional_skills": ["Celery", "Kubernetes", "AWS", "RabbitMQ"],
        "difficulty": "Intermediate",
        "avg_salary_inr": "₹6–20 LPA",
        "growth_outlook": "Very High",
        "industry": "Technology",
        "time_to_job_ready": "4–8 months",
    },
    {
        "id": "ai_ml_engineer",
        "title": "AI / ML Engineer",
        "description": (
            "Design, train, and deploy machine learning models for production systems. "
            "Bridge the gap between data science research and scalable software engineering."
        ),
        "required_skills": [
            "Python", "NumPy", "Pandas", "scikit-learn", "PyTorch",
            "TensorFlow", "Statistics", "SQL", "MLflow", "Docker",
        ],
        "optional_skills": ["Kubernetes", "Spark", "LangChain", "Hugging Face", "Kafka"],
        "difficulty": "Hard",
        "avg_salary_inr": "₹12–35 LPA",
        "growth_outlook": "Exceptional",
        "industry": "Technology / AI",
        "time_to_job_ready": "10–18 months",
    },
    {
        "id": "data_scientist",
        "title": "Data Scientist",
        "description": (
            "Extract actionable insights from complex datasets using statistical modelling, "
            "machine learning, and data visualisation. Translate findings into business strategy."
        ),
        "required_skills": [
            "Python", "Pandas", "NumPy", "Matplotlib", "Seaborn",
            "SQL", "Machine Learning", "Statistics", "Power BI", "Tableau",
        ],
        "optional_skills": ["PySpark", "Airflow", "dbt", "BigQuery", "R"],
        "difficulty": "Hard",
        "avg_salary_inr": "₹8–25 LPA",
        "growth_outlook": "High",
        "industry": "Technology / Analytics",
        "time_to_job_ready": "9–15 months",
    },
    {
        "id": "data_analyst",
        "title": "Data Analyst",
        "description": (
            "Collect, clean, and interpret structured data to help organisations make "
            "informed decisions. Create dashboards, reports, and ad-hoc analyses."
        ),
        "required_skills": [
            "SQL", "Excel", "Python or R", "Power BI or Tableau",
            "Statistics", "Data Cleaning", "Data Visualisation",
        ],
        "optional_skills": ["Google Analytics", "BigQuery", "Looker", "dbt"],
        "difficulty": "Beginner-Intermediate",
        "avg_salary_inr": "₹4–12 LPA",
        "growth_outlook": "High",
        "industry": "Cross-Industry",
        "time_to_job_ready": "3–6 months",
    },
    {
        "id": "cloud_engineer",
        "title": "Cloud Engineer",
        "description": (
            "Design, implement, and maintain cloud infrastructure on AWS, GCP, or Azure. "
            "Specialise in cost optimisation, security, CI/CD pipelines, and container orchestration."
        ),
        "required_skills": [
            "AWS or GCP or Azure", "Linux", "Docker", "Kubernetes",
            "Terraform", "CI/CD", "Networking", "Python or Bash",
        ],
        "optional_skills": ["Ansible", "Prometheus", "Grafana", "Site Reliability Engineering"],
        "difficulty": "Intermediate-Hard",
        "avg_salary_inr": "₹10–28 LPA",
        "growth_outlook": "Very High",
        "industry": "Technology / DevOps",
        "time_to_job_ready": "8–12 months",
    },
    {
        "id": "cybersecurity_analyst",
        "title": "Cybersecurity Analyst",
        "description": (
            "Protect digital assets by monitoring networks, performing vulnerability assessments, "
            "responding to incidents, and ensuring compliance with security standards."
        ),
        "required_skills": [
            "Networking (TCP/IP)", "Linux", "SIEM tools", "Penetration testing",
            "Python scripting", "Firewalls", "IDS/IPS",
        ],
        "optional_skills": ["CEH", "CompTIA Security+", "CISSP", "Cloud Security", "Forensics"],
        "difficulty": "Intermediate",
        "avg_salary_inr": "₹6–22 LPA",
        "growth_outlook": "High",
        "industry": "Security / Technology",
        "time_to_job_ready": "6–10 months",
    },
    {
        "id": "mobile_app_developer",
        "title": "Mobile App Developer",
        "description": (
            "Build native or cross-platform mobile applications for iOS and Android. "
            "Work with React Native or Flutter for cross-platform, or Swift/Kotlin for native apps."
        ),
        "required_skills": [
            "React Native or Flutter", "JavaScript or Dart",
            "REST APIs", "Mobile UI/UX", "Git", "Firebase",
        ],
        "optional_skills": ["Swift", "Kotlin", "Redux", "App Store Deployment", "Push Notifications"],
        "difficulty": "Intermediate",
        "avg_salary_inr": "₹7–20 LPA",
        "growth_outlook": "High",
        "industry": "Technology / Mobile",
        "time_to_job_ready": "6–10 months",
    },
]

CAREER_PATH_INDEX: Dict[str, Dict] = {c["id"]: c for c in CAREER_PATHS}

SKILL_CATEGORIES = [
    "programming",
    "frameworks",
    "databases",
    "cloud",
    "tools",
    "soft_skills",
    "other",
]


# ---------------------------------------------------------------------------
# Business logic helpers
# ---------------------------------------------------------------------------

def calculate_career_match(user_skills: List[str], career_id: str) -> int:
    """
    Returns 0-100 match percentage based on skill overlap.
    """
    career = CAREER_PATH_INDEX.get(career_id)
    if not career:
        return 0

    required = [s.lower() for s in career["required_skills"]]
    optional = [s.lower() for s in career.get("optional_skills", [])]
    user_lower = [s.lower() for s in user_skills]

    def skill_match(skill: str) -> bool:
        return any(skill in u or u in skill for u in user_lower)

    req_matches = sum(1 for s in required if skill_match(s))
    opt_matches = sum(1 for s in optional if skill_match(s))

    req_score = (req_matches / max(len(required), 1)) * 80
    opt_score = (opt_matches / max(len(optional), 1)) * 20
    return min(99, int(req_score + opt_score))


def compute_profile_completion(profile: Optional[object], skills_count: int) -> int:
    """
    Returns 0-100 profile completion percentage.
    """
    if not profile:
        return 0

    score = 0
    fields = [
        profile.education_level,
        profile.degree,
        profile.branch,
        profile.academic_year,
        profile.experience_level,
        profile.target_career,
        profile.target_industry,
    ]
    filled_fields = sum(1 for f in fields if f)
    score += int((filled_fields / len(fields)) * 60)

    # Skills contribute up to 40 points
    score += min(40, skills_count * 5)
    return min(100, score)


def compute_career_readiness_score(profile: Optional[object], skills: list) -> int:
    """
    Returns 0-100 career readiness score.
    """
    if not profile or not profile.target_career:
        return 0

    # Find matching career path
    target = profile.target_career.lower()
    career = None
    for c in CAREER_PATHS:
        if c["id"].lower() == target or c["title"].lower() == target:
            career = c
            break

    if not career:
        # Partial match
        for c in CAREER_PATHS:
            if any(word in c["title"].lower() for word in target.split()):
                career = c
                break

    if not career:
        return min(50, len(skills) * 5)

    user_skill_names = [s.name if hasattr(s, "name") else s for s in skills]
    base_match = calculate_career_match(user_skill_names, career["id"])

    # Factor in experience level
    exp_bonus = {
        "fresher": 0,
        "1-2years": 10,
        "3-5years": 20,
        "5+years": 30,
    }.get(profile.experience_level or "fresher", 0)

    return min(99, int(base_match * 0.7 + exp_bonus))


def get_skill_gap_analysis(user_skills: list, target_career_id: str) -> Dict:
    """
    Returns a structured skill gap analysis dict.
    """
    career = CAREER_PATH_INDEX.get(target_career_id)
    if not career:
        return {"error": "Career path not found"}

    user_skill_names = [
        (s.name if hasattr(s, "name") else s).lower()
        for s in user_skills
    ]

    def has_skill(skill: str) -> bool:
        sl = skill.lower()
        return any(sl in u or u in sl for u in user_skill_names)

    required = career["required_skills"]
    optional = career.get("optional_skills", [])

    existing = [s for s in required if has_skill(s)]
    missing_required = [s for s in required if not has_skill(s)]
    missing_optional = [s for s in optional if not has_skill(s)]

    readiness = int((len(existing) / max(len(required), 1)) * 100)

    return {
        "career_id": target_career_id,
        "career_title": career["title"],
        "existing_skills": existing,
        "missing_required": missing_required,
        "missing_optional": missing_optional,
        "readiness_percentage": readiness,
        "total_required": len(required),
        "matched_required": len(existing),
    }
