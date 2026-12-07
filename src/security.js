'use strict';
const { HttpError } = require('./util');

/** Conservative security headers. All JS/CSS is served from files, so CSP needs no 'unsafe-inline'. */
function securityHeaders(req, res, next) {
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "img-src 'self' data: https:",
    "style-src 'self'",
    "script-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "form-action 'self'",
    "frame-src https://cal.com https://app.cal.com https://calendly.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; '));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}

/** In-memory fixed-window rate limiter keyed by IP (+ optional key fn). Fine for a single instance. */
function rateLimit({ windowMs, max, key = (req) => req.ip, message = 'Too many requests, please try again later.' }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, Math.min(windowMs, 60_000));
  timer.unref();
  const mw = (req, res, next) => {
    const k = key(req);
    const now = Date.now();
    let entry = hits.get(k);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(k, entry);
    }
    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.reset - now) / 1000));
      return next(new HttpError(429, message));
    }
    next();
  };
  mw.reset = () => hits.clear();
  return mw;
}

/**
 * CSRF defence for cookie-authenticated JSON APIs: state-changing requests must be JSON
 * (cannot be sent cross-site by a plain HTML form) and, when an Origin header is present,
 * it must match this host. Session cookies are additionally SameSite=Strict.
 */
function requireSameOriginJson(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin) {
    let host;
    try { host = new URL(origin).host; } catch { host = null; }
    if (host !== req.get('host')) return next(new HttpError(403, 'Cross-origin request blocked'));
  }
  if (req.method !== 'DELETE' && !req.is('application/json')) {
    return next(new HttpError(415, 'Requests must be sent as application/json'));
  }
  next();
}

module.exports = { securityHeaders, rateLimit, requireSameOriginJson };
