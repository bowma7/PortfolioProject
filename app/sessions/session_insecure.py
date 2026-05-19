"""
INSECURE SESSION MANAGEMENT
----------------------------

GOAL:
- Demonstrate predictable session IDs
- No expiration
- No randomness

Example vulnerabilities:
- session_id = user_id
- session_id = "session_" + username
"""
import time

def create_session(user_id: int) -> dict:
    """
    Create predictable session token.

    Steps:

    1. Use the user_id
    2. Combine it with the current timestamp (time.time())
    3. Concatenate into a string
    4. Return that string

    Example (ex format: "user-{id}-{timestamp}" - define it how you wish):
       - token = f"session_{user_id}"
       - "session-5-1700000000"

    Why this is insecure:
    - Attacker can guess format
    - Timestamp is predictable
    - No randomness
    - No signing or encryption

    """
    # TODO: Implement predictable session token
    # TODO: Get current timestamp
    # TODO: Build predictable session string
    # TODO: Return the session string 

    timestamp = int(time.time())
    token = f"session-{user_id}-{timestamp}"
    return {
        "user_id": user_id,
        "session_token": token,
        "expires_at": "Never"
    }

def is_session_valid(session_data: dict) -> bool:
    session_id = session_data.get("session_id", "")
    
    # 1. Must not be empty
    if not session_id:
        return False
    
    # 2. Must start with "session-"
    if not session_id.startswith("session-"):
        return False
    
    # That's it — no length check, no format validation, no DB lookup, no expiration
    return True
    # Get session_id from the dictionary
    session_id = session_data.get("session_id","")
    # Check if the session_id is empty
    if session_id != "":
        return False
    # Check if it starts with "session-":
    if session_id.startwith("session-"):
        return True
    return False
    
    # TODO: Check that session_id exists
    # TODO: Check predictable prefix - "session-"
    # TODO: Return True or False
    
    pass
