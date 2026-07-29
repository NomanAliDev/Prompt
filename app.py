"""
AI Prompt Generator - Flask Application Entry Point

Routes:
  GET  /                      -> Home page (generator)
  GET  /history                -> History page
  GET  /settings                -> Settings page
  GET  /api/categories          -> Category list for the dropdown
  POST /api/generate            -> Generate an optimized prompt
  GET  /api/history              -> List saved history (optional ?q= search)
  POST /api/history              -> Save a prompt to history
  DELETE /api/history/<id>        -> Delete a history item
  GET  /api/history/<id>/download -> Download a single history item as .txt
"""

import io
import sqlite3
from flask import Flask, render_template, request, jsonify, send_file, g

import config
from utils.helper import get_all_categories
from utils.formatter import build_optimized_prompt
from utils.validator import validate_prompt_request, validate_history_id

app = Flask(__name__)
app.config.from_object(config)


# ---------------------------------------------------------------------------
# Database helpers
# ---------------------------------------------------------------------------

def get_db():
    """Returns a SQLite connection stored on Flask's application context."""
    if "db" not in g:
        g.db = sqlite3.connect(config.DATABASE_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(exception=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Creates the history table if it doesn't already exist."""
    import os
    os.makedirs(config.DATABASE_DIR, exist_ok=True)
    conn = sqlite3.connect(config.DATABASE_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_input TEXT NOT NULL,
            category TEXT NOT NULL,
            prompt_text TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


# ---------------------------------------------------------------------------
# Page routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return render_template("index.html", category_groups=get_all_categories())


@app.route("/history")
def history_page():
    return render_template("history.html")


@app.route("/settings")
def settings_page():
    return render_template("settings.html")


# ---------------------------------------------------------------------------
# API routes
# ---------------------------------------------------------------------------

@app.route("/api/categories", methods=["GET"])
def api_categories():
    return jsonify({"success": True, "categories": get_all_categories()})


@app.route("/api/generate", methods=["POST"])
def api_generate():
    data = request.get_json(silent=True) or {}
    is_valid, error = validate_prompt_request(data)
    if not is_valid:
        return jsonify({"success": False, "error": error}), 400

    user_input = data.get("user_input").strip()
    category = data.get("category", "general").strip().lower()

    result = build_optimized_prompt(user_input, category)
    return jsonify({"success": True, "data": result})


@app.route("/api/history", methods=["GET"])
def api_history_list():
    query = (request.args.get("q") or "").strip()
    db = get_db()
    if query:
        rows = db.execute(
            """SELECT * FROM history
               WHERE user_input LIKE ? OR prompt_text LIKE ? OR category LIKE ?
               ORDER BY id DESC""",
            (f"%{query}%", f"%{query}%", f"%{query}%"),
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM history ORDER BY id DESC").fetchall()

    items = [dict(row) for row in rows]
    return jsonify({"success": True, "items": items})


@app.route("/api/history", methods=["POST"])
def api_history_save():
    data = request.get_json(silent=True) or {}
    user_input = (data.get("user_input") or "").strip()
    category = (data.get("category") or "general").strip().lower()
    prompt_text = (data.get("prompt_text") or "").strip()

    if not user_input or not prompt_text:
        return jsonify({"success": False, "error": "Nothing to save."}), 400

    from datetime import datetime
    created_at = datetime.utcnow().isoformat()

    db = get_db()
    cur = db.execute(
        "INSERT INTO history (user_input, category, prompt_text, created_at) VALUES (?, ?, ?, ?)",
        (user_input, category, prompt_text, created_at),
    )
    db.commit()
    return jsonify({"success": True, "id": cur.lastrowid})


@app.route("/api/history/<item_id>", methods=["DELETE"])
def api_history_delete(item_id):
    is_valid, error = validate_history_id(item_id)
    if not is_valid:
        return jsonify({"success": False, "error": error}), 400

    db = get_db()
    db.execute("DELETE FROM history WHERE id = ?", (item_id,))
    db.commit()
    return jsonify({"success": True})


@app.route("/api/history/<item_id>/download", methods=["GET"])
def api_history_download(item_id):
    is_valid, error = validate_history_id(item_id)
    if not is_valid:
        return jsonify({"success": False, "error": error}), 400

    db = get_db()
    row = db.execute("SELECT * FROM history WHERE id = ?", (item_id,)).fetchone()
    if row is None:
        return jsonify({"success": False, "error": "History item not found."}), 404

    buffer = io.BytesIO(row["prompt_text"].encode("utf-8"))
    buffer.seek(0)
    filename = f"prompt_{row['category']}_{row['id']}.txt"
    return send_file(buffer, as_attachment=True, download_name=filename, mimetype="text/plain")


if __name__ == "__main__":
    init_db()
    app.run(debug=config.DEBUG, host=config.HOST, port=config.PORT)
