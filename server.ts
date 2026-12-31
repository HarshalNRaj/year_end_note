import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Target unlock: January 1, 2027, 12:00 AM IST (Asia/Kolkata, UTC+05:30)
const DEFAULT_UNLOCK_ISO = '2027-01-01T00:00:00+05:30';
const TIMEZONE_LABEL = 'Asia/Kolkata';
// Set to false before sharing so the capsule stays locked until midnight IST
const OPEN_FOR_PREVIEW = false;

const DB_PATH = path.resolve(__dirname, 'database.db');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// SQLite Database Setup (using Node built-in node:sqlite DatabaseSync)
// ---------------------------------------------------------------------------
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    star_x REAL NOT NULL DEFAULT 50,
    star_y REAL NOT NULL DEFAULT 50,
    star_size REAL NOT NULL DEFAULT 1,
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

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
`);

// Seed settings & initial friends only if table is empty
const DEFAULT_MAIN_WISH = `Dear Amrutha,

You were the very first person I met after joining college — and I still feel lucky that my new beginning started with someone as kind and genuine as you.

What I admire most is the way you always encourage me and fill the hard days with positive thoughts. Somehow, your words always make things feel lighter and remind me not to give up.

Thank you for being such a genuinely good soul. I hope 2027 gives back every bit of the warmth, peace, and happiness you so effortlessly give to everyone around you.

Happy New Year 2027!

Always grateful for you ❤️

— From Harshal N Raj`;

function getSetting(key: string, fallback = ''): string {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row ? row.value : fallback;
}

function setSetting(key: string, value: string): void {
  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  ).run(key, value);
}

if (!getSetting('unlock_iso')) {
  setSetting('unlock_iso', DEFAULT_UNLOCK_ISO);
}
const storedMainWish = getSetting('main_wish');
if (
  !storedMainWish ||
  storedMainWish.startsWith('To my favourite people,') ||
  storedMainWish.startsWith('To someone genuinely unforgettable,') ||
  storedMainWish.startsWith('Dear You,') ||
  !storedMainWish.includes('Harshal N Raj')
) {
  setSetting('main_wish', DEFAULT_MAIN_WISH);
}
if (!getSetting('capsule_title')) {
  setSetting('capsule_title', 'The 12:00 Time Capsule');
}
if (
  !getSetting('sender_signature') ||
  getSetting('sender_signature') === 'Your friend' ||
  getSetting('sender_signature') === 'From Harshal'
) {
  setSetting('sender_signature', 'From Harshal N Raj');
}

interface SeedFriend {
  slug: string;
  name: string;
  star_x: number;
  star_y: number;
  star_size: number;
  photo_url: string;
  polaroid_caption: string;
  greeting: string;
  quote: string;
  letter: string;
  wish: string;
  sort_order: number;
}

const SPECIAL_PHOTO_URL = '/assets/aistudio/IMG-20261218-WA0003_a5f940c9.jpg';

const SEED_FRIENDS: SeedFriend[] = [
  {
    slug: 'my-favourite-person',
    name: 'You',
    star_x: 50,
    star_y: 48,
    star_size: 1.5,
    photo_url: SPECIAL_PHOTO_URL,
    polaroid_caption: 'My favourite moment from 2026.',
    greeting: 'Dear You,',
    quote: 'Some people make your world brighter without even trying.',
    letter:
      'Out of all the days in 2026, it is the simple moments shared with you that stayed with me the longest.\n\nThank you for the genuine laughter, the warmth you bring without even realizing it, and for making ordinary days feel effortlessly special.\n\nAs we step into 2027, I genuinely hope it brings you happiness that stays, peace when things get loud, exciting opportunities that make you proud, and every quiet wish you have been holding close.\n\nNo matter how fast time moves, I am really grateful that our paths crossed in this chapter. Happy New Year 2027.',
    wish: 'May 2027 give you every reason to smile just as brightly as you did right here.',
    sort_order: 1,
  },
];

// Ensure database holds only the single special person (replacing the old 6-friend placeholder seed)
const existingRows = db.prepare('SELECT slug FROM friends').all() as Array<{ slug: string }>;
const oldPlaceholderSlugs = new Set(['aarav', 'ananya', 'rohan', 'meera', 'kabir', 'diya']);
const isOldPlaceholderSeed =
  existingRows.length > 0 && existingRows.every((r) => oldPlaceholderSlugs.has(r.slug));

if (existingRows.length === 0 || isOldPlaceholderSeed) {
  db.exec('DELETE FROM friends;');
  const insert = db.prepare(`
    INSERT INTO friends (slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of SEED_FRIENDS) {
    insert.run(
      f.slug,
      f.name,
      f.star_x,
      f.star_y,
      f.star_size,
      f.photo_url,
      f.polaroid_caption,
      f.greeting,
      f.quote,
      f.letter,
      f.wish,
      f.sort_order
    );
  }
}

// ---------------------------------------------------------------------------
// Timezone & Unlock Validation (strictly server-side Asia/Kolkata)
// ---------------------------------------------------------------------------
function getUnlockEpochMs(): number {
  const iso = getSetting('unlock_iso', DEFAULT_UNLOCK_ISO);
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return Date.parse(DEFAULT_UNLOCK_ISO);
  }
  return parsed;
}

function getIstTimestamp(epochMs: number): string {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE_LABEL,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return `${formatter.format(new Date(epochMs))} IST`;
}

function isCapsuleUnlocked(): boolean {
  return OPEN_FOR_PREVIEW || Date.now() >= getUnlockEpochMs();
}

// ---------------------------------------------------------------------------
// Password Hashing & Admin Session Security
// ---------------------------------------------------------------------------
const ENV_ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '').trim();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(passcode, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hasConfiguredAdmin(): boolean {
  if (ENV_ADMIN_PASSCODE.length > 0) return true;
  return getSetting('admin_passcode_hash', '').length > 0;
}

function verifyAdminPasscode(passcode: string): boolean {
  if (typeof passcode !== 'string' || passcode.length === 0) return false;
  if (ENV_ADMIN_PASSCODE.length > 0) {
    return timingSafeCompareStrings(passcode, ENV_ADMIN_PASSCODE);
  }
  const storedHash = getSetting('admin_passcode_hash', '');
  if (!storedHash) return false;
  return verifyPasscodeHash(passcode, storedHash);
}

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function createSession(): string {
  // Prune expired sessions
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  const raw = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  db.prepare('INSERT INTO sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)').run(
    hashToken(raw),
    now,
    now + SESSION_TTL_MS
  );
  return raw;
}

function isValidSession(req: Request): boolean {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  if (!token || token.length < 20) return false;
  const row = db.prepare('SELECT expires_at FROM sessions WHERE token_hash = ?').get(hashToken(token)) as
    | { expires_at: number }
    | undefined;
  if (!row) return false;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isValidSession(req)) {
    res.status(401).json({ error: 'Host authentication required.' });
    return;
  }
  next();
}

function sanitizePhotoUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/assets/aistudio/') ||
    trimmed.startsWith('/uploads/')
  ) {
    if (trimmed.includes('..')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return base || `friend-${Date.now()}`;
}

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

interface FriendRow {
  id: number;
  slug: string;
  name: string;
  star_x: number;
  star_y: number;
  star_size: number;
  photo_url: string;
  polaroid_caption: string;
  greeting: string;
  quote: string;
  letter: string;
  wish: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Express Application
// ---------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');
const defaultJsonParser = express.json({ limit: '100kb' });
app.use((req, res, next) => {
  if (req.path === '/api/admin/upload') {
    next();
    return;
  }
  defaultJsonParser(req, res, next);
});

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve uploaded photos safely from /uploads
app.get('/uploads/:filename', (req, res) => {
  const filename = path.basename(req.params.filename || '');
  if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=604800');
  res.sendFile(resolved);
});

// ---------------------------------------------------------------------------
// Public Time-Gated REST API
// ---------------------------------------------------------------------------
app.get('/api/status', (_req, res) => {
  const nowMs = Date.now();
  const unlockMs = getUnlockEpochMs();
  const unlocked = isCapsuleUnlocked();
  const countRow = db.prepare('SELECT COUNT(*) as count FROM friends').get() as { count: number };

  res.json({
    unlocked,
    timezone: TIMEZONE_LABEL,
    serverNowMs: nowMs,
    serverNowIst: getIstTimestamp(nowMs),
    unlockEpochMs: unlockMs,
    unlockIso: getSetting('unlock_iso', DEFAULT_UNLOCK_ISO),
    unlockIst: getIstTimestamp(unlockMs),
    totalFriends: countRow.count,
    capsuleTitle: getSetting('capsule_title', 'The 12:00 Time Capsule'),
    adminConfigured: hasConfiguredAdmin(),
    envAdminOverride: ENV_ADMIN_PASSCODE.length > 0,
  });
});

// Returns capsule content ONLY if unlocked on server clock (or authenticated admin with ?preview=1)
app.get('/api/capsule', (req, res) => {
  const nowMs = Date.now();
  const unlockMs = getUnlockEpochMs();
  const unlocked = isCapsuleUnlocked();
  const isAdminPreview = req.query.preview === '1' && isValidSession(req);

  if (!unlocked && !isAdminPreview) {
    const countRow = db.prepare('SELECT COUNT(*) as count FROM friends').get() as { count: number };
    res.json({
      unlocked: false,
      preview: false,
      timezone: TIMEZONE_LABEL,
      serverNowMs: nowMs,
      unlockEpochMs: unlockMs,
      unlockIso: getSetting('unlock_iso', DEFAULT_UNLOCK_ISO),
      totalFriends: countRow.count,
      capsuleTitle: getSetting('capsule_title', 'The 12:00 Time Capsule'),
      mainWish: null,
      senderSignature: null,
      friends: [],
    });
    return;
  }

  const friends = db
    .prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends ORDER BY sort_order ASC, id ASC')
    .all() as unknown as FriendRow[];

  res.json({
    unlocked: true,
    preview: !unlocked && isAdminPreview,
    timezone: TIMEZONE_LABEL,
    serverNowMs: nowMs,
    unlockEpochMs: unlockMs,
    unlockIso: getSetting('unlock_iso', DEFAULT_UNLOCK_ISO),
    totalFriends: friends.length,
    capsuleTitle: getSetting('capsule_title', 'The 12:00 Time Capsule'),
    mainWish: getSetting('main_wish', DEFAULT_MAIN_WISH),
    senderSignature: getSetting('sender_signature', 'Your friend'),
    friends,
  });
});

// Public friends endpoint: strictly 403 before midnight IST
app.get('/api/friends', (req, res) => {
  const isAdminPreview = req.query.preview === '1' && isValidSession(req);
  if (!isCapsuleUnlocked() && !isAdminPreview) {
    res.status(403).json({
      error: 'The 12:00 Time Capsule is still sealed until January 1, 2027, 12:00 AM IST.',
      unlocked: false,
      unlockEpochMs: getUnlockEpochMs(),
      serverNowMs: Date.now(),
    });
    return;
  }
  const friends = db
    .prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends ORDER BY sort_order ASC, id ASC')
    .all();
  res.json({ friends });
});

app.get('/api/friends/:id', (req, res) => {
  const isAdminPreview = req.query.preview === '1' && isValidSession(req);
  if (!isCapsuleUnlocked() && !isAdminPreview) {
    res.status(403).json({
      error: 'Letters remain sealed until midnight IST.',
      unlocked: false,
    });
    return;
  }
  const idParam = Number(req.params.id);
  const friend = Number.isInteger(idParam) && idParam > 0
    ? db.prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends WHERE id = ?').get(idParam)
    : db.prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends WHERE slug = ?').get(String(req.params.id));

  if (!friend) {
    res.status(404).json({ error: 'Friend not found.' });
    return;
  }
  res.json({ friend });
});

// ---------------------------------------------------------------------------
// Host Authentication Routes
// ---------------------------------------------------------------------------
app.get('/api/auth/me', (req, res) => {
  res.json({
    authenticated: isValidSession(req),
    adminConfigured: hasConfiguredAdmin(),
    envAdminOverride: ENV_ADMIN_PASSCODE.length > 0,
  });
});

// First-run setup (only allowed when ADMIN_PASSCODE env is empty and no hash stored yet)
app.post('/api/auth/setup', (req, res) => {
  if (hasConfiguredAdmin()) {
    res.status(409).json({ error: 'Host passcode is already configured. Please sign in.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 4 || passcode.length > 100) {
    res.status(400).json({ error: 'Choose a passcode between 4 and 100 characters.' });
    return;
  }
  const hash = hashPasscode(passcode);
  const inserted = db
    .prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('admin_passcode_hash', ?, datetime('now'))")
    .run(hash);
  if (inserted.changes === 0) {
    res.status(409).json({ error: 'Host passcode was already set.' });
    return;
  }
  const token = createSession();
  res.status(201).json({ token, authenticated: true });
});

app.post('/api/auth/login', (req, res) => {
  if (!hasConfiguredAdmin()) {
    res.status(400).json({ error: 'No host passcode configured yet. Set one up first.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'Incorrect passcode.' });
    return;
  }
  const token = createSession();
  res.json({ token, authenticated: true });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Protected Host Admin Routes
// ---------------------------------------------------------------------------
app.get('/api/admin/friends', requireAdmin, (_req, res) => {
  const friends = db
    .prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order, updated_at FROM friends ORDER BY sort_order ASC, id ASC')
    .all();
  res.json({
    friends,
    settings: {
      unlock_iso: getSetting('unlock_iso', DEFAULT_UNLOCK_ISO),
      default_unlock_iso: DEFAULT_UNLOCK_ISO,
      main_wish: getSetting('main_wish', DEFAULT_MAIN_WISH),
      sender_signature: getSetting('sender_signature', 'Your friend'),
      capsule_title: getSetting('capsule_title', 'The 12:00 Time Capsule'),
    },
  });
});

app.post('/api/admin/friends', requireAdmin, (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
  if (!name) {
    res.status(400).json({ error: 'Friend name is required.' });
    return;
  }

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let suffix = 1;
  while (db.prepare('SELECT 1 FROM friends WHERE slug = ?').get(slug)) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const starX = clamp(Number(req.body?.star_x ?? 50), 8, 92);
  const starY = clamp(Number(req.body?.star_y ?? 50), 12, 84);
  const starSize = clamp(Number(req.body?.star_size ?? 1.15), 0.7, 1.8);
  const photoUrl = sanitizePhotoUrl(req.body?.photo_url);
  const caption =
    typeof req.body?.polaroid_caption === 'string' && req.body.polaroid_caption.trim()
      ? req.body.polaroid_caption.trim().slice(0, 120)
      : 'A special person in my 2026.';
  const greeting =
    typeof req.body?.greeting === 'string' && req.body.greeting.trim()
      ? req.body.greeting.trim().slice(0, 120)
      : `Dear ${name},`;
  const quote = typeof req.body?.quote === 'string' ? req.body.quote.trim().slice(0, 320) : '';
  const letter = typeof req.body?.letter === 'string' ? req.body.letter.trim().slice(0, 8000) : '';
  const wish = typeof req.body?.wish === 'string' ? req.body.wish.trim().slice(0, 400) : '';

  const maxSortRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxSort FROM friends').get() as { maxSort: number };
  const sortOrder = Number.isFinite(Number(req.body?.sort_order)) ? Number(req.body.sort_order) : maxSortRow.maxSort + 1;

  const result = db
    .prepare(`
      INSERT INTO friends (slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(slug, name, starX, starY, starSize, photoUrl, caption, greeting, quote, letter, wish, sortOrder);

  const created = db
    .prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json({ friend: created });
});

app.put('/api/admin/friends/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid friend ID.' });
    return;
  }
  const existing = db.prepare('SELECT * FROM friends WHERE id = ?').get(id) as unknown as FriendRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Friend not found.' });
    return;
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : existing.name;
  if (!name) {
    res.status(400).json({ error: 'Friend name cannot be empty.' });
    return;
  }
  const starX = req.body?.star_x !== undefined ? clamp(Number(req.body.star_x), 8, 92) : existing.star_x;
  const starY = req.body?.star_y !== undefined ? clamp(Number(req.body.star_y), 12, 84) : existing.star_y;
  const starSize = req.body?.star_size !== undefined ? clamp(Number(req.body.star_size), 0.7, 1.8) : existing.star_size;
  const photoUrl = req.body?.photo_url !== undefined ? sanitizePhotoUrl(req.body.photo_url) : existing.photo_url;
  const caption =
    typeof req.body?.polaroid_caption === 'string' ? req.body.polaroid_caption.trim().slice(0, 120) : existing.polaroid_caption;
  const greeting =
    typeof req.body?.greeting === 'string' ? req.body.greeting.trim().slice(0, 120) : existing.greeting;
  const quote = typeof req.body?.quote === 'string' ? req.body.quote.trim().slice(0, 320) : existing.quote;
  const letter = typeof req.body?.letter === 'string' ? req.body.letter.trim().slice(0, 8000) : existing.letter;
  const wish = typeof req.body?.wish === 'string' ? req.body.wish.trim().slice(0, 400) : existing.wish;
  const sortOrder =
    req.body?.sort_order !== undefined && Number.isFinite(Number(req.body.sort_order))
      ? Number(req.body.sort_order)
      : existing.sort_order;

  db.prepare(`
    UPDATE friends
    SET name = ?, star_x = ?, star_y = ?, star_size = ?, photo_url = ?, polaroid_caption = ?,
        greeting = ?, quote = ?, letter = ?, wish = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(name, starX, starY, starSize, photoUrl, caption, greeting, quote, letter, wish, sortOrder, id);

  const updated = db
    .prepare('SELECT id, slug, name, star_x, star_y, star_size, photo_url, polaroid_caption, greeting, quote, letter, wish, sort_order FROM friends WHERE id = ?')
    .get(id);

  res.json({ friend: updated });
});

app.delete('/api/admin/friends/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid friend ID.' });
    return;
  }
  const result = db.prepare('DELETE FROM friends WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Friend not found.' });
    return;
  }
  res.json({ ok: true });
});

// Safe photo upload endpoint (accepts base64 data URL up to ~4MB decoded)
app.post('/api/admin/upload', requireAdmin, express.json({ limit: '6mb' }), (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP photograph.' });
    return;
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
    res.status(400).json({ error: 'Photograph must be smaller than 4 MB.' });
    return;
  }
  const detectedExt = detectImageExtension(buffer);
  if (!detectedExt) {
    res.status(400).json({ error: 'File contents do not match a supported image format.' });
    return;
  }
  const filename = `friend_${crypto.randomUUID().replace(/-/g, '')}.${detectedExt}`;
  const destination = path.resolve(UPLOADS_DIR, filename);
  if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }
  fs.writeFileSync(destination, buffer);
  res.status(201).json({ photoUrl: `/uploads/${filename}` });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  if (typeof req.body?.unlock_iso === 'string') {
    const parsed = Date.parse(req.body.unlock_iso.trim());
    if (Number.isNaN(parsed)) {
      res.status(400).json({ error: 'Unlock timestamp must be a valid ISO date string (e.g. 2027-01-01T00:00:00+05:30).' });
      return;
    }
    setSetting('unlock_iso', req.body.unlock_iso.trim());
  }
  if (typeof req.body?.main_wish === 'string' && req.body.main_wish.trim()) {
    setSetting('main_wish', req.body.main_wish.trim().slice(0, 8000));
  }
  if (typeof req.body?.sender_signature === 'string') {
    setSetting('sender_signature', req.body.sender_signature.trim().slice(0, 80));
  }
  if (typeof req.body?.capsule_title === 'string' && req.body.capsule_title.trim()) {
    setSetting('capsule_title', req.body.capsule_title.trim().slice(0, 100));
  }

  const unlockMs = getUnlockEpochMs();
  res.json({
    ok: true,
    unlocked: Date.now() >= unlockMs,
    unlockEpochMs: unlockMs,
    unlockIso: getSetting('unlock_iso', DEFAULT_UNLOCK_ISO),
    unlockIst: getIstTimestamp(unlockMs),
    main_wish: getSetting('main_wish', DEFAULT_MAIN_WISH),
    sender_signature: getSetting('sender_signature', 'Your friend'),
    capsule_title: getSetting('capsule_title', 'The 12:00 Time Capsule'),
  });
});

// JSON error handler for malformed request bodies / payloads too large
app.use((err: { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Uploaded payload is too large.' });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  next(err);
});

// ---------------------------------------------------------------------------
// Frontend Serving (Vite middleware in dev, dist/ static files in prod)
// ---------------------------------------------------------------------------
async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ error: 'Not found.' });
        return;
      }
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        next();
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const unlockMs = getUnlockEpochMs();
    console.log(`The 12:00 Time Capsule running on http://localhost:${PORT}`);
    console.log(`Server clock: ${getIstTimestamp(Date.now())}`);
    console.log(`Unlock target: ${getIstTimestamp(unlockMs)} (${isCapsuleUnlocked() ? 'UNLOCKED' : 'SEALED'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
