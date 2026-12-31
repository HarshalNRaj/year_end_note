"""SQLite database models and Asia/Kolkata timezone helpers for The 12:00 Time Capsule."""

from __future__ import annotations

import os
import sqlite3
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")
DEFAULT_UNLOCK_ISO = "2027-01-01T00:00:00+05:30"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "database.db")

DEFAULT_MAIN_WISH = """To my favourite people,

As we step into 2027, I just want to take a moment to appreciate each one of you.

Life gets busy, days pass quickly, and sometimes we forget to tell the people around us how much they mean to us.

But before another year begins, I want you to know that having you as a part of my journey made 2026 a little more beautiful.

Thank you for the random conversations, the laughter, the silly moments, the unforgettable memories and even the little things that might have seemed ordinary at the time.

I don't know what 2027 has planned for any of us, but I genuinely hope it brings you happiness that stays, opportunities that excite you, success that makes you proud, peace when life gets overwhelming, and people who appreciate you just as much as you deserve.

May you achieve the things you've been silently wishing for. May you find courage in difficult moments, reasons to smile on ordinary days, and countless beautiful memories along the way.

No matter where life takes us, I hope we continue to have reasons to look back and smile.

Here's to another year of growing, laughing, making memories and being there for one another.

Happy New Year 2027!

With lots of love,
Your friend ❤️"""


SEED_FRIENDS: list[dict[str, Any]] = [
    {
        "slug": "aarav",
        "name": "Aarav",
        "star_x": 19,
        "star_y": 34,
        "star_size": 1.15,
        "photo_url": "/uploads/aarav.jpg",
        "polaroid_caption": "A special person in my 2026.",
        "greeting": "Dear Aarav,",
        "quote": "Some people make your world brighter without even trying.",
        "letter": "Replace this placeholder with your own heartfelt letter for Aarav.",
        "wish": "May 2027 bring you bold opportunities, steady peace, and proud milestones.",
        "sort_order": 1,
    },
    {
        "slug": "ananya",
        "name": "Ananya",
        "star_x": 34,
        "star_y": 22,
        "star_size": 1.25,
        "photo_url": "/uploads/ananya.jpg",
        "polaroid_caption": "A special person in my 2026.",
        "greeting": "Dear Ananya,",
        "quote": "Some friendships are life’s unexpected little gifts.",
        "letter": "Replace this placeholder with your own heartfelt letter for Ananya.",
        "wish": "May 2027 surround you with warmth, exciting wins, and gentle mornings.",
        "sort_order": 2,
    },
]


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS friends (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                star_x REAL NOT NULL DEFAULT 50,
                star_y REAL NOT NULL DEFAULT 50,
                star_size REAL NOT NULL DEFAULT 1.1,
                photo_url TEXT NOT NULL DEFAULT '',
                polaroid_caption TEXT NOT NULL DEFAULT 'A special person in my 2026.',
                greeting TEXT NOT NULL DEFAULT '',
                quote TEXT NOT NULL DEFAULT '',
                letter TEXT NOT NULL DEFAULT '',
                wish TEXT NOT NULL DEFAULT '',
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
            """
        )

        conn.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('unlock_iso', ?)",
            (DEFAULT_UNLOCK_ISO,),
        )
        conn.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('main_wish', ?)",
            (DEFAULT_MAIN_WISH,),
        )
        conn.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('sender_signature', 'Your friend')"
        )
        conn.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('capsule_title', 'The 12:00 Time Capsule')"
        )

        existing_count = conn.execute("SELECT COUNT(*) FROM friends").fetchone()[0]
        if existing_count == 0:
            for item in SEED_FRIENDS:
                conn.execute(
                    """
                    INSERT INTO friends
                    (slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["slug"],
                        item["name"],
                        item["star_x"],
                        item["star_y"],
                        item["star_size"],
                        item["photo_url"],
                        item["polaroid_caption"],
                        item["greeting"],
                        item["quote"],
                        item["letter"],
                        item["wish"],
                        item["sort_order"],
                    ),
                )
        conn.commit()


def get_setting(key: str, fallback: str = "") -> str:
    with get_connection() as conn:
        row = conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else fallback


def get_unlock_datetime_ist() -> datetime:
    iso = get_setting("unlock_iso", DEFAULT_UNLOCK_ISO)
    try:
        dt = datetime.fromisoformat(iso)
        return dt.astimezone(IST) if dt.tzinfo else dt.replace(tzinfo=IST)
    except ValueError:
        return datetime.fromisoformat(DEFAULT_UNLOCK_ISO).astimezone(IST)


def is_unlocked_ist() -> tuple[bool, datetime, datetime]:
    now_ist = datetime.now(IST)
    unlock_ist = get_unlock_datetime_ist()
    return now_ist >= unlock_ist, now_ist, unlock_ist


def list_friends() -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, slug, name, star_x, star_y, star_size, photo_url,
                   polaroid_caption, greeting, quote, letter, wish, sort_order
            FROM friends
            ORDER BY sort_order ASC, id ASC
            """
        ).fetchall()
        return [dict(row) for row in rows]
