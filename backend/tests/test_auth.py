from contextlib import contextmanager
from datetime import timedelta
from unittest.mock import MagicMock, patch
from bson import ObjectId
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.dependencies import get_mongodb_db
from app.main import app
from app.security import create_access_token, hash_password

client = TestClient(app)

TEST_JWT_SECRET = "test-jwt-secret-key-at-least-32-bytes-long"


@contextmanager
def override_db(mock_db):
    app.dependency_overrides[get_mongodb_db] = lambda: mock_db
    try:
        yield
    finally:
        app.dependency_overrides.pop(get_mongodb_db, None)


def make_mock_db(existing_user=None, inserted_id=None):
    mock_db = MagicMock()
    mock_users = MagicMock()
    mock_db.__getitem__.return_value = mock_users
    mock_users.find_one.return_value = existing_user

    insert_res = MagicMock()
    insert_res.inserted_id = inserted_id or ObjectId("507f1f77bcf86cd799439011")
    mock_users.insert_one.return_value = insert_res
    return mock_db, mock_users


def test_root_endpoint():
    """Verify health check root route works."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["system"] == "CAMBER API"
    assert data["status"] == "online"


def test_signup_validation_invalid_email():
    """Verify signup rejects invalid email address."""
    mock_db, _ = make_mock_db()
    with override_db(mock_db):
        payload = {
            "name": "Chahat",
            "email": "not-an-email",
            "password": "password123",
        }
        response = client.post("/auth/signup", json=payload)
        assert response.status_code == 422


def test_signup_validation_short_password():
    """Verify signup rejects passwords under 6 characters."""
    mock_db, _ = make_mock_db()
    with override_db(mock_db):
        payload = {
            "name": "Chahat",
            "email": "chahat@gmail.com",
            "password": "123",
        }
        response = client.post("/auth/signup", json=payload)
        assert response.status_code == 422


def test_signup_success():
    """Verify signup hashes password with bcrypt and stores user in MongoDB."""
    oid = ObjectId("507f1f77bcf86cd799439011")
    mock_db, mock_users = make_mock_db(existing_user=None, inserted_id=oid)

    with override_db(mock_db):
        payload = {
            "name": "Chahat",
            "email": "  Chahat@Gmail.com  ",
            "password": "password123",
        }
        response = client.post("/auth/signup", json=payload)

    assert response.status_code == 201
    data = response.json()
    assert data["message"] == "User registered successfully"
    assert data["user"]["uid"] == str(oid)
    assert data["user"]["name"] == "Chahat"
    assert data["user"]["email"] == "chahat@gmail.com"

    inserted_doc = mock_users.insert_one.call_args[0][0]
    assert inserted_doc["email"] == "chahat@gmail.com"
    assert "password" not in inserted_doc
    assert inserted_doc["password_hash"] != "password123"
    assert inserted_doc["password_hash"].startswith("$2")


def test_signup_duplicate_email():
    """Verify signup rejects duplicate email registration with 409 Conflict."""
    existing = {
        "_id": ObjectId("507f1f77bcf86cd799439011"),
        "email": "chahat@gmail.com",
        "name": "Chahat",
    }
    mock_db, mock_users = make_mock_db(existing_user=existing)

    with override_db(mock_db):
        payload = {
            "name": "Chahat",
            "email": "chahat@gmail.com",
            "password": "password123",
        }
        response = client.post("/auth/signup", json=payload)

    assert response.status_code == 409
    assert "already exists" in response.json()["detail"]
    mock_users.insert_one.assert_not_called()


def test_login_validation_missing_fields():
    """Verify login rejects missing email or password."""
    mock_db, _ = make_mock_db()
    with override_db(mock_db):
        payload = {"email": "chahat@gmail.com"}
        response = client.post("/auth/login", json=payload)
        assert response.status_code == 422


def test_login_success():
    """Verify login with valid credentials returns JWT access_token and user info."""
    oid = ObjectId("507f1f77bcf86cd799439011")
    user_doc = {
        "_id": oid,
        "email": "chahat@gmail.com",
        "name": "Chahat",
        "password_hash": hash_password("password123"),
        "is_active": True,
    }
    mock_db, _ = make_mock_db(existing_user=user_doc)

    with override_db(mock_db), patch.object(settings, "JWT_SECRET_KEY", TEST_JWT_SECRET):
        response = client.post(
            "/auth/login",
            json={"email": "chahat@gmail.com", "password": "password123"},
        )

    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Login successful"
    assert data["token_type"] == "bearer"
    assert isinstance(data["access_token"], str) and len(data["access_token"]) > 20
    assert data["expires_in"] == settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
    assert data["user"] == {
        "uid": str(oid),
        "name": "Chahat",
        "email": "chahat@gmail.com",
    }


def test_login_invalid_credentials_wrong_password():
    """Verify login rejects wrong password with 401 Unauthorized."""
    user_doc = {
        "_id": ObjectId("507f1f77bcf86cd799439011"),
        "email": "chahat@gmail.com",
        "name": "Chahat",
        "password_hash": hash_password("password123"),
        "is_active": True,
    }
    mock_db, _ = make_mock_db(existing_user=user_doc)

    with override_db(mock_db):
        response = client.post(
            "/auth/login",
            json={"email": "chahat@gmail.com", "password": "wrong-password"},
        )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."


def test_login_invalid_credentials_unknown_email():
    """Verify login rejects unknown email with 401 Unauthorized."""
    mock_db, _ = make_mock_db(existing_user=None)

    with override_db(mock_db):
        response = client.post(
            "/auth/login",
            json={"email": "nobody@gmail.com", "password": "password123"},
        )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."


def test_get_me_unauthenticated():
    """Verify /auth/me returns 401 when Authorization header is missing."""
    response = client.get("/auth/me")
    assert response.status_code == 401
    assert "Authorization token is missing" in response.json()["detail"]


def test_get_me_invalid_jwt():
    """Verify /auth/me returns 401 when JWT is malformed or signed with wrong key."""
    with patch.object(settings, "JWT_SECRET_KEY", TEST_JWT_SECRET):
        headers = {"Authorization": "Bearer invalid.jwt.token"}
        response = client.get("/auth/me", headers=headers)
        assert response.status_code == 401
        assert response.json()["detail"] == "Invalid authentication token."


def test_get_me_expired_jwt():
    """Verify /auth/me returns 401 when JWT is expired."""
    with patch.object(settings, "JWT_SECRET_KEY", TEST_JWT_SECRET):
        expired_token = create_access_token(
            {"sub": "507f1f77bcf86cd799439011"},
            expires_delta=timedelta(seconds=-10),
        )
        headers = {"Authorization": f"Bearer {expired_token}"}
        response = client.get("/auth/me", headers=headers)
        assert response.status_code == 401
        assert "expired" in response.json()["detail"].lower()


def test_get_me_successful_jwt():
    """Verify /auth/me succeeds with a valid JWT and MongoDB user record."""
    oid = ObjectId("507f1f77bcf86cd799439011")
    user_doc = {
        "_id": oid,
        "email": "chahat@gmail.com",
        "name": "Chahat",
        "is_active": True,
    }
    mock_db, _ = make_mock_db(existing_user=user_doc)

    with patch.object(settings, "JWT_SECRET_KEY", TEST_JWT_SECRET), \
         patch("app.dependencies.get_mongodb_db", return_value=mock_db):
        token = create_access_token({"sub": str(oid), "email": "chahat@gmail.com"})
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/auth/me", headers=headers)

    assert response.status_code == 200
    data = response.json()
    assert data["uid"] == str(oid)
    assert data["name"] == "Chahat"
    assert data["email"] == "chahat@gmail.com"
