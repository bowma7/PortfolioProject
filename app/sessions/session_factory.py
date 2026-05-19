# Helper Function for selection of proper Session mode

from app.sessions import session_insecure
from app.sessions import session_secure

def create_session(user_id: int, mode: str, duration_minutes:int) -> dict:
    if mode == "worst_case":
        return none
    elif mode == "insecure":
        return session_insecure.create_session(user_id)
    elif mode == "secure":
        return session_secure.create_session(user_id, duration_minutes)
    else:
        raise ValueError("Invalid session mode")

def cleanup_expired_sessions(mode: str = None) -> int:
    active_mode = mode or config.SECURITY_MODE

    if active_mode == "secure":
        return session_secure.db_rm_expired_sessions()

    elif active_mode == "insecure":
        return 0

    elif active_mode == "worst_case":
        return 0

    return 0