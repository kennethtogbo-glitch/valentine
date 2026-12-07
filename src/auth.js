'use strict';
const db = require('./db');
const config = require('./config');
const { randomToken, sha256, verifyPassword, HttpError } = require('./util');

const COOKIE = 'ap_session';

function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* skip bad cookie */ }
  }
  return out;
}

function cookieAttrs(req, maxAgeSec) {
  const parts = ['Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeSec}`];
  if (config.isProd || req.secure) parts.push('Secure');
  return parts.join('; ');
}

function createSession(req, res, userId) {
  const token = randomToken(32);
  const expires = new Date(Date.now() + config.sessionDays * 86400_000);
  db.get().prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(sha256(token), userId, expires.toISOString());
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; ${cookieAttrs(req, config.sessionDays * 86400)}`);
}

function destroySession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) db.get().prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  res.setHeader('Set-Cookie', `${COOKIE}=; ${cookieAttrs(req, 0)}`);
}

/** Attaches req.user when a valid session cookie is present. */
function loadUser(req, res, next) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (!token) return next();
  const row = db.get().prepare(`
    SELECT u.id, u.name, u.email, u.role, u.active, s.expires_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?`).get(sha256(token));
  if (row && row.active && new Date(row.expires_at) > new Date()) {
    req.user = { id: row.id, name: row.name, email: row.email, role: row.role };
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) return next(new HttpError(401, 'Authentication required'));
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, 'You do not have permission to do that'));
    next();
  };
}

// Dummy hash so login timing does not reveal whether an email exists.
const DUMMY_HASH = 'scrypt$AAAAAAAAAAAAAAAAAAAAAA==$' + Buffer.alloc(64).toString('base64');

function authenticate(email, password) {
  const user = db.get().prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').trim());
  const ok = verifyPassword(String(password || ''), user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok || !user.active) return null;
  return user;
}

function purgeExpiredSessions() {
  db.get().prepare('DELETE FROM sessions WHERE expires_at < ?').run(new Date().toISOString());
}

module.exports = {
  COOKIE, parseCookies, createSession, destroySession, loadUser, requireAuth, requireRole,
  authenticate, purgeExpiredSessions,
};
