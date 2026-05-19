"""
USER STORAGE MODULE
-------------------

This module handles interaction with the database.

We will use SQLite.

TEAM TASKS:
1. Implement CRUD operations

Database Table Expected Structure:
    users(
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password_hash TEXT,
        storage_mode TEXT
    )

Usage Pattern for any function accessing the database:

    # open database connection
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    # function logic here
    # e.g., INSERT, SELECT, UPDATE, DELETE

    # commit changes if modifying data
    connection.commit()

    # close connection
    connection.close()
"""

import sqlite3
from app.storage.db_config import DATABASE_NAME

# NOTE FROM MICHAEL: Cross-file follow-up (not changed here by request):
# 1) app/storage/init_db.py uses `DEFAULT NOW` for `created_at`; switch to
#    `DEFAULT CURRENT_TIMESTAMP` for SQLite compatibility.
# 2) sessions schema/docs naming is inconsistent (`session_id` vs `session_token`).
#    Pick one name and use it everywhere. 
# 3) Dummy users are inserted with plaintext into `password_hash`; either hash
#    those values or make insecure mode naming explicit. 

# NOTE FROM Kristian:
# 1)***Fixed***
# 2)***Fixed***
# 3) Revised Schema to show which version the users auth credentials are stored as.


def add_user(username: str, password_hash, storage_mode):
    """
    Insert new user into database.
    Steps:

    1. Accept an already-hashed password from the auth layer
    2. Open SQLite connection
    3. Insert into users table
    4. Commit changes
    5. Handle duplicate username error

    Database Table Expected Structure:
    users(
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password_hash TEXT,
        storage_mode TEXT
    )


    """
    
    print("DATABASE PATH:", DATABASE_NAME)
    print("REGISTER MODE:", storage_mode)
    print("HASHED PASSWORD:", password_hash)

    if not username or not str(username).strip():
        return False
    if not password_hash or not str(password_hash).strip():
        return False

    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (username, password_hash, storage_mode) VALUES (?, ?, ?)",
            (username, password_hash, storage_mode),
        )
        connection.commit()
        return True
    except sqlite3.IntegrityError:
        # Username already exists due to UNIQUE constraint.
        return False
    finally:
        connection.close()


def get_user(username: str):
    """
    Retrieve a user record by username.

    Returns:
        tuple: (id, username, password_hash) or None if not found
    """
    if not username or not str(username).strip():
        return None

    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id, username, password_hash FROM users WHERE username = ?",
            (username,),
        )
        return cursor.fetchone()
    finally:
        connection.close()

def get_user_by_id(user_id: int):
    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id, username, password_hash, storage_mode, created_at FROM users WHERE id = ?",
            (user_id,)
        )
        row = cursor.fetchone()
        return dict(row) if row else None
    finally:
        connection.close()


def update_user(username: str, new_password_hash):
    """
    Update a user's password in the database.

    Steps for implementation:

    1. Accept an already-hashed password from the auth layer
    2. Open SQLite connection
    3. Update the users table for the given username
    4. Commit changes
    5. Handle case where username does not exist
    6. Close connection
    """
    if not username or not str(username).strip():
        return False
    if not new_password_hash or not str(new_password_hash).strip():
        return False

    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    try:
        cursor.execute(
            "UPDATE users SET password_hash = ? WHERE username = ?",
            (new_password_hash, username),
        )
        connection.commit()
        return cursor.rowcount > 0
    finally:
        connection.close()


def delete_user(username: str):
    """
    Delete a user from the database.

    Steps for implementation:

    1. Open SQLite connection
    2. Delete user from users table by username
    3. Commit changes
    4. Handle case where username does not exist
    5. Close connection
    """
    if not username or not str(username).strip():
        return False

    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM users WHERE username = ?",
            (username,),
        )
        connection.commit()
        return cursor.rowcount > 0
    finally:
        connection.close()

def get_all_users():

    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("SELECT id, username, password_hash, storage_mode FROM users")
    rows = cursor.fetchall()

    connection.close()

    return [dict(row) for row in rows]

  