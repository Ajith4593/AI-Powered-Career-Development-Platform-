import os
import sys
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from main import app
from app.database.db import init_db

init_db()
client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_register_and_login():
    email = "teststudent@careercompass.ai"
    password = "TestPassword123!"

    # Register (may already exist on repeated runs)
    reg = client.post(
        "/api/auth/register",
        json={"email": email, "password": password, "full_name": "Test Student"},
    )
    assert reg.status_code in (201, 400)

    # Login
    login = client.post(
        "/api/auth/login",
        data={"username": email, "password": password},
    )
    assert login.status_code == 200
    data = login.json()
    assert "access_token" in data

    # /me
    me = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {data['access_token']}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == email
