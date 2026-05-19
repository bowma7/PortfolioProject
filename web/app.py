from flask import Flask, render_template, jsonify, request, redirect, url_for
from app.storage.init_db import initialize_database, reset_database
from app.storage.users import get_all_users, get_user, add_user, get_user_by_id
from app.storage.sessions import get_all_sessions, store_session, get_session
from app.storage.db_config import DATABASE_NAME
from app.auth import auth_factory
from app.sessions import session_factory
from app import config


app = Flask(__name__)


VALID_MODES = ["secure", "insecure", "worst_case"]


def password_exceeds_secure_limit(password: str) -> bool:
    if password is None:
        return False
    return len(password.encode("utf-8")) > 72


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        print("LOGIN POST RECEIVED")

        mode = request.form.get("mode")
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        session_duration = request.form.get("session_duration", "60")

        if mode not in VALID_MODES:
            return render_template("login.html", error="Invalid security mode")

        if not username:
            return render_template("login.html", error="Username is required")

        if not password:
            return render_template("login.html", error="Password is required")

        if mode == "secure" and password_exceeds_secure_limit(password):
            return render_template(
                "login.html",
                error="Secure mode passwords must be 72 bytes or fewer."
            )
        
        try:
            session_duration = int(session_duration)
            if session_duration <= 0 or session_duration > 1440:
                raise ValueError
        except ValueError:
            return render_template("login.html", error="Session duration must be between 1 and 1440 minutes")

        user = get_user(username)

        if user:
            stored_hash = user["password_hash"] if isinstance(user, dict) else user[2]

            if auth_factory.check_password(password, stored_hash, mode):
                user_id = user["id"] if isinstance(user, dict) else user[0]
                session_data = session_factory.create_session(user_id, mode, session_duration)

                if session_data:
                    store_session(
                        session_data["session_token"],
                        session_data["user_id"],
                        session_data["expires_at"]
                    )

                return redirect(url_for("dashboard", username=username))

        return render_template("login.html", error="Invalid username or password")

    return render_template("login.html")


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        mode = request.form.get("mode")
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if mode not in VALID_MODES:
            return render_template("register.html", error="Invalid security mode")

        if not username:
            return render_template("register.html", error="Username is required")

        if not password:
            return render_template("register.html", error="Password is required")

        if mode == "secure" and password_exceeds_secure_limit(password):
            return render_template(
                "register.html",
                error="Secure mode passwords must be 72 bytes or fewer."
            )

        hashed_password = auth_factory.hash_password(password, mode)
        success = add_user(username, hashed_password, mode)

        if success:
            return redirect(url_for("login"))

        return render_template("register.html", error="Username already exists")

    return render_template("register.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html", active_page="dashboard")


@app.route("/database")
def database():
    users = get_all_users()
    sessions = get_all_sessions()

    return render_template(
        "database.html",
        users=users,
        sessions=sessions,
        active_page="database"
    )


@app.route("/api/reset-database", methods=["POST"])
def api_reset_database():
    reset_database()
    return jsonify({"status": "database reset"})


@app.route("/api/users", methods=["GET"])
def api_get_users():
    print("USERS DB PATH:", DATABASE_NAME)
    mode = request.args.get("mode")

    users = get_all_users()

    if mode:
        users = [u for u in users if u["storage_mode"] == mode]

    return jsonify(users)


@app.route("/api/set-mode", methods=["POST"])
def set_mode():
    data = request.get_json(silent=True)

    if not data or "mode" not in data:
        return jsonify({"error": "Missing mode"}), 400

    mode = data["mode"]

    if mode not in VALID_MODES:
        return jsonify({"error": "Invalid mode"}), 400

    config.SECURITY_MODE = mode

    print("SECURITY MODE CHANGED TO:", config.SECURITY_MODE)

    return jsonify({
        "message": "Mode updated",
        "mode": config.SECURITY_MODE
    })


@app.route("/api/sessions", methods=["GET"])
def api_get_sessions():
    sessions = get_all_sessions()
    return jsonify(sessions)


@app.route("/api/hijack-session", methods=["POST"])
def hijack_session():
    data = request.get_json()
    token = data.get("token")

    if not token:
        return jsonify({"error": "Missing token"}), 400

    session = get_session(token)

    if not session:
        return jsonify({"error": "Invalid session"}), 404

    user_id = session["user_id"] if isinstance(session, dict) else session[1]
    user = get_user_by_id(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    username = user["username"] if isinstance(user, dict) else user[1]
    storage_mode = user["storage_mode"] if isinstance(user, dict) else None

    return jsonify({
        "message": "Session hijacked successfully",
        "user_id": user_id,
        "username": username,
        "storage_mode": storage_mode,
        "redirect_url": url_for("dashboard", username=username)
    })


@app.route("/api/cleanup-sessions", methods=["POST"])
def api_cleanup_sessions():
    mode = request.get_json(silent=True) or {}
    requested_mode = mode.get("mode", config.SECURITY_MODE)

    deleted_count = session_factory.cleanup_expired_sessions(requested_mode)

    return jsonify({
        "status": "ok",
        "deleted_count": deleted_count,
        "mode": requested_mode
    })

if __name__ == "__main__":
    initialize_database()
    app.run(host="0.0.0.0", port=5000, debug=True)