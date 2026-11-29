import os
import sys
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from main import app
from app.database.db import init_db

init_db()
client = TestClient(app)


def _auth_headers():
    email = "integration_student@careercompass.ai"
    password = "SecurePassword123!"
    client.post(
        "/api/auth/register",
        json={"email": email, "password": password, "full_name": "Integration Student"},
    )
    login = client.post("/api/auth/login", data={"username": email, "password": password})
    assert login.status_code == 200
    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_security_protected_routes_require_auth():
    assert client.get("/api/profile/me").status_code == 401
    assert client.get("/api/skills/gap").status_code == 401
    assert client.get("/api/roadmap").status_code == 401
    assert client.get("/api/chat/conversations").status_code == 401
    assert client.get("/api/progress/dashboard").status_code == 401


def test_security_no_password_hash_in_user_response():
    headers = _auth_headers()
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    data = me.json()
    assert "hashed_password" not in data
    assert "password" not in data


def test_full_student_journey_database_and_ai_integration():
    headers = _auth_headers()

    # 1. Onboarding persistence
    onboarding = client.post(
        "/api/profile/onboarding",
        headers=headers,
        json={
            "education_level": "Undergraduate",
            "degree": "B.Tech",
            "branch": "Computer Science",
            "academic_year": "3rd Year",
            "experience_level": "fresher",
            "target_career": "Full Stack Developer",
            "target_industry": "Technology",
            "skills": [
                {"name": "HTML", "category": "tools", "proficiency_level": "intermediate"},
                {"name": "CSS", "category": "tools", "proficiency_level": "intermediate"},
                {"name": "JavaScript", "category": "programming", "proficiency_level": "beginner"},
            ],
            "interests": ["Web Development"],
        },
    )
    assert onboarding.status_code == 200
    assert onboarding.json()["target_career"] == "Full Stack Developer"

    # 2. Career recommendations & compare
    recs = client.get("/api/careers/recommendations", headers=headers)
    assert recs.status_code == 200
    assert len(recs.json()) >= 6

    cmp_res = client.post(
        "/api/careers/compare",
        headers=headers,
        json={"career_ids": ["full_stack_dev", "python_backend_dev"]},
    )
    assert cmp_res.status_code == 200
    assert len(cmp_res.json()) == 2

    # 3. AI Skill Gap Analysis
    gap = client.get("/api/skills/gap?career_id=full_stack_dev", headers=headers)
    assert gap.status_code == 200
    gap_data = gap.json()
    assert len(gap_data["existing_skills"]) >= 3
    assert len(gap_data["missing_skills"]) >= 1
    assert "overall_readiness" in gap_data

    # 4. AI Roadmap generation & task completion persistence
    rm = client.post(
        "/api/roadmap/generate",
        headers=headers,
        json={"career_path": "Full Stack Developer"},
    )
    assert rm.status_code == 200
    rm_data = rm.json()
    assert rm_data["total_tasks"] >= 1
    first_task_id = rm_data["tasks"][0]["id"]

    patch = client.patch(
        f"/api/roadmap/tasks/{first_task_id}",
        headers=headers,
        json={"is_completed": True},
    )
    assert patch.status_code == 200
    assert patch.json()["is_completed"] is True

    # 5. AI Career Mentor Chat persistence
    convo = client.post(
        "/api/chat/conversations",
        headers=headers,
        json={"title": "Career Guidance"},
    )
    assert convo.status_code == 201
    convo_id = convo.json()["id"]

    msg = client.post(
        f"/api/chat/conversations/{convo_id}/messages",
        headers=headers,
        json={"content": "What should I learn next?"},
    )
    assert msg.status_code == 200
    assert msg.json()["role"] == "assistant"
    assert len(msg.json()["content"]) > 20

    # 6. Progress logging & dashboard aggregation
    rec = client.post(
        "/api/progress/record",
        headers=headers,
        json={
            "date": "2026-11-29",
            "tasks_completed": 1,
            "study_hours": 2.5,
            "skills_gained": 1,
            "notes": "Completed HTML/CSS module",
        },
    )
    assert rec.status_code == 200

    dash = client.get("/api/progress/dashboard", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["roadmap_completion"] > 0


def test_resume_document_skill_gap_analysis():
    headers = _auth_headers()
    sample_resume = (
        "Jane Doe - Computer Science Student\n"
        "Skills: Python, HTML, CSS, JavaScript, Git, SQL\n"
        "Projects: Built a web portfolio and a Python CLI task manager."
    ).encode("utf-8")

    res = client.post(
        "/api/skills/analyze-document",
        headers=headers,
        data={"career_id": "full_stack_dev"},
        files={"file": ("resume.txt", sample_resume, "text/plain")},
    )
    assert res.status_code == 200
    payload = res.json()
    assert payload["filename"] == "resume.txt"
    assert len(payload["detected_skills"]) >= 4
    assert len(payload["strengths"]) >= 1
    assert len(payload["weaknesses"]) >= 1
    assert payload["skill_gap"]["overall_readiness"] > 0
