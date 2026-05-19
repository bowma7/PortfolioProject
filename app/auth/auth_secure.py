"""
SECURE AUTHENTICATION MODULE
-----------------------------

This module demonstrates proper password handling.

BEST PRACTICES SHOWN:
- Adaptive hashing (bcrypt)
- Salting automatically handled by bcrypt
- No plaintext storage
- Secure password comparison
"""

import bcrypt


def hash_password(password: str) -> str:
    # Validate input before hashing (type, non-empty, and long-password policy).
    # Bcrypt ignores password bytes after 72, so long inputs need an explicit policy.
    if not isinstance(password, str):
        raise TypeError('password must be a string')
    if not password:
        raise ValueError('password cannot be empty')

    password_bytes = password.encode('utf-8')
    if len(password_bytes) > 72:
        raise ValueError('password cannot exceed 72 bytes for bcrypt')

    hashed_bytes = bcrypt.hashpw(password_bytes, bcrypt.gensalt(rounds=12))
    return hashed_bytes.decode('utf-8')


def check_password(password: str, stored_password: str) -> bool:
    if not isinstance(password, str) or not isinstance(stored_password, str):
        return False
    if not password or not stored_password:
        return False

    password_bytes = password.encode('utf-8')
    if len(password_bytes) > 72:
        return False

    try:
        return bcrypt.checkpw(
            password_bytes,
            stored_password.encode('utf-8'),
        )
    except (ValueError, TypeError):
        return False
