import logging
from typing import Dict, Any, Optional

from bson import ObjectId
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo.errors import PyMongoError

from app.database import COLLECTION_USERS, is_mongodb_configured, get_database
from app.security import decode_access_token

logger = logging.getLogger("camber.dependencies")

security = HTTPBearer(auto_error=False)


def get_mongodb_db():
    """
    FastAPI dependency that returns the active MongoDB Database instance.
    Fails safely with HTTP 503 if unconfigured or unreachable without leaking credentials.
    """
    if not is_mongodb_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="MongoDB is not configured on the server.",
        )
    try:
        return get_database()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Dict[str, Any]:
    """
    FastAPI dependency that extracts and verifies the JWT access token from the
    Authorization: Bearer <access_token> header and loads the user from MongoDB.

    Returns the authenticated user dict: {"uid": "...", "name": "...", "email": "..."}.
    Raises 401 Unauthorized if missing, invalid, expired, or inactive.
    """
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization token is missing or malformed.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(credentials.credentials)

    uid = payload.get("sub") or payload.get("uid")
    if not uid or not isinstance(uid, str):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token content: missing UID.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not ObjectId.is_valid(uid):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token content: invalid user identifier.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    db = get_mongodb_db()
    try:
        user_doc = db[COLLECTION_USERS].find_one({"_id": ObjectId(uid)})
    except PyMongoError:
        logger.error("Database error while loading authenticated user.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )

    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if user_doc.get("is_active") is False:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="This user account has been disabled.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    name = user_doc.get("name") or user_doc.get("display_name") or ""
    email = user_doc.get("email", "")

    return {
        "uid": str(user_doc["_id"]),
        "name": name,
        "email": email,
    }
