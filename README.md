# Secure Auth Demo Project

A Dockerized Python demonstration of **secure vs insecure authentication and session management**, featuring a **Flask-based browser GUI** for visual interaction and collaboration.

The project is designed to:

- Demonstrate authentication vulnerabilities vs best practices
- Show session management differences (secure vs insecure)
- Provide a visual web interface for demonstration
- Allow teammates to run everything with a single Docker command
- Avoid manual dependency installation

---

## Architecture Overview

The project is separated into three main layers:

### 1. Backend Logic (`app/`)
Contains all authentication, session management, and storage logic.

This is where:
- Password hashing happens
- Secure vs insecure logic is implemented
- Sessions are created and validated
- Database interactions occur

The backend is framework-independent and can be used by:
- The CLI (`main.py`)
- The Flask web interface

---

### 2. Web GUI (`web/`)
The GUI is built using **Flask** and runs inside Docker.

Flask:
- Renders HTML pages in the browser
- Accepts user input (login, register, etc.)
- Calls backend modules in `app/`

The browser acts as the visual interface, avoiding OS-level GUI complications inside Docker.

---

### 3. Infrastructure (Docker)

Docker:
- Handles dependency installation
- Creates a consistent development environment
- Exposes port 5000
- Allows collaborators to run the project with one command

No local Python installation is required.

---

## Project Structure

```
project-root/
│
├── app/
│   ├── main.py                # Optional CLI entry point 
│   ├── config.py              # Global configuration 
│   │
│   ├── auth/
│   │   ├── auth_insecure.py   # Demonstrates weak practices 
│   │   ├── auth_secure.py     # Secure password handling using bcrypt 
│   │   ├── auth_factory.py    # Selects correct auth implementation based on active mode
│   │
│   ├── sessions/
│   │   ├── session_insecure.py   # Predictable session tokens 
│   │   ├── session_secure.py     # Secure sessions 
│   │   ├── session_factory.py    # Selects correct session implementation based on active mode
│   │
│   ├── storage/
│   │   ├── users.py           # User database operations 
│   │   ├── sessions.py        # Session persistence 
│   
│
├── web/
│   ├── app.py                 # Flask server (routes, connects UI to backend logic)
│   ├── templates/
│   │   ├── index.html         # Landing page 
│   │   ├── login.html         # Login form 
│   │   ├── register.html      # User registration form 
│   │   ├── dashboard.html     # Authenticated user view 
│   │   ├── database.html      # Database Inspector 
│   └── static/                # CSS / JS assets
│
├── Dockerfile                 
├── docker-compose.yml         
├── requirements.txt           
└── README.md                  
```

---

## Prerequisites

- Git
- Docker Desktop (Windows, macOS, or Linux)

No local Python installation is required.

---

##  Before You Start

This project uses Docker.

 **Make sure Docker Desktop is open and running before executing any commands.**

If it's not running, the project will not start.

---

## Getting Started

### First-Time Setup

1. Clone the repository:

```
git clone <repo-url>
```

2. Navigate into the project directory:

```
cd project-root
```

3. Build and start the application:

```
docker compose up --build
```

Docker will:
- Build the Python image
- Install dependencies
- Start the Flask web server
- Expose port 5000

---

## Accessing the GUI

Once the container is running, open your browser and navigate to:

```
http://localhost:5000
```

You should see the Secure Auth Demo homepage.

If you see Flask server logs and HTTP 200 responses in the terminal, everything is working correctly.

---

## Updating Your Local Copy

If you already cloned the project:

```
cd project-root
git fetch origin
git pull origin main
docker compose up --build
```

This ensures you are running the latest version.

---


## Development Workflow

- Modify backend logic in `app/`
- Modify UI in `web/templates/`
- Restart container if needed:

```
docker compose down
docker compose up --build
```

Because of Docker volume mounting, most changes auto-refresh during development.

---

## Design Goals

- Demonstrate secure vs insecure authentication patterns
- Show how poor password constraints can introduce risk
- Provide a visual interface for demonstration

---

## Current Features

- Secure / Insecure / Worst-Case authentication modes (toggleable in UI)
- bcrypt password hashing (secure mode)
- MD5 hashing (insecure mode)
- Plaintext password storage (worst-case mode)
- Real-time Database Inspector (view users + sessions)
- Session management:
  - Secure tokens (random, expiring)
  - Predictable tokens (insecure mode)
  - No expiration (worst-case behavior)
- Session expiration + cleanup (manual trigger in Dev Tools)
- Configurable session timeout (GUI-controlled)
- Demonstration of session hijacking via GUI
- Interactive Dev Tools sidebar for:
  - Mode switching
  - Database reset
  - Session cleanup
  - Session timeout configuration
- Dashboard view for authenticated users

---
## What This Demo Shows

This application allows users to directly observe how different security decisions impact:

- Password storage (plaintext vs MD5 vs bcrypt)
- Session token predictability
- Session expiration behavior
- Vulnerabilities such as session hijacking

The built-in Database Inspector exposes internal state for educational purposes, making security differences visible in real time.

---

## How to Use the Demo

>  **Before you start:** Make sure Docker Desktop is running.  
> If Docker is not running, the application will fail to start.

1. Build and start the application:

    ``` docker compose up --build ```

2. Open your browser and navigate to:

    http://localhost:5000

3. Use the **Dev Tools panel (right side)** to:
   - Switch between security modes
   - Reset the database
   - Configure session timeout
   - Clean up expired sessions
   >  Tip: Use a short session timeout when registering user (ex: 1–2 minutes) to easily observe session expiration behavior.

4. Register a new user

5. Log in and observe:
   - Password hashing differences
   - Session token behavior
   

6. Open the **Database Inspector** to:
   - View stored credentials
   - Compare storage across modes

7. Try the **Hijack button** to simulate session attacks

---

###  When Finished

To stop the application and clean up containers, run:

   ``` docker compose down ```



---

## ⚠️ Disclaimer

This project intentionally includes insecure implementations for educational purposes.

- Weak hashing (MD5) and plaintext storage are included to demonstrate vulnerabilities
- The Database Inspector exposes internal data and would never exist in a real application

---

## Future Improvements

- Enhanced session hijacking demonstrations
- Optional token-based login simulation
- Additional OWASP vulnerability demos (e.g., input validation, injection)
- Improved visualization of security risks

---

## Tech Stack

- Python
- Flask
- SQLite
- bcrypt
- Docker
- HTML / CSS / JavaScript

