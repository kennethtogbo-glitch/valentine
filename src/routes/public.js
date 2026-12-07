'use strict';
const express = require('express');
const db = require('../db');
const config = require('../config');
const settings = require('../settings');
const views = require('../views');
const mailer = require('../mailer');
const hubspot = require('../hubspot');
const { validate } = require('../validate');
const { rateLimit } = require('../security');
const { HttpError, randomToken, escapeHtml, formatDate } = require('../util');

const router = express.Router();
const plain = db.plain;
const all = (sql, ...p) => db.get().prepare(sql).all(...p).map(plain);
const one = (sql, ...p) => plain(db.get().prepare(sql).get(...p));

const formLimiter = rateLimit({ windowMs: 60 * 60_000, max: 10, message: 'Too many submissions from your network. Please email us instead.' });
router.formLimiter = formLimiter;

/** Site settings plus flags that decide which optional sections appear in the navigation. */
function site() {
  const s = settings.getAll();
  s._hasTeam = Boolean(one('SELECT 1 AS x FROM team_members WHERE published = 1 LIMIT 1'));
  s._hasPosts = Boolean(one("SELECT 1 AS x FROM posts WHERE status = 'published' AND published_at <= datetime('now') LIMIT 1"));
  return s;
}

const wrap = (fn) => (req, res, next) => { try { fn(req, res, next); } catch (err) { next(err); } };

const publishedServices = () => all('SELECT id, slug, title, summary FROM services WHERE published = 1 ORDER BY sort_order, title');
const publishedPackages = () => all('SELECT * FROM packages WHERE published = 1 ORDER BY sort_order, name');
const publishedTeam = () => all('SELECT id, slug, name, position, photo_url FROM team_members WHERE published = 1 ORDER BY sort_order, name');
const POST_SELECT = `SELECT p.id, p.slug, p.title, p.excerpt, p.published_at, a.name AS author_name, a.slug AS author_slug
  FROM posts p LEFT JOIN team_members a ON a.id = p.author_id
  WHERE p.status = 'published' AND p.published_at <= datetime('now')`;

function send(res, html, status = 200) {
  res.status(status).type('html').send(html);
}

/* --------------------------------------------------------------- pages */

router.get('/', wrap((req, res) => {
  send(res, views.home(site(), {
    services: publishedServices(),
    packages: publishedPackages(),
    posts: all(`${POST_SELECT} ORDER BY p.published_at DESC LIMIT 3`),
  }));
}));

router.get('/services', wrap((req, res) => send(res, views.servicesIndex(site(), publishedServices()))));

router.get('/services/:slug', wrap((req, res, next) => {
  const sv = one('SELECT * FROM services WHERE slug = ? AND published = 1', req.params.slug);
  if (!sv) return next();
  send(res, views.serviceDetail(site(), sv, publishedServices().filter((x) => x.id !== sv.id)));
}));

router.get('/pricing', wrap((req, res) => send(res, views.pricing(site(), publishedPackages()))));
router.get('/how-we-work', wrap((req, res) => send(res, views.howWeWork(site()))));

router.get('/team', wrap((req, res) => send(res, views.teamIndex(site(), publishedTeam()))));

router.get('/team/:slug', wrap((req, res, next) => {
  const p = one('SELECT * FROM team_members WHERE slug = ? AND published = 1', req.params.slug);
  if (!p) return next();
  send(res, views.teamDetail(site(), p, all(`${POST_SELECT} AND p.author_id = ? ORDER BY p.published_at DESC LIMIT 5`, p.id)));
}));

router.get('/insights', wrap((req, res) => {
  const perPage = 10;
  const total = one(`SELECT COUNT(*) AS n FROM (${POST_SELECT})`).n;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(Number(req.query.page) || 1, 1), pages);
  const posts = all(`${POST_SELECT} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`, perPage, (page - 1) * perPage);
  send(res, views.insightsIndex(site(), posts, { page, pages }));
}));

router.get('/insights/:slug', wrap((req, res, next) => {
  const p = one(`SELECT p.*, a.name AS author_name, a.slug AS author_slug FROM posts p LEFT JOIN team_members a ON a.id = p.author_id
    WHERE p.slug = ? AND p.status = 'published' AND p.published_at <= datetime('now')`, req.params.slug);
  if (!p) return next();
  send(res, views.insightDetail(site(), p));
}));

router.get('/about', wrap((req, res) => send(res, views.about(site()))));
router.get('/contact', wrap((req, res) => send(res, views.contact(site(), publishedServices(), publishedPackages(), req.query))));
router.get('/book', wrap((req, res) => send(res, views.book(site(), publishedServices(), publishedPackages(), req.query))));
router.get('/privacy', wrap((req, res) => send(res, views.privacy(site()))));

router.get('/unsubscribe', wrap((req, res) => {
  const token = String(req.query.token || '');
  const sub = token && one('SELECT * FROM subscribers WHERE unsubscribe_token = ?', token);
  const s = site();
  if (!sub) {
    const m = views.message(s, { title: 'Link not recognised', text: 'This unsubscribe link is invalid or has expired.', status: 404 });
    return send(res, m.html, m.status);
  }
  db.get().prepare("UPDATE subscribers SET status = 'unsubscribed', updated_at = datetime('now') WHERE id = ?").run(sub.id);
  send(res, views.message(s, { title: 'You have been unsubscribed', text: `${sub.email} will no longer receive insights from us.` }).html);
}));

router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
});

router.get('/sitemap.xml', wrap((req, res) => {
  const urls = ['/', '/services', '/pricing', '/how-we-work', '/insights', '/about', '/contact', '/book', '/privacy']
    .map((p) => ({ loc: p }))
    .concat(all('SELECT slug, updated_at FROM services WHERE published = 1').map((r) => ({ loc: `/services/${r.slug}`, lastmod: r.updated_at })))
    .concat(all('SELECT slug, updated_at FROM team_members WHERE published = 1').map((r) => ({ loc: `/team/${r.slug}`, lastmod: r.updated_at })))
    .concat(all(`SELECT slug, updated_at FROM posts WHERE status = 'published' AND published_at <= datetime('now')`).map((r) => ({ loc: `/insights/${r.slug}`, lastmod: r.updated_at })));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(config.siteUrl + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`);
}));

/* ----------------------------------------------------------- public API */

const api = express.Router();

api.get('/services', wrap((req, res) => res.json({ rows: publishedServices() })));
api.get('/packages', wrap((req, res) => res.json({ rows: publishedPackages() })));
api.get('/team', wrap((req, res) => res.json({ rows: publishedTeam() })));
api.get('/posts', wrap((req, res) => res.json({ rows: all(`${POST_SELECT} ORDER BY p.published_at DESC LIMIT 50`) })));
api.get('/health', (req, res) => {
  db.get().prepare('SELECT 1').get();
  res.json({ ok: true, time: new Date().toISOString() });
});

/** Silently accept bot submissions (honeypot filled) so bots don't learn to adapt. */
function isBot(body) {
  return Boolean(body && body.website);
}

function requireConsent(body) {
  if (!(body && (body.consent === true || body.consent === 'on' || body.consent === '1'))) {
    throw new HttpError(400, 'Please confirm you agree to the privacy notice', { consent: 'Required' });
  }
}

function validServiceId(id) {
  return id && one('SELECT id, title FROM services WHERE id = ? AND published = 1', id);
}

function validPackageId(id) {
  return id && one('SELECT id, name FROM packages WHERE id = ? AND published = 1', id);
}

api.post('/inquiries', formLimiter, wrap((req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const { data, errors, ok } = validate({
    name: { type: 'string', required: true, max: 120, label: 'Name' },
    email: { type: 'email', required: true, label: 'Email' },
    phone: { type: 'phone', label: 'Phone' },
    company: { type: 'string', max: 160, label: 'Organisation' },
    service_id: { type: 'ref', label: 'Area of interest' },
    package_id: { type: 'ref', label: 'Package' },
    message: { type: 'text', required: true, min: 10, max: 5000, label: 'Message' },
  }, req.body);
  if (!ok) throw new HttpError(400, 'Please check the highlighted fields', errors);
  requireConsent(req.body);
  const service = validServiceId(data.service_id);
  const pkg = validPackageId(data.package_id);
  const r = db.get().prepare(`INSERT INTO inquiries (name, email, phone, company, service_id, package_id, message, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'website')`).run(data.name, data.email, data.phone ?? null, data.company ?? null, service ? service.id : null, pkg ? pkg.id : null, data.message);
  const id = Number(r.lastInsertRowid);
  const s = site();
  mailer.queue(config.notifyEmail, `New inquiry #${id}: ${data.name}${data.company ? ` (${data.company})` : ''}`,
    `${data.name} <${data.email}>${data.phone ? `\nPhone: ${data.phone}` : ''}\nService: ${service ? service.title : 'Not specified'}\nPackage: ${pkg ? pkg.name : 'Not specified'}\n\n${data.message}\n\nReview: ${config.siteUrl}/admin/#/inquiries/${id}`);
  hubspot.syncContact({ email: data.email, name: data.name, phone: data.phone, company: data.company, source: 'Website inquiry' });
  mailer.queue(data.email, `We've received your message — ${s.firm_name}`,
    `Dear ${data.name},\n\nThank you for contacting ${s.firm_name}. We will reply within two working days.\n\nIf you would rather talk now, book a 30-minute discovery call: ${s.booking_url || config.siteUrl + '/book'}\n\nKind regards,\n${s.firm_name}\n${s.phone}`);
  res.status(201).json({ ok: true, id });
}));

api.post('/appointments', formLimiter, wrap((req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const { data, errors, ok } = validate({
    name: { type: 'string', required: true, max: 120, label: 'Name' },
    email: { type: 'email', required: true, label: 'Email' },
    phone: { type: 'phone', label: 'Phone' },
    company: { type: 'string', max: 160, label: 'Company' },
    service_id: { type: 'ref', label: 'Topic' },
    package_id: { type: 'ref', label: 'Package' },
    scheduled_at: { type: 'datetime', required: true, label: 'Preferred date and time' },
    mode: { type: 'enum', values: ['video', 'phone', 'in_person'], default: 'video', label: 'Format' },
    notes: { type: 'text', max: 3000, label: 'Notes' },
  }, req.body);
  if (!ok) throw new HttpError(400, 'Please check the highlighted fields', errors);
  requireConsent(req.body);
  const when = new Date(data.scheduled_at.replace(' ', 'T') + 'Z');
  const now = Date.now();
  if (when.getTime() < now + 60 * 60_000) throw new HttpError(400, 'Please choose a time at least one hour from now', { scheduled_at: 'Too soon' });
  if (when.getTime() > now + 180 * 86400_000) throw new HttpError(400, 'Please choose a date within the next six months', { scheduled_at: 'Too far ahead' });
  const service = validServiceId(data.service_id);
  const pkg = validPackageId(data.package_id);
  const r = db.get().prepare(`INSERT INTO appointments (name, email, phone, company, service_id, package_id, scheduled_at, duration_minutes, mode, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, 30, ?, ?)`).run(data.name, data.email, data.phone ?? null, data.company ?? null, service ? service.id : null, pkg ? pkg.id : null, data.scheduled_at, data.mode, data.notes ?? null);
  hubspot.syncContact({ email: data.email, name: data.name, phone: data.phone, company: data.company, source: 'Discovery call request' });
  const id = Number(r.lastInsertRowid);
  const s = site();
  const whenText = `${formatDate(data.scheduled_at, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} UTC`;
  mailer.queue(config.notifyEmail, `Discovery call request #${id}: ${data.name}${data.company ? ` (${data.company})` : ''}`,
    `${data.name} <${data.email}> requested a ${data.mode.replace('_', ' ')} discovery call on ${whenText}.\nTopic: ${service ? service.title : 'Not specified'}\n\n${data.notes || ''}\n\nConfirm: ${config.siteUrl}/admin/#/appointments/${id}`);
  mailer.queue(data.email, `Discovery call request received — ${s.firm_name}`,
    `Dear ${data.name},\n\nThank you for requesting a discovery call on ${whenText}. We will confirm the time by email within one working day.\n\nKind regards,\n${s.firm_name}`);
  res.status(201).json({ ok: true, id });
}));

api.post('/subscribe', formLimiter, wrap((req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const { data, errors, ok } = validate({ email: { type: 'email', required: true, label: 'Email' } }, req.body);
  if (!ok) throw new HttpError(400, errors.email, errors);
  const existing = one('SELECT * FROM subscribers WHERE email = ?', data.email);
  if (existing) {
    if (existing.status !== 'subscribed') {
      db.get().prepare("UPDATE subscribers SET status = 'subscribed', updated_at = datetime('now') WHERE id = ?").run(existing.id);
    }
  } else {
    db.get().prepare('INSERT INTO subscribers (email, unsubscribe_token) VALUES (?, ?)').run(data.email, randomToken(24));
  }
  // Same response either way: don't reveal whether an address was already on the list.
  res.status(201).json({ ok: true });
}));

module.exports = { pages: router, api };
