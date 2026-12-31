# The 12:00 Time Capsule

A midnight New Year 2027 friendship surprise featuring a server-validated `Asia/Kolkata` (IST) countdown, cinematic midnight envelope reveal with fireworks, an interactive Friendship Constellation, Polaroid photo gallery, handwritten personal letters, and a Wish Star section.

---

## Project Structure

- **Live full-stack runtime (port 3000)**:
  - `server.ts` — Express REST API with built-in Node SQLite (`database.db`), `Asia/Kolkata` unlock gating, secure host passcode authentication, and safe photo uploads stored in `uploads/`.
  - `src/` — React + Vite + Tailwind CSS frontend.
- **Standalone Python Flask backend**:
  - `backend-flask/app.py` — Flask REST API implementing the same endpoints and pre-midnight lock.
  - `backend-flask/models.py` — SQLite schema (`database.db`), parameterized queries, and `ZoneInfo("Asia/Kolkata")` validation.
  - `backend-flask/requirements.txt` — Python dependencies (`Flask`, `flask-cors`, `tzdata`, `gunicorn`).

---

## 1. Quick Start on Windows PowerShell

### Run the Live App (Node.js + Vite + SQLite)

```powershell
# 1. Install dependencies
npm install

# 2. (Optional) Set a host passcode before starting
$env:ADMIN_PASSCODE = "your-private-passcode"

# 3. Start the full-stack app (http://localhost:3000)
npm run dev
```

### Run the Standalone Python Flask Backend (Optional)

```powershell
cd backend-flask
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:ADMIN_PASSCODE = "your-private-passcode"
python app.py
```

The Flask API listens on `http://localhost:5000` and creates `backend-flask/database.db` automatically.

---

## 2. Adding Photographs & Personalizing Friends

The easiest way requires **zero code edits**:

1. Click **Host Access** in the top-right corner (or footer).
2. If `ADMIN_PASSCODE` is not set yet, create your one-time host passcode in the setup form.
3. Inside the Host Panel you can:
   - **Preview Midnight Unlock** — test the glowing envelope opening, fireworks, constellation, and letters *before* midnight IST without unlocking the public site for visitors.
   - **Add / Edit / Delete Friends** — update names, star coordinates `(X, Y)`, Polaroid captions, personal quotes, warm greetings, full handwritten letters, and 2027 wishes.
   - **Upload Real Photographs** — pick any JPEG, PNG, or WebP photo (up to 4 MB). It is safely stored in `uploads/` and wired to the friend's Polaroid frame automatically.
   - **Edit the Central New Year Wish & Unlock Time** — customize the main letter and reset back to `2027-01-01T00:00:00+05:30` whenever ready.

---

## 3. Privacy & Midnight Unlock Guarantee

- The target unlock time (`January 1, 2027, 12:00 AM IST`) is strictly validated on the **server clock** using `Asia/Kolkata`.
- Changing a visitor's phone or laptop clock will **not** unlock the surprise early.
- Before midnight IST, public routes (`/api/capsule`, `/api/friends`, `/api/friends/:id`) never return personalized letters, quotes, or the main New Year wish.

---

## 4. Production Build & Public URL Sharing

```powershell
npm run build
npm start
```

Before sharing the link on WhatsApp or Instagram:

1. Set a strong `ADMIN_PASSCODE` environment variable in your host's Secrets / Environment settings (or claim one inside **Host Access**).
2. Verify the unlock timestamp reads `2027-01-01T00:00:00+05:30`.
3. For the Flask backend, deploy `backend-flask/` with Gunicorn (`gunicorn app:app --bind 0.0.0.0:$PORT`) on Render, Railway, or Fly.io and set `ALLOWED_ORIGINS` to your frontend domain.
