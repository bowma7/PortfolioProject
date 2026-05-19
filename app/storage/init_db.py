"""
DATABASE INITIALIZATION MODULE

Purpose:
Create required database tables for the Secure Auth Demo project.

This file ensures:
- Database exists
- Users table exists
- Sessions table exists
- Safe to run multiple times
"""

import sqlite3
from app.storage.db_config import DATABASE_NAME


def initialize_database():
    """
    Initialize the database with necessary tables:
    1. users       - stores user credentials
    2. sessions    - stores active sessions

    Steps:
    - Connect to database
    - Create tables if they don't exist
    - Commit changes
    - Close connection
    """

    # Connect to SQLite database
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    # Create users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            storage_mode TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    # Create sessions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            session_token TEXT UNIQUE NOT NULL,
            expires_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)

    # Commit changes
    connection.commit()

    # Close connection
    connection.close()

     # Preload dummy users on init
    preload_dummy_users()

def preload_dummy_users():
    """
    Insert 2 dummy users into the users table.

    - No sessions are created
    - Passwords can be placeholders like "password123" (hashed later in auth)
    """
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    # Dummy users data
    dummy_users = [
        ("Alice_Example", "password123", "worst_case"),  # Team can implement hashing in auth_insecure.py
        ("Bob_Example", "5d41402abc4b2a76b9719d911017c592", "insecure"),
        ("John_Example", "$2b$12$KIXQ4v1r1HqJz5r5k9u8uO8YqP0uF3yYzG6x9JQw2Kk6Gk7k7k7kK", "secure")
    ]

    for username, password, mode in dummy_users:
        try:
            cursor.execute(
                "INSERT INTO users (username, password_hash, storage_mode) VALUES (?, ?, ?)",
                (username, password, mode)
            )
        except sqlite3.IntegrityError:
            # User already exists, skip
            pass

    connection.commit()
    connection.close()


def reset_database():
    """
    Drop all tables and recreate them.
    Preloads dummy users after reset.

    Can be used for testing/demo purposes.
    """
    connection = sqlite3.connect(DATABASE_NAME)
    cursor = connection.cursor()

    # Drop tables if they exist
    cursor.execute("DROP TABLE IF EXISTS sessions")
    cursor.execute("DROP TABLE IF EXISTS users")

    connection.commit()
    connection.close()
    
    print("RESET DATABASE CALLED")
    print("DB PATH:", DATABASE_NAME)
    # Re-initialize tables and preload dummy users
    initialize_database()


if __name__ == "__main__":
    initialize_database()
    print("Database initialized successfully with users and sessions tables.")