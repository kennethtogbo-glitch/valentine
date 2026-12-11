'use strict';
const express = require('express');
const db = require('../db');
const config = require('../config');
const settings = require('../settings');
const { resources, LOOKUPS, domainOf } = require('../resources');
const { validate } = require('../validate');
const { audit } = require('../audit');
const auth = require('../auth');
const { rateLimit, requireSameOriginJson } = require('../security');
const { HttpError, sha256, hashPassword, verifyPassword, toCsv, escapeHtml, formatMoney, formatDate } = require('../util');

const router = express.Router();
router.use(requireSameOriginJson);

const loginLimiter = rateLimit({ windowMs: 15 * 60_000, max: 10, message: 'Too many sign-in attempts. Try again in a few minutes.' });
router.loginLimiter = loginLimiter;

const wrap = (fn) => (req, res, next) => {
  try {
    const out = fn(req, res, next);
    if (out && typeof out.catch === 'function') out.catch(next);
  } catch (err) { next(err); }
};

const plain = db.plain;
const nowSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

/* ------------------------------------------------------------------ auth */

router.post('/auth/login', loginLimiter, wrap((req, res) => {
  const { email, password } = req.body || {};
  const user = auth.authenticate(email, password);
  if (!user) {
    audit(req, 'auth.login_failed', 'user', null, { email: String(email || '').slice(0, 200) });
    throw new HttpError(401, 'Incorrect email or password');
  }
  auth.createSession(req, res, user.id);
  db.get().prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  req.user = { id: user.id };
  audit(req, 'auth.login', 'user', user.id);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}));

router.post('/auth/logout', wrap((req, res) => {
  if (req.user) audit(req, 'auth.logout', 'user', req.user.id);
  auth.destroySession(req, res);
  res.json({ ok: true });
}));

router.get('/auth/me', wrap((req, res) => {
  if (!req.user) throw new HttpError(401, 'Not signed in');
  res.json({ user: req.user });
}));

router.post('/auth/password', auth.requireAuth, wrap((req, res) => {
  const { current_password, new_password } = req.body || {};
  const row = db.get().prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!verifyPassword(String(current_password || ''), row.password_hash)) throw new HttpError(400, 'Current password is incorrect', { current_password: 'Incorrect' });
  checkPasswordStrength(new_password);
  db.get().prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(new_password), req.user.id);
  // Invalidate other sessions
  const token = auth.parseCookies(req.headers.cookie)[auth.COOKIE];
  db.get().prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(req.user.id, sha256(token || ''));
  audit(req, 'auth.password_changed', 'user', req.user.id);
  res.json({ ok: true });
}));

function checkPasswordStrength(pw) {
  if (typeof pw !== 'string' || pw.length < 10) throw new HttpError(400, 'Password must be at least 10 characters', { new_password: 'At least 10 characters' });
  if (pw.length > 200) throw new HttpError(400, 'Password is too long');
}

/* Everything below requires a signed-in user */
router.use(auth.requireAuth);

/* ------------------------------------------------------------- metadata */

router.get('/meta', wrap((req, res) => {
  const out = {};
  for (const [name, r] of Object.entries(resources)) {
    if (!r.readRoles.includes(req.user.role)) continue;
    out[name] = {
      label: r.label, singular: r.singular, group: r.group, hidden: !!r.hidden,
      fields: r.fields, columns: r.columns, filters: r.filters, dateField: r.dateField || null,
      display: r.display,
      canWrite: r.writeRoles.includes(req.user.role),
      canDelete: r.deleteRoles.includes(req.user.role),
    };
  }
  res.json({ resources: out, user: req.user, currency: settings.getAll().default_currency, priceCurrency: settings.getAll().price_currency });
}));

router.get('/lookups', wrap((req, res) => {
  const out = {};
  for (const [k, sql] of Object.entries(LOOKUPS)) out[k] = db.get().prepare(sql).all().map(plain);
  res.json(out);
}));

/* ------------------------------------------------------------ dashboard */

router.get('/dashboard', wrap((req, res) => {
  const d = db.get();
  const one = (sql, ...p) => plain(d.prepare(sql).get(...p));
  const all = (sql, ...p) => d.prepare(sql).all(...p).map(plain);

  const pipeline = all(`SELECT status, COUNT(*) AS count FROM inquiries GROUP BY status`);
  const invoiceTotals = all(`
    SELECT i.status, i.currency,
      SUM(x.subtotal + CAST(ROUND(x.subtotal * i.tax_rate_bp / 10000.0) AS INTEGER)) AS total_cents,
      COUNT(*) AS count,
      SUM(CASE WHEN i.status='sent' AND i.due_on < date('now') THEN 1 ELSE 0 END) AS overdue
    FROM invoices i
    JOIN (SELECT inv.id, COALESCE(SUM(CAST(ROUND(ii.quantity*ii.unit_price_cents) AS INTEGER)),0) AS subtotal
          FROM invoices inv LEFT JOIN invoice_items ii ON ii.invoice_id = inv.id GROUP BY inv.id) x ON x.id = i.id
    WHERE i.status IN ('sent','paid')
    GROUP BY i.status, i.currency`);

  res.json({
    counts: one(`SELECT
      (SELECT COUNT(*) FROM inquiries WHERE status = 'new') AS new_inquiries,
      (SELECT COUNT(*) FROM inquiries WHERE created_at >= datetime('now','-30 days')) AS inquiries_30d,
      (SELECT COUNT(*) FROM appointments WHERE status IN ('requested','confirmed') AND scheduled_at >= datetime('now')) AS upcoming_consultations,
      (SELECT COUNT(*) FROM appointments WHERE status = 'requested') AS consultations_to_confirm,
      (SELECT COUNT(*) FROM clients WHERE status = 'active') AS active_clients,
      (SELECT COUNT(*) FROM engagements WHERE status = 'active') AS active_engagements,
      (SELECT COUNT(*) FROM engagements WHERE status = 'proposal') AS proposals,
      (SELECT COUNT(DISTINCT client_id) FROM invoices WHERE status = 'paid') AS paying_clients,
      (SELECT COUNT(*) FROM prospects) AS prospects_total,
      (SELECT COUNT(*) FROM prospects WHERE last_contacted_on >= date('now','-6 days')) AS contacted_7d,
      (SELECT COUNT(*) FROM prospects WHERE next_step_on <= date('now') AND stage NOT IN ('won','lost','not_interested','bounced','unsubscribed')) AS followups_due,
      (SELECT COUNT(*) FROM tasks WHERE status != 'done' AND assigned_to = ?) AS my_open_tasks,
      (SELECT COUNT(*) FROM tasks WHERE status != 'done' AND due_on < date('now')) AS overdue_tasks,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries WHERE billable = 1 AND invoice_id IS NULL) AS unbilled_minutes,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries WHERE user_id = ? AND worked_on >= date('now','-6 days')) AS my_minutes_7d,
      (SELECT COUNT(*) FROM subscribers WHERE status = 'subscribed') AS subscribers`, req.user.id, req.user.id),
    pipeline,
    invoiceTotals,
    outreach: all(`SELECT stage, COUNT(*) AS count FROM prospects GROUP BY stage`),
    upcoming: all(`SELECT a.id, a.name, a.scheduled_at, a.mode, a.status, s.title AS service_title, u.name AS assigned_name
      FROM appointments a LEFT JOIN services s ON s.id = a.service_id LEFT JOIN users u ON u.id = a.assigned_to
      WHERE a.status IN ('requested','confirmed') AND a.scheduled_at >= datetime('now','-1 hour')
      ORDER BY a.scheduled_at LIMIT 8`),
    recentInquiries: all(`SELECT i.id, i.name, i.company, i.status, i.source, i.created_at, s.title AS service_title
      FROM inquiries i LEFT JOIN services s ON s.id = i.service_id ORDER BY i.created_at DESC LIMIT 8`),
    myTasks: all(`SELECT t.id, t.title, t.due_on, t.priority, t.status, m.reference AS engagement_reference
      FROM tasks t LEFT JOIN engagements m ON m.id = t.engagement_id
      WHERE t.assigned_to = ? AND t.status != 'done'
      ORDER BY t.due_on IS NULL, t.due_on LIMIT 10`, req.user.id),
    leadSources: all(`SELECT source, COUNT(*) AS count, SUM(status = 'converted') AS converted
      FROM inquiries WHERE created_at >= datetime('now','-30 days') GROUP BY source ORDER BY count DESC`),
    inquiriesByMonth: all(`SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count
      FROM inquiries WHERE created_at >= date('now','start of month','-11 months') GROUP BY month ORDER BY month`),
  });
}));

/* ------------------------------------------------------------ settings */

/** Which outside services are connected. Shows no secrets, only whether each is set. */
router.get('/integrations', auth.requireRole('admin'), wrap((req, res) => {
  const s = settings.getAll();
  res.json({
    leads_webhook: { configured: Boolean(config.leadsApiKey), url: `${config.siteUrl}/api/leads` },
    hubspot: { configured: Boolean(config.hubspotToken) },
    email: { configured: Boolean(config.smtp), from: config.mailFrom },
    booking: { configured: /^https:\/\/(app\.)?(cal\.com|calendly\.com)\//.test(s.booking_url || ''), url: s.booking_url || null },
  });
}));

router.get('/settings', wrap((req, res) => res.json(settings.getAll())));
router.put('/settings', auth.requireRole('admin'), wrap((req, res) => {
  const body = req.body || {};
  const errors = {};
  if ('firm_name' in body && !String(body.firm_name).trim()) errors.firm_name = 'Required';
  if ('show_prices' in body && !['yes', 'no'].includes(String(body.show_prices))) errors.show_prices = 'Choose yes or no';
  if ('price_currency' in body && !['XOF', 'NGN', 'GHS', 'USD', 'EUR'].includes(String(body.price_currency))) errors.price_currency = 'Choose XOF, NGN, GHS, USD or EUR';
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  const out = settings.update(body);
  audit(req, 'settings.update', 'settings', null, { keys: Object.keys(body) });
  res.json(out);
}));

/* --------------------------------------------------------------- users */

const USER_FIELDS = {
  name: { type: 'string', required: true, max: 120, label: 'Name' },
  email: { type: 'email', required: true, label: 'Email' },
  role: { type: 'enum', values: ['admin', 'staff'], default: 'staff', label: 'Role' },
  active: { type: 'bool', default: 1, label: 'Active' },
};
const userCols = 'id, name, email, role, active, last_login_at, created_at';

router.get('/users', wrap((req, res) => {
  res.json({ rows: db.get().prepare(`SELECT ${userCols} FROM users ORDER BY name`).all().map(plain) });
}));

router.post('/users', auth.requireRole('admin'), wrap((req, res) => {
  const { data, errors, ok } = validate(USER_FIELDS, req.body);
  if (!ok) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  checkPasswordStrength(req.body.password);
  if (db.get().prepare('SELECT 1 FROM users WHERE email = ?').get(data.email)) throw new HttpError(409, 'A user with that email already exists', { email: 'Already in use' });
  const r = db.get().prepare('INSERT INTO users (name, email, role, active, password_hash) VALUES (?, ?, ?, ?, ?)')
    .run(data.name, data.email, data.role, data.active, hashPassword(req.body.password));
  audit(req, 'user.create', 'user', Number(r.lastInsertRowid), { email: data.email, role: data.role });
  res.status(201).json(plain(db.get().prepare(`SELECT ${userCols} FROM users WHERE id = ?`).get(r.lastInsertRowid)));
}));

router.patch('/users/:id', auth.requireRole('admin'), wrap((req, res) => {
  const id = Number(req.params.id);
  const existing = db.get().prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) throw new HttpError(404, 'User not found');
  const { data, errors, ok } = validate(USER_FIELDS, req.body, { partial: true });
  if (!ok) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  if (id === req.user.id && (data.role === 'staff' || data.active === 0)) throw new HttpError(400, 'You cannot demote or deactivate your own account');
  if (data.email && db.get().prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').get(data.email, id)) throw new HttpError(409, 'A user with that email already exists', { email: 'Already in use' });
  if (req.body.password) {
    checkPasswordStrength(req.body.password);
    data.password_hash = hashPassword(req.body.password);
  }
  const keys = Object.keys(data);
  if (keys.length) {
    db.get().prepare(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...keys.map((k) => data[k]), id);
  }
  if (data.active === 0 || data.password_hash) db.get().prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
  audit(req, 'user.update', 'user', id, { fields: keys.filter((k) => k !== 'password_hash'), password_reset: !!data.password_hash });
  res.json(plain(db.get().prepare(`SELECT ${userCols} FROM users WHERE id = ?`).get(id)));
}));

/* --------------------------------------------------------------- notes */

const NOTE_TYPES = new Set(Object.keys(resources));

router.get('/notes', wrap((req, res) => {
  const { entity_type, entity_id } = req.query;
  if (!NOTE_TYPES.has(entity_type)) throw new HttpError(400, 'Unknown entity type');
  const rows = db.get().prepare(`SELECT n.*, u.name AS user_name FROM notes n LEFT JOIN users u ON u.id = n.user_id
    WHERE n.entity_type = ? AND n.entity_id = ? ORDER BY n.id DESC`).all(entity_type, Number(entity_id)).map(plain);
  res.json({ rows });
}));

router.post('/notes', wrap((req, res) => {
  const { data, errors, ok } = validate({
    entity_type: { type: 'enum', values: [...NOTE_TYPES], required: true },
    entity_id: { type: 'int', required: true, min: 1 },
    body: { type: 'text', required: true, max: 10000, label: 'Note' },
  }, req.body);
  if (!ok) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  const r = db.get().prepare('INSERT INTO notes (entity_type, entity_id, user_id, body) VALUES (?, ?, ?, ?)')
    .run(data.entity_type, data.entity_id, req.user.id, data.body);
  audit(req, 'note.create', data.entity_type, data.entity_id);
  res.status(201).json(plain(db.get().prepare('SELECT n.*, u.name AS user_name FROM notes n LEFT JOIN users u ON u.id = n.user_id WHERE n.id = ?').get(r.lastInsertRowid)));
}));

router.delete('/notes/:id', wrap((req, res) => {
  const note = db.get().prepare('SELECT * FROM notes WHERE id = ?').get(Number(req.params.id));
  if (!note) throw new HttpError(404, 'Note not found');
  if (note.user_id !== req.user.id && req.user.role !== 'admin') throw new HttpError(403, 'You can only delete your own notes');
  db.get().prepare('DELETE FROM notes WHERE id = ?').run(note.id);
  audit(req, 'note.delete', note.entity_type, note.entity_id);
  res.json({ ok: true });
}));

/* ------------------------------------------------------ workflow actions */

/** Open an engagement, taking billing defaults from the chosen package. */
const LOCAL_PRICE_COLUMN = { XOF: 'price_xof', NGN: 'price_ngn', GHS: 'price_ghs', EUR: 'price_eur' };

/** The package's price in the chosen currency, in cents (null if the package has no price in it). */
function packagePriceIn(pkg, currency) {
  if (!pkg) return null;
  if (currency === 'USD') return pkg.currency === 'USD' ? pkg.price_cents : null;
  const col = LOCAL_PRICE_COLUMN[currency];
  return col && pkg[col] ? pkg[col] * 100 : null;
}

function createEngagement(d, { title, client_id, service_id = null, package_id = null, lead_id = null, description = null, currency = null }) {
  const pkg = package_id ? d.prepare('SELECT * FROM packages WHERE id = ?').get(package_id) : null;
  if (currency && !['USD', 'XOF', 'NGN', 'GHS', 'EUR'].includes(currency)) throw new HttpError(400, 'Unknown currency', { currency: 'Choose USD, XOF, NGN, GHS or EUR' });
  const cur = currency || (pkg ? pkg.currency : (settings.getAll().default_currency || 'USD'));
  const data = {
    title, client_id, service_id, package_id: pkg ? pkg.id : null, lead_id, description,
    billing_type: pkg ? pkg.billing_type : 'pilot', price_cents: packagePriceIn(pkg, cur),
    currency: cur, status: 'proposal',
  };
  resources.engagements.beforeCreate(data);
  const keys = Object.keys(data);
  const r = d.prepare(`INSERT INTO engagements (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).run(...keys.map((k) => data[k]));
  return Number(r.lastInsertRowid);
}

function createClient(d, { name, kind, contact_name, email, phone, country, owner_id }) {
  const r = d.prepare(`INSERT INTO clients (name, kind, contact_name, email, phone, country, status, owner_id)
    VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`).run(name, kind, contact_name ?? null, email ?? null, phone ?? null, country ?? null, owner_id ?? null);
  return Number(r.lastInsertRowid);
}

function existingClientId(d, id) {
  if (!id) return null;
  if (!d.prepare('SELECT 1 FROM clients WHERE id = ?').get(Number(id))) throw new HttpError(400, 'Client not found');
  return Number(id);
}

// Convert an inquiry into a client (and optionally open an engagement).
router.post('/inquiries/:id/convert', wrap((req, res) => {
  const inq = db.get().prepare('SELECT * FROM inquiries WHERE id = ?').get(Number(req.params.id));
  if (!inq) throw new HttpError(404, 'Inquiry not found');
  if (inq.client_id) throw new HttpError(409, 'This inquiry has already been converted');
  const body = req.body || {};
  const result = db.tx((d) => {
    let clientId = existingClientId(d, body.client_id);
    if (!clientId) {
      const isOrg = Boolean(inq.company);
      clientId = createClient(d, { name: isOrg ? inq.company : inq.name, kind: isOrg ? 'organization' : 'individual',
        contact_name: inq.name, email: inq.email, phone: inq.phone, owner_id: inq.assigned_to ?? req.user.id });
    }
    let engagementId = null;
    if (body.open_engagement) {
      engagementId = createEngagement(d, {
        title: String(body.engagement_title || '').trim().slice(0, 200) || `${inq.company || inq.name} — AI pilot`,
        client_id: clientId, service_id: inq.service_id, package_id: body.package_id ? Number(body.package_id) : inq.package_id,
        lead_id: inq.assigned_to ?? req.user.id, description: inq.message || null, currency: body.currency || null,
      });
    }
    d.prepare("UPDATE inquiries SET status = 'converted', client_id = ?, updated_at = datetime('now') WHERE id = ?").run(clientId, inq.id);
    d.prepare("UPDATE appointments SET client_id = ? WHERE client_id IS NULL AND lower(email) = lower(?)").run(clientId, inq.email);
    d.prepare("UPDATE prospects SET stage = 'won', client_id = ?, updated_at = datetime('now') WHERE client_id IS NULL AND email IS NOT NULL AND lower(email) = lower(?)").run(clientId, inq.email);
    return { client_id: clientId, engagement_id: engagementId };
  });
  audit(req, 'inquiry.convert', 'inquiries', inq.id, result);
  res.json(result);
}));

/* ------------------------------------------------------- outreach list */

const PROSPECT_IMPORT_FIELDS = ['company', 'website', 'sector', 'country', 'city', 'employees', 'contact_name', 'contact_title', 'email', 'phone', 'linkedin_url', 'tier'];

// Bulk import (the client parses the CSV and sends rows in batches). Duplicates by email or domain are skipped.
router.post('/prospects/import', wrap((req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : null;
  if (!rows || !rows.length) throw new HttpError(400, 'No rows to import');
  if (rows.length > 2000) throw new HttpError(413, 'Send at most 2,000 rows per request');
  const campaign = req.body.campaign ? String(req.body.campaign).trim().slice(0, 120) : null;
  const fields = Object.fromEntries(PROSPECT_IMPORT_FIELDS.map((k) => [k, resources.prospects.fields[k]]));
  const out = { created: 0, duplicates: 0, invalid: [] };
  db.tx((d) => {
    const byEmail = d.prepare('SELECT 1 FROM prospects WHERE email = ?');
    const byDomain = d.prepare('SELECT 1 FROM prospects WHERE domain = ?');
    const insert = d.prepare(`INSERT INTO prospects (company, website, domain, sector, country, city, employees, contact_name, contact_title, email, phone, linkedin_url, tier, campaign, owner_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    rows.forEach((raw, i) => {
      const src = {};
      for (const k of PROSPECT_IMPORT_FIELDS) if (raw && raw[k] !== undefined && raw[k] !== '') src[k] = raw[k];
      if (src.tier) src.tier = String(src.tier).trim().toUpperCase();
      if (src.email) src.email = String(src.email).trim();
      const { data, errors, ok } = validate(fields, src);
      if (!ok) { if (out.invalid.length < 100) out.invalid.push({ row: Number(raw?.__row) || i + 1, error: Object.values(errors)[0] }); return; }
      const domain = domainOf(data.website, data.email);
      // Same person twice, or same company with no named contact, counts as a duplicate.
      if ((data.email && byEmail.get(data.email)) || (!data.email && domain && byDomain.get(domain))) { out.duplicates++; return; }
      insert.run(data.company, data.website ?? null, domain, data.sector ?? null, data.country ?? null, data.city ?? null, data.employees ?? null,
        data.contact_name ?? null, data.contact_title ?? null, data.email ?? null, data.phone ?? null, data.linkedin_url ?? null,
        data.tier || 'B', campaign, req.user.id);
      out.created++;
    });
  });
  audit(req, 'prospects.import', 'prospects', null, { created: out.created, duplicates: out.duplicates, invalid: out.invalid.length, campaign });
  res.json(out);
}));

// Bulk update: move a selection to a stage / campaign / owner / tier.
router.post('/prospects/bulk', wrap((req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isInteger).slice(0, 5000) : [];
  if (!ids.length) throw new HttpError(400, 'Select at least one prospect');
  const { data, errors, ok } = validate({
    stage: resources.prospects.fields.stage, tier: resources.prospects.fields.tier,
    campaign: resources.prospects.fields.campaign, owner_id: resources.prospects.fields.owner_id,
    next_step_on: resources.prospects.fields.next_step_on,
  }, req.body.set || {}, { partial: true });
  if (!ok) throw new HttpError(400, 'Invalid values', errors);
  if (data.stage === 'contacted') data.last_contacted_on = new Date().toISOString().slice(0, 10);
  const keys = Object.keys(data);
  if (!keys.length) throw new HttpError(400, 'Nothing to change');
  const n = db.tx((d) => {
    const stmt = d.prepare(`UPDATE prospects SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`);
    let c = 0;
    for (const id of ids) c += Number(stmt.run(...keys.map((k) => data[k]), id).changes);
    return c;
  });
  audit(req, 'prospects.bulk_update', 'prospects', null, { count: n, set: data });
  res.json({ updated: n });
}));

// A prospect said yes: create the client (and optionally the pilot engagement).
router.post('/prospects/:id/convert', wrap((req, res) => {
  const p = db.get().prepare('SELECT * FROM prospects WHERE id = ?').get(Number(req.params.id));
  if (!p) throw new HttpError(404, 'Prospect not found');
  if (p.client_id) throw new HttpError(409, 'This prospect is already a client');
  const body = req.body || {};
  const result = db.tx((d) => {
    const clientId = existingClientId(d, body.client_id) || createClient(d, { name: p.company, kind: 'organization', contact_name: p.contact_name,
      email: p.email, phone: p.phone, country: ['TG', 'GH', 'NG', 'BJ', 'CI', 'SN', 'US', 'FR'].includes(String(p.country || '').toUpperCase()) ? String(p.country).toUpperCase() : null,
      owner_id: p.owner_id ?? req.user.id });
    let engagementId = null;
    if (body.open_engagement) {
      engagementId = createEngagement(d, {
        title: String(body.engagement_title || '').trim().slice(0, 200) || `${p.company} — AI pilot`,
        client_id: clientId, package_id: body.package_id ? Number(body.package_id) : null, lead_id: p.owner_id ?? req.user.id,
        currency: body.currency || null,
      });
    }
    d.prepare("UPDATE prospects SET stage = 'won', client_id = ?, updated_at = datetime('now') WHERE id = ?").run(clientId, p.id);
    return { client_id: clientId, engagement_id: engagementId };
  });
  audit(req, 'prospect.convert', 'prospects', p.id, result);
  res.json(result);
}));

// Invoice the agreed price of a fixed-price / pilot engagement in one click.
router.post('/engagements/:id/invoice-price', wrap((req, res) => {
  const e = db.get().prepare('SELECT e.*, p.name AS package_name FROM engagements e LEFT JOIN packages p ON p.id = e.package_id WHERE e.id = ?').get(Number(req.params.id));
  if (!e) throw new HttpError(404, 'Engagement not found');
  if (!e.price_cents) throw new HttpError(400, 'Set the agreed price on the engagement first', { price_cents: 'Required' });
  const pct = req.body?.percent === undefined ? 100 : Number(req.body.percent);
  if (!(pct > 0 && pct <= 100)) throw new HttpError(400, 'Percentage must be between 1 and 100');
  const result = db.tx((d) => {
    const inv = { client_id: e.client_id, engagement_id: e.id, currency: e.currency, status: 'draft' };
    resources.invoices.beforeCreate(inv);
    const r = d.prepare(`INSERT INTO invoices (number, client_id, engagement_id, issued_on, due_on, currency, status)
      VALUES (?, ?, ?, ?, ?, ?, 'draft')`).run(inv.number, inv.client_id, inv.engagement_id, inv.issued_on, inv.due_on, inv.currency);
    const invoiceId = Number(r.lastInsertRowid);
    const label = `${e.reference} · ${e.package_name || e.title}${pct < 100 ? ` (${pct}% ${req.body?.label ? String(req.body.label).slice(0, 60) : 'instalment'})` : ''}`;
    d.prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price_cents) VALUES (?, ?, 1, ?)').run(invoiceId, label, Math.round(e.price_cents * pct / 100));
    return { invoice_id: invoiceId, number: inv.number };
  });
  audit(req, 'invoice.from_price', 'invoices', result.invoice_id, { engagement_id: e.id, percent: pct });
  res.status(201).json(result);
}));

// Build a draft invoice from a engagement's unbilled billable time.
router.post('/engagements/:id/invoice-time', wrap((req, res) => {
  const engagement = db.get().prepare('SELECT * FROM engagements WHERE id = ?').get(Number(req.params.id));
  if (!engagement) throw new HttpError(404, 'Engagement not found');
  const entries = db.get().prepare(`SELECT te.*, u.name AS user_name FROM time_entries te LEFT JOIN users u ON u.id = te.user_id
    WHERE te.engagement_id = ? AND te.billable = 1 AND te.invoice_id IS NULL ORDER BY te.worked_on, te.id`).all(engagement.id);
  if (!entries.length) throw new HttpError(400, 'There is no unbilled billable time on this engagement');
  const rate = Number(req.body?.hourly_rate_cents ?? engagement.hourly_rate_cents);
  if (!Number.isInteger(rate) || rate < 0) throw new HttpError(400, 'Set an hourly rate on the engagement first', { hourly_rate_cents: 'Required' });
  const currency = req.body?.currency || settings.getAll().default_currency || 'USD';
  const result = db.tx((d) => {
    const inv = { client_id: engagement.client_id, engagement_id: engagement.id, currency, status: 'draft' };
    resources.invoices.beforeCreate(inv);
    const r = d.prepare(`INSERT INTO invoices (number, client_id, engagement_id, issued_on, due_on, currency, status)
      VALUES (?, ?, ?, ?, ?, ?, 'draft')`).run(inv.number, inv.client_id, inv.engagement_id, inv.issued_on, inv.due_on, inv.currency);
    const invoiceId = Number(r.lastInsertRowid);
    const addItem = d.prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price_cents) VALUES (?, ?, ?, ?)');
    const mark = d.prepare('UPDATE time_entries SET invoice_id = ? WHERE id = ?');
    for (const e of entries) {
      addItem.run(invoiceId, `${e.worked_on} · ${e.user_name || 'Staff'} · ${e.description}`, Math.round((e.minutes / 60) * 100) / 100, rate);
      mark.run(invoiceId, e.id);
    }
    return { invoice_id: invoiceId, number: inv.number, lines: entries.length };
  });
  audit(req, 'invoice.from_time', 'invoices', result.invoice_id, { engagement_id: engagement.id, lines: result.lines });
  res.status(201).json(result);
}));

// Printable invoice (HTML; use the browser's "Save as PDF").
router.get('/invoices/:id/print', wrap((req, res) => {
  const inv = findOne(resources.invoices, Number(req.params.id));
  if (!inv) throw new HttpError(404, 'Invoice not found');
  const client = plain(db.get().prepare('SELECT * FROM clients WHERE id = ?').get(inv.client_id));
  const items = db.get().prepare('SELECT *, CAST(ROUND(quantity*unit_price_cents) AS INTEGER) AS amount_cents FROM invoice_items WHERE invoice_id = ? ORDER BY id').all(inv.id);
  const s = settings.getAll();
  const m = (c) => escapeHtml(formatMoney(c, inv.currency));
  res.type('html').send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(inv.number)}</title>
<link rel="stylesheet" href="/admin/invoice.css"></head><body><main class="invoice">
<div class="band"><img src="/img/logo-white.png" width="210" height="45" alt="${escapeHtml(s.firm_name)}"><h2>Invoice</h2></div>
<header><div><h1>${escapeHtml(s.firm_name)}</h1><p>${escapeHtml(s.address).replace(/\n/g, '<br>')}<br>${escapeHtml(s.email)} · ${escapeHtml(s.phone)}</p></div>
<div class="meta"><dl><dt>Number</dt><dd>${escapeHtml(inv.number)}</dd><dt>Issued</dt><dd>${escapeHtml(formatDate(inv.issued_on))}</dd>
<dt>Due</dt><dd>${escapeHtml(formatDate(inv.due_on))}</dd>${inv.engagement_reference ? `<dt>Engagement</dt><dd>${escapeHtml(inv.engagement_reference)}</dd>` : ''}
<dt>Status</dt><dd class="status-${escapeHtml(inv.status)}">${escapeHtml(inv.status.toUpperCase())}</dd></dl></div></header>
<section class="bill-to"><h3>Bill to</h3><p><strong>${escapeHtml(client.name)}</strong>${client.contact_name ? `<br>Attn: ${escapeHtml(client.contact_name)}` : ''}
${client.address ? `<br>${escapeHtml(client.address).replace(/\n/g, '<br>')}` : ''}${client.tax_id ? `<br>Tax ID: ${escapeHtml(client.tax_id)}` : ''}</p></section>
<table><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr></thead><tbody>
${items.map((i) => `<tr><td>${escapeHtml(i.description)}</td><td class="num">${i.quantity}</td><td class="num">${m(i.unit_price_cents)}</td><td class="num">${m(i.amount_cents)}</td></tr>`).join('') || '<tr><td colspan="4">No line items</td></tr>'}
</tbody><tfoot><tr><td colspan="3">Subtotal</td><td class="num">${m(inv.subtotal_cents)}</td></tr>
<tr><td colspan="3">Tax (${(inv.tax_rate_bp / 100).toFixed(2)}%)</td><td class="num">${m(inv.tax_cents)}</td></tr>
<tr class="total"><td colspan="3">Total due</td><td class="num">${m(inv.total_cents)}</td></tr></tfoot></table>
${inv.status !== 'paid' && (inv.payment_link || s.payment_instructions) ? `<section class="pay"><h3>How to pay</h3>
${inv.payment_link ? `<p><strong>Online (mobile money or card):</strong> <a href="${escapeHtml(inv.payment_link)}">${escapeHtml(inv.payment_link)}</a></p>` : ''}
${s.payment_instructions ? `<p>${escapeHtml(s.payment_instructions).replace(/\n/g, '<br>')}</p>` : ''}</section>` : ''}
${inv.notes ? `<section class="notes"><h3>Notes</h3><p>${escapeHtml(inv.notes).replace(/\n/g, '<br>')}</p></section>` : ''}
<p class="thanks">Thank you for your business.</p></main><script src="/admin/print.js"></script></body></html>`);
}));

/* ----------------------------------------------------------- generic CRUD */

function getResource(req) {
  const r = resources[req.params.resource];
  if (!r) throw new HttpError(404, 'Unknown resource');
  return r;
}

function can(req, r, kind) {
  const roles = kind === 'read' ? r.readRoles : kind === 'write' ? r.writeRoles : r.deleteRoles;
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'You do not have permission to do that');
}

function baseSelect(r) {
  return `SELECT t.*${r.select ? `, ${r.select}` : ''} FROM ${r.table} t ${r.joins || ''}`;
}

function shape(r, row) {
  if (!row) return row;
  const out = plain(row);
  for (const c of r.hiddenColumns) delete out[c];
  return r.decorate ? r.decorate(out) : out;
}

function findOne(r, id) {
  return shape(r, db.get().prepare(`${baseSelect(r)} WHERE t.id = ?`).get(id));
}

function buildWhere(r, query) {
  const where = [];
  const params = [];
  if (query.q && r.search.length) {
    const like = `%${String(query.q).slice(0, 100).replace(/[%_\\]/g, (c) => '\\' + c)}%`;
    where.push(`(${r.search.map((c) => `${c} LIKE ? ESCAPE '\\'`).join(' OR ')})`);
    params.push(...r.search.map(() => like));
  }
  for (const f of r.filters) {
    const v = query[f];
    if (v === undefined || v === '') continue;
    if (v === 'none') { where.push(`t.${f} IS NULL`); continue; }
    const values = String(v).split(',').slice(0, 20);
    where.push(`t.${f} IN (${values.map(() => '?').join(',')})`);
    params.push(...values);
  }
  if (r.dateField) {
    if (query.from) { where.push(`t.${r.dateField} >= ?`); params.push(String(query.from)); }
    if (query.to) { where.push(`t.${r.dateField} < ?`); params.push(String(query.to)); }
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

function checkRefs(r, data) {
  for (const [k, v] of Object.entries(data)) {
    const spec = r.fields[k];
    if (spec?.type === 'ref' && v !== null && v !== undefined) {
      if (!db.get().prepare(`SELECT 1 FROM ${spec.ref} WHERE id = ?`).get(v)) {
        throw new HttpError(400, `${spec.label || k} does not exist`, { [k]: 'Not found' });
      }
    }
  }
}

function handleSqlError(err) {
  const msg = String(err.message || '');
  if (/UNIQUE constraint failed: \w+\.(\w+)/.test(msg)) {
    const col = msg.match(/UNIQUE constraint failed: \w+\.(\w+)/)[1];
    return new HttpError(409, `That ${col.replace(/_/g, ' ')} is already in use`, { [col]: 'Already in use' });
  }
  if (/FOREIGN KEY constraint failed/.test(msg)) return new HttpError(409, 'This record is linked to other records and cannot be changed that way');
  if (/CHECK constraint failed/.test(msg)) return new HttpError(400, 'One of the values is not allowed');
  return err;
}

router.get('/:resource', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'read');
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 500);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const { sql, params } = buildWhere(r, req.query);
  const total = db.get().prepare(`SELECT COUNT(*) AS n FROM ${r.table} t ${r.joins || ''} ${sql}`).get(...params).n;
  const rows = db.get().prepare(`${baseSelect(r)} ${sql} ORDER BY ${r.order} LIMIT ? OFFSET ?`)
    .all(...params, limit, (page - 1) * limit).map((row) => shape(r, row));
  res.json({ rows, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
}));

router.get('/:resource/export.csv', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'read');
  const { sql, params } = buildWhere(r, req.query);
  const rows = db.get().prepare(`${baseSelect(r)} ${sql} ORDER BY ${r.order} LIMIT 50000`).all(...params).map((row) => shape(r, row));
  audit(req, 'export.csv', r.name, null, { rows: rows.length });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${r.name}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(toCsv(rows));
}));

router.get('/:resource/:id', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'read');
  const row = findOne(r, Number(req.params.id));
  if (!row) throw new HttpError(404, `${r.singular} not found`);
  res.json(row);
}));

router.post('/:resource', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'write');
  const { data, errors, ok } = validate(r.fields, req.body);
  if (!ok) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  checkRefs(r, data);
  if (r.beforeCreate) r.beforeCreate(data, req);
  const keys = Object.keys(data);
  let id;
  try {
    const result = db.get().prepare(`INSERT INTO ${r.table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`)
      .run(...keys.map((k) => data[k]));
    id = Number(result.lastInsertRowid);
  } catch (err) { throw handleSqlError(err); }
  audit(req, `${r.name}.create`, r.name, id);
  res.status(201).json(findOne(r, id));
}));

router.patch('/:resource/:id', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'write');
  const id = Number(req.params.id);
  const existing = plain(db.get().prepare(`SELECT * FROM ${r.table} WHERE id = ?`).get(id));
  if (!existing) throw new HttpError(404, `${r.singular} not found`);
  const { data, errors, ok } = validate(r.fields, req.body, { partial: true });
  if (!ok) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  for (const [k, spec] of Object.entries(r.fields)) {
    if (spec.required && k in data && (data[k] === null || data[k] === '')) throw new HttpError(400, `${spec.label || k} is required`, { [k]: 'Required' });
  }
  checkRefs(r, data);
  if (r.beforeUpdate) r.beforeUpdate(data, existing, req);
  const keys = Object.keys(data);
  if (keys.length) {
    const hasUpdatedAt = 'updated_at' in existing;
    try {
      db.get().prepare(`UPDATE ${r.table} SET ${keys.map((k) => `${k} = ?`).join(', ')}${hasUpdatedAt ? ', updated_at = ?' : ''} WHERE id = ?`)
        .run(...keys.map((k) => data[k]), ...(hasUpdatedAt ? [nowSql()] : []), id);
    } catch (err) { throw handleSqlError(err); }
    const changes = {};
    for (const k of keys) if (existing[k] !== data[k]) changes[k] = { from: existing[k], to: data[k] };
    if (Object.keys(changes).length) {
      // Don't write long text bodies into the audit trail
      for (const k of Object.keys(changes)) if (['text'].includes(r.fields[k]?.type)) changes[k] = '(changed)';
      audit(req, `${r.name}.update`, r.name, id, changes);
    }
  }
  res.json(findOne(r, id));
}));

router.delete('/:resource/:id', wrap((req, res) => {
  const r = getResource(req);
  can(req, r, 'delete');
  const id = Number(req.params.id);
  const existing = plain(db.get().prepare(`SELECT * FROM ${r.table} WHERE id = ?`).get(id));
  if (!existing) throw new HttpError(404, `${r.singular} not found`);
  if (r.deleteGuard) r.deleteGuard(existing);
  try {
    db.tx((d) => {
      if (r.afterDelete) r.afterDelete(existing);
      d.prepare(`DELETE FROM ${r.table} WHERE id = ?`).run(id);
      d.prepare('DELETE FROM notes WHERE entity_type = ? AND entity_id = ?').run(r.name, id);
    });
  } catch (err) { throw handleSqlError(err); }
  audit(req, `${r.name}.delete`, r.name, id, { [r.display]: existing[r.display] });
  res.json({ ok: true });
}));

module.exports = router;
