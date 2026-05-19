import os

DATABASE_NAME = "/app/data/users.db"

os.makedirs(os.path.dirname(DATABASE_NAME), exist_ok=True)