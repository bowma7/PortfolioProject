"""
CONFIGURATION FILE
------------------

This file controls global project behavior.

Right now we only toggle between:
    - Secure authentication mode
    - Insecure authentication mode

Later this could include:
    - Database file path
    - Debug settings
    - Password policy configuration
"""

# TODO:
# Update automatically based on UI selection
SECURITY_MODE = "worst_case"