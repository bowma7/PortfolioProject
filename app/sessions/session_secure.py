"""
SECURE SESSION MANAGEMENT
--------------------------

Best practices:
- Random unpredictable tokens
- Expiration time
"""

import secrets
from datetime import datetime, timedelta
from app.storage import sessions



def create_session(user_id: int, session_duration_minutes: int = 60) -> dict:
    """
    Create a secure session record.
    """
    if not isinstance(user_id, int) or user_id <= 0:
        raise ValueError("user_id must be a positive integer")
    
    if not isinstance(session_duration_minutes, int) or session_duration_minutes <= 0:
        raise ValueError("session_duration_minutes must be a positive integer")


    session_token = secrets.token_urlsafe(32)
    expires_at = datetime.now() + timedelta(minutes=session_duration_minutes)

    return {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.strftime("%Y-%m-%d %H:%M:%S")
    }


def is_session_valid(session_data: dict) -> bool:
    """
    Check whether a session is still valid.
    """
    if not isinstance(session_data, dict):
        return False

    required_keys = ["user_id", "session_token", "expires_at"]
    for key in required_keys:
        if key not in session_data:
            return False

    if not session_data["user_id"]:
        return False

    if not isinstance(session_data["session_token"], str) or not session_data["session_token"].strip():
        return False

    expires_at_value = session_data["expires_at"]

    try:
        if isinstance(expires_at_value, datetime):
            expires_at = expires_at_value
        else:
            expires_at = datetime.strptime(str(expires_at_value), "%Y-%m-%d %H:%M:%S")
    except (ValueError, TypeError):
        return False

    return datetime.now() <= expires_at


def db_rm_expired_sessions() -> int:
    """
    Calls cleanup function. 
    """
    return cleanup_expired_sessions()