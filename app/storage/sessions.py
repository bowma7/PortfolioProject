"""
SESSION STORAGE MODULE
-----------------------

Stores active sessions in database.

This allows:
- Session persistence
- Session invalidation
- Demonstration of hijacking

TEAM TASKS:
1. --

Database Table Expected Structure:
    sessions(
    id INTEGER PRIMARY KEY,
    user_id INTEGER,          -- references users.id
    session_token TEXT UNIQUE,
    expires_at DATETIME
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

def store_session(token: str, user_id: int, expires_at):
    """
    Save a new session into the database.
    """
    # 1. Open SQLite connection
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()
    
    # 2. Insert session record into sessions table
    cursor.execute(
        "INSERT INTO sessions (user_id, session_token, expires_at) VALUES (?, ?, ?)",
        (user_id, token, expires_at)
    )
    # 3. Commit changes
    connection.commit()
    
    # 4. Close connection
    connection.close()
    
    # TODO: Connect to database
    # TODO: Insert session (token, user_id, expires_at)
    # TODO: Commit changes
    # TODO: Close connection
    
def get_session(token: str):
    """
    Retrieve a session by token.

    Returns:
        tuple: (id, user_id, token, expires_at) or None if not found

    Steps:
    1. Open SQLite connection
    2. Query sessions table for token
    3. Close connection
    """
    # TODO: Connect to database
    # TODO: Fetch session record by token
    # TODO: Close connection
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id, user_id, session_token, expires_at FROM sessions WHERE session_token = ?",
            (token,)
        )
        return cursor.fetchone()
    finally:
        connection.close()


def delete_session(token: str):
    """
    Remove session from the database using its token.
    """
    # 1. Open SQLite connection
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()
    
    # 2. Delete session record by token
    cursor.execute(
        "DELETE FROM sessions WHERE session_token = ?",
        (token,)
    )
    # 3. Commit changes
    connection.commit()
    
    # 4. Close connection
    connection.close()
    
    # TODO: Connect to database
    # TODO: Delete session record by token
    # TODO: Commit changes
    # TODO: Close connection

def cleanup_expired_sessions():
    # TODO: Make logic for cleaning up sessions
    
    connection = None

    try:
        # 1. Open SQLite connection
        connection = sqlite3.connect(DATABASE_NAME)
        cursor = connection.cursor()

        # 2. Delete sessions where expires_at already passed. Specifically leave the bad security examples in the database for demonstation.
        cursor.execute("DELETE FROM sessions WHERE expires_at !='Never' AND expires_at < datetime('now')")

        # 3. Commit changes. Also return count for GUI message.
        deleted_count = cursor.rowcount
        connection.commit()
        return deleted_count

    except sqlite3.Error as e:
        print(f"[SESSION CLEANUP ERROR] {e}")

    finally:
        # 4. Close connection
        if connection:
            connection.close()


def get_all_sessions():

    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM sessions")
    rows = cursor.fetchall()

    connection.close()

    return [dict(row) for row in rows]
