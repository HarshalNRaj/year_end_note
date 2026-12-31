"""Standalone Python Flask REST API for The 12:00 Time Capsule.

Enforces server-side Asia/Kolkata midnight unlock validation and never exposes
personalized letters before January 1, 2027, 12:00 AM IST.
"""

from __future__ import annotations

import hmac
import os
import re
from functools import wraps
from typing import Any, Callable

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from models import (
    DEFAULT_MAIN_WISH,
    DEFAULT_UNLOCK_ISO,
    get_connection,
    get_setting,
    init_db,
    is_unlocked_ist,
    list_friends,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
    if origin.strip()
]

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ALLOWED_ORIGINS}})

init_db()


def _is_valid_admin() -> bool:
    configured = os.environ.get("ADMIN_PASSCODE", "").strip()
    if not configured:
        return False
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return False
    candidate = header[7:].strip()
    return hmac.compare_digest(candidate, configured)


def require_admin(fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        if not _is_valid_admin():
            return jsonify({"error": "Host authentication required."}), 401
        return fn(*args, **kwargs)

    return wrapper


def _slugify(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40]
    return base or "friend"


def _format_ist(dt: Any) -> str:
    return dt.strftime("%d %b %Y, %I:%M:%S %p IST")


@app.route("/uploads/<path:filename>", methods=["GET"])
def serve_upload(filename: str) -> Any:
    safe_name = os.path.basename(filename)
    if not re.fullmatch(r"[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)", safe_name):
        return jsonify({"error": "Invalid filename."}), 400
    return send_from_directory(UPLOADS_DIR, safe_name)


@app.route("/api/status", methods=["GET"])
def api_status() -> Any:
    unlocked, now_ist, unlock_ist = is_unlocked_ist()
    with get_connection() as conn:
        total = conn.execute("SELECT COUNT(*) FROM friends").fetchone()[0]

    return jsonify(
        {
            "unlocked": unlocked,
            "timezone": "Asia/Kolkata",
            "serverNowMs": int(now_ist.timestamp() * 1000),
            "serverNowIst": _format_ist(now_ist),
            "unlockEpochMs": int(unlock_ist.timestamp() * 1000),
            "unlockIso": get_setting("unlock_iso", DEFAULT_UNLOCK_ISO),
            "unlockIst": _format_ist(unlock_ist),
            "totalFriends": total,
            "capsuleTitle": get_setting("capsule_title", "The 12:00 Time Capsule"),
        }
    )


@app.route("/api/capsule", methods=["GET"])
def api_capsule() -> Any:
    unlocked, now_ist, unlock_ist = is_unlocked_ist()
    preview = request.args.get("preview") == "1" and _is_valid_admin()

    if not unlocked and not preview:
        with get_connection() as conn:
            total = conn.execute("SELECT COUNT(*) FROM friends").fetchone()[0]
        return jsonify(
            {
                "unlocked": False,
                "preview": False,
                "timezone": "Asia/Kolkata",
                "serverNowMs": int(now_ist.timestamp() * 1000),
                "unlockEpochMs": int(unlock_ist.timestamp() * 1000),
                "unlockIso": get_setting("unlock_iso", DEFAULT_UNLOCK_ISO),
                "totalFriends": total,
                "capsuleTitle": get_setting("capsule_title", "The 12:00 Time Capsule"),
                "mainWish": None,
                "senderSignature": None,
                "friends": [],
            }
        )

    friends = list_friends()
    return jsonify(
        {
            "unlocked": True,
            "preview": (not unlocked) and preview,
            "timezone": "Asia/Kolkata",
            "serverNowMs": int(now_ist.timestamp() * 1000),
            "unlockEpochMs": int(unlock_ist.timestamp() * 1000),
            "unlockIso": get_setting("unlock_iso", DEFAULT_UNLOCK_ISO),
            "totalFriends": len(friends),
            "capsuleTitle": get_setting("capsule_title", "The 12:00 Time Capsule"),
            "mainWish": get_setting("main_wish", DEFAULT_MAIN_WISH),
            "senderSignature": get_setting("sender_signature", "Your friend"),
            "friends": friends,
        }
    )


@app.route("/api/friends", methods=["GET"])
def api_friends() -> Any:
    unlocked, now_ist, unlock_ist = is_unlocked_ist()
    preview = request.args.get("preview") == "1" and _is_valid_admin()
    if not unlocked and not preview:
        return (
            jsonify(
                {
                    "error": "The 12:00 Time Capsule is still sealed until January 1, 2027, 12:00 AM IST.",
                    "unlocked": False,
                    "unlockEpochMs": int(unlock_ist.timestamp() * 1000),
                    "serverNowMs": int(now_ist.timestamp() * 1000),
                }
            ),
            403,
        )
    return jsonify({"friends": list_friends()})


@app.route("/api/friends/<identifier>", methods=["GET"])
def api_friend_detail(identifier: str) -> Any:
    unlocked, _, _ = is_unlocked_ist()
    preview = request.args.get("preview") == "1" and _is_valid_admin()
    if not unlocked and not preview:
        return jsonify({"error": "Letters remain sealed until midnight IST.", "unlocked": False}), 403

    with get_connection() as conn:
        if identifier.isdigit():
            row = conn.execute(
                """
                SELECT id, slug, name, star_x, star_y, star_size, photo_url,
                       polaroid_caption, greeting, quote, letter, wish, sort_order
                FROM friends WHERE id = ?
                """,
                (int(identifier),),
            ).fetchone()
        else:
            row = conn.execute(
                """
                SELECT id, slug, name, star_x, star_y, star_size, photo_url,
                       polaroid_caption, greeting, quote, letter, wish, sort_order
                FROM friends WHERE slug = ?
                """,
                (identifier,),
            ).fetchone()

    if not row:
        return jsonify({"error": "Friend not found."}), 404
    return jsonify({"friend": dict(row)})


@app.route("/api/admin/friends", methods=["POST"])
@require_admin
def admin_create_friend() -> Any:
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()[:80]
    if not name:
        return jsonify({"error": "Friend name is required."}), 400

    base_slug = _slugify(name)
    slug = base_slug
    counter = 1
    with get_connection() as conn:
        while conn.execute("SELECT 1 FROM friends WHERE slug = ?", (slug,)).fetchone():
            counter += 1
            slug = f"{base_slug}-{counter}"

        max_sort = conn.execute("SELECT COALESCE(MAX(sort_order), 0) FROM friends").fetchone()[0]
        cursor = conn.execute(
            """
            INSERT INTO friends
            (slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                name,
                max(8.0, min(92.0, float(payload.get("star_x", 50)))),
                max(12.0, min(84.0, float(payload.get("star_y", 50)))),
                max(0.7, min(1.8, float(payload.get("star_size", 1.15)))),
                str(payload.get("photo_url", "")).strip(),
                str(payload.get("polaroid_caption", "A special person in my 2026.")).strip()[:120],
                str(payload.get("greeting", f"Dear {name},")).strip()[:120],
                str(payload.get("quote", "")).strip()[:320],
                str(payload.get("letter", "")).strip()[:8000],
                str(payload.get("wish", "")).strip()[:400],
                max_sort + 1,
            ),
        )
        conn.commit()
        created = conn.execute("SELECT * FROM friends WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return jsonify({"friend": dict(created)}), 201


@app.route("/api/admin/friends/<int:friend_id>", methods=["DELETE"])
@require_admin
def admin_delete_friend(friend_id: int) -> Any:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM friends WHERE id = ?", (friend_id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Friend not found."}), 404
    return jsonify({"ok": True})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
