"""
INSECURE AUTHENTICATION MODULE
-------------------------------

This module intentionally demonstrates BAD security practices.

VULNERABILITIES SHOWN:
- Plaintext password storage
- Weak hashing (MD5)
- No salting
- Fast hash (easy to brute-force)

"""
import hashlib

# Optional: Plaintext storage (worst possible practice)
def hash_password_plaintext(password: str) -> str:
    """
    Returns the password exactly as given.

    Extremely insecure.
    """
    return password


def hash_password_md5(password: str) -> bytes:
    """
    Implement a deliberately insecure password hashing function.

    Steps:

    1. Take the password string.
    2. Convert it to bytes using .encode("utf-8")
    3. Hash it using hashlib.md5()  ← intentionally weak
    4. Return the hexadecimal digest string.

    Example:
        password = "password123"
        return something like:
        "482c811da5d5b4bc6d497ffa98491e38"

    Why this is insecure:
    - MD5 is cryptographically broken
    - No salt → identical passwords produce identical hashes
    - Fast hashing → easy to brute-force

    Deliverable:
    Return a string representing the weak hash.
    """

    # Step 1 – Convert password to bytes
    password_bytes = password.encode("utf-8")
   
   
    # Step 2 – Use a weak hashing algorithm MD5 
    hashed_hex = hashlib.md5(password_bytes).hexdigest()

    # Step 3 – return the hex digest
    return hashed_hex

def check_password(password: str, stored_hash: str) -> bool:
    """
    Compare a user-entered password to a stored weak hash.

    Steps:
    1. Hash the input_password using the SAME weak method.
    2. Compare the newly generated hash to stored_hash.
    3. Return True if they match, otherwise False.

    Security Problems:
    - Timing attack vulnerability
    - Weak hashing
    - No salting
    """
    # Hash the input_password using the same weak method 
    computed_hash = hash_password_md5(password)
    # Direct comparison
    if computed_hash == stored_hash:
        print("LOGIN SUCCESS -  PASSWORD:", computed_hash)
        return True
    else:
        return False
    
    # TODO: Reuse hash_password() to hash the input
    # TODO: Directly compare the hashes (intentionally insecure)
    # TODO: Return true or false
    
