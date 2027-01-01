import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import engine
from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["status"] == "healthy"


def test_login_success():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "andi@moonlay.com", "password": "password123"},
    )
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert "access_token" in res_json["data"]
    assert res_json["data"]["user"]["email"] == "andi@moonlay.com"


def test_login_invalid_password():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "andi@moonlay.com", "password": "salahpassword"},
    )
    assert response.status_code == 401
    assert response.json()["success"] is False


def test_get_tasks_authenticated():
    # Login dulu untuk dapat token
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "andi@moonlay.com", "password": "password123"},
    )
    token = login_res.json()["data"]["access_token"]

    # Ambil list tasks
    response = client.get(
        "/api/v1/tasks",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert isinstance(data["data"], list)
    assert len(data["data"]) > 0


def test_get_users_dropdown():
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "andi@moonlay.com", "password": "password123"},
    )
    token = login_res.json()["data"]["access_token"]

    response = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]) >= 4