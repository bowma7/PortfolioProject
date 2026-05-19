# Helper Function for selection of proper password check & hashing.

from app.auth import auth_insecure
from app.auth import auth_secure  

def hash_password(password: str, mode: str):
    if mode == "worst_case":
        return auth_insecure.hash_password_plaintext(password)
    elif mode == "insecure":
        return auth_insecure.hash_password_md5(password)
    elif mode == "secure":
        return auth_secure.hash_password(password)
    else:
        raise ValueError("Invalid security mode")

def check_password(password: str, stored_hash: str, mode: str):

    if mode == "worst_case":
        return password == stored_hash

    elif mode == "insecure":
        return auth_insecure.check_password(password, stored_hash)

    elif mode == "secure":
        return auth_secure.check_password(password, stored_hash)

    else:
        return False