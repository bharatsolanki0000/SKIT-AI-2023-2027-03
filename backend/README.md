# CAMBER Backend - Core Services & Data Models

Cognitive Assistance and Mood-Based Educational Responder (CAMBER) API Backend.

This module provides authentication, learner profile, and study session services built using **FastAPI**, **MongoDB Atlas** (**PyMongo**), **Pydantic v2**, **PyJWT**, and **bcrypt**.

---

## 🏗️ Architecture & Project Structure

```text
backend/
├── app/
│   ├── __init__.py          # Application package declaration
│   ├── main.py              # FastAPI entry point, lifespan management & CORS
│   ├── config.py            # Environment configuration loader (MongoDB Atlas & JWT)
│   ├── database.py          # MongoDB client lifecycle, indexes & collection access
│   ├── security.py          # bcrypt password hashing & PyJWT token sign/verify
│   ├── schemas.py           # Pydantic v2 schemas: Auth & MongoDB Collections
│   ├── dependencies.py      # Dependencies: JWT auth (get_current_user) & DB (get_mongodb_db)
│   └── routes/
│       ├── __init__.py      # Routes package declaration
│       ├── auth.py          # /auth/signup, /auth/login, /auth/me endpoints
│       ├── health.py        # /health/database health check endpoint
│       ├── profiles.py      # /api/profiles* learner profile endpoints
│       └── sessions.py      # /api/sessions* study session & emotion endpoints
├── tests/
│   ├── __init__.py          # Test package declaration
│   ├── test_auth.py         # Authentication, bcrypt & JWT unit/integration tests
│   ├── test_database.py     # Database config, client lifecycle, index & health tests
│   ├── test_profiles.py     # Learner profile & user-isolation tests
│   ├── test_schemas.py      # Pydantic schema validation tests
│   └── test_sessions.py     # Study session lifecycle & isolation tests
├── database.py              # Backward-compatible root re-export of app.database
├── .env.example             # Environment variable template
├── .gitignore               # Secrets and build artifact ignore rules
├── requirements.txt         # Backend Python dependencies
└── README.md                # Backend documentation
```

---

## 🍃 MongoDB Atlas Schema Design

Detailed collection specifications, entity relationships, BSON data types, index definitions, and privacy rules are documented in:
👉 [`docs/database-schema.md`](../docs/database-schema.md)

### Collections Summary:
1. **`users`**:
   - Primary key: `_id` (`ObjectId`, returned to clients as `uid`)
   - Identity: `email` (unique index `idx_users_email_unique`)
   - Security & Metadata: `name`, `display_name`, `password_hash` (bcrypt), `is_active`, `created_at`, `updated_at`
2. **`learner_profiles`**:
   - Primary key: `_id` (`ObjectId`)
   - Ownership: `user_id` (unique index `idx_learner_profiles_user_id_unique` enforcing 1:1 relationship)
   - Pedagogical preferences: `learning_goals`, `preferred_explanation_style` (`"simple"`, `"detailed"`, `"visual"`, `"analogy"`, `"step_by_step"`)
   - Embedded preferences: `study_preferences`, `attention_preferences`, `accessibility_settings`
3. **`study_sessions`**:
   - Primary key: `_id` (`ObjectId`)
   - Session lifecycle: `user_id`, `started_at`, `ended_at`, `status` (`"active"`, `"completed"`, `"paused"`, `"abandoned"`)
   - Bounded emotion inference events: `emotion_events` (max 500 items)
   - Assistance interventions: `assistance_events` (max 200 items)
   - Summary: `session_summary` (`total_duration_minutes`, `predominant_emotion`, `notes`)

---

## ⚙️ Prerequisites & Installation

### 1. Requirements
- Python 3.10+
- MongoDB Atlas cluster (or local MongoDB 6.0+ instance)

### 2. Environment Setup
Create a Python virtual environment and install dependencies:

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

## 🔑 MongoDB Atlas & Environment Configuration

1. In MongoDB Atlas, create a cluster and database user, allowlist your IP address, and copy your SRV connection string (`mongodb+srv://...`).
2. Copy `.env.example` to `.env` (never commit `.env` to Git):
   ```bash
   cp .env.example .env
   ```
3. Configure `.env`:
   ```env
   # MongoDB Atlas Configuration
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   DATABASE_NAME=camber
   MONGODB_DATABASE=camber

   # JWT Authentication Configuration
   JWT_SECRET_KEY=replace_with_a_strong_random_secret_key
   JWT_ALGORITHM=HS256
   JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

   # Server & CORS Configuration
   CORS_ORIGINS=http://localhost:3000,http://localhost:5173
   HOST=0.0.0.0
   PORT=8000
   ```

   You can generate a strong `JWT_SECRET_KEY` with:
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

---

## 🚀 Running the Server

Start the Uvicorn development server from the `backend/` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

The API server will run at: `http://127.0.0.1:8000`

### Interactive API Documentation (Swagger / OpenAPI)
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

## 📡 API Reference & Endpoints Contract

### 1. Register New User
- **Endpoint**: `POST /auth/signup`
- **Request Body**:
  ```json
  {
    "name": "Chahat",
    "email": "chahat@gmail.com",
    "password": "password123"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "message": "User registered successfully",
    "user": {
      "uid": "507f1f77bcf86cd799439011",
      "name": "Chahat",
      "email": "chahat@gmail.com"
    }
  }
  ```
- **Errors**: `409 Conflict` if the email is already registered; `422` for validation errors.

### 2. Login User
- **Endpoint**: `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "chahat@gmail.com",
    "password": "password123"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "Login successful",
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 3600,
    "user": {
      "uid": "507f1f77bcf86cd799439011",
      "name": "Chahat",
      "email": "chahat@gmail.com"
    }
  }
  ```
- **Errors**: `401 Unauthorized` for invalid email or password.

### 3. Get Current User Profile (Protected)
- **Endpoint**: `GET /auth/me`
- **Headers**:
  ```text
  Authorization: Bearer <access_token>
  ```
- **Response** (`200 OK`):
  ```json
  {
    "uid": "507f1f77bcf86cd799439011",
    "name": "Chahat",
    "email": "chahat@gmail.com"
  }
  ```

### 4. MongoDB Database Health Check
- **Endpoint**: `GET /health/database`
- **Responses**:
  - `200 OK`: `{"status": "connected", "database": "camber"}`
  - `503 Service Unavailable`: `{"status": "not_configured", "message": "MongoDB is not configured."}` or `{"status": "unavailable", "message": "Database connection is unavailable."}`

### 5. Learner Profiles & Study Sessions (Protected)
- `POST /api/profiles` (and `/api/learner-profile/questionnaire`), `GET /api/profiles/me`, `PUT /api/profiles/me`, `GET /api/profiles/{target_user_id}`
- `POST /api/sessions/start`, `POST /api/sessions/{session_id}/emotion`, `POST /api/sessions/{session_id}/assistance`, `POST /api/sessions/{session_id}/end`, `GET /api/sessions/history`, `GET /api/sessions/{session_id}`

All profile and session endpoints require `Authorization: Bearer <access_token>` and enforce strict user isolation using the JWT-verified MongoDB user ID.

---

## 🔗 Frontend Integration Instructions

No Firebase SDK is required in the React frontend.

1. **Preserved Token Key**: [`frontend/src/components/Questionnaire/questionnaireService.js`](../frontend/src/components/Questionnaire/questionnaireService.js) already reads `localStorage.getItem("camber_id_token")` and sends:
   ```http
   Authorization: Bearer <token>
   ```
   to `/api/profiles` and `/api/profiles/me`.
2. **Connecting `Signup.js`**:
   - Send `POST ${REACT_APP_API_URL}/auth/signup` with `{ name, email, password }`.
   - On `201 Created`, redirect to login or automatically call `/auth/login`.
3. **Connecting `Login.js`**:
   - Send `POST ${REACT_APP_API_URL}/auth/login` with `{ email, password }`.
   - On `200 OK`, store the returned JWT in `localStorage` under the existing key so all authenticated services work seamlessly:
     ```javascript
     localStorage.setItem("camber_id_token", data.access_token);
     ```
   - On logout, remove `camber_id_token` from `localStorage`.

---

## 🧪 Testing

Run the pytest suite from the `backend/` directory:

```bash
# Run all tests
pytest -v

# Run individual suites
pytest tests/test_auth.py -v
pytest tests/test_database.py -v
pytest tests/test_profiles.py -v
pytest tests/test_sessions.py -v
pytest tests/test_schemas.py -v
```
