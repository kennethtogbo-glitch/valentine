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
const { HttpError, randomToken, escapeHtml, formatDate, sha256 } = require('../util');
const crypto = require('node:crypto');
const { SOCIAL_SOURCES, LEAD_SOURCES } = require('../resources');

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
api.get('/packages', wrap((req, res) => {
  const hide = String(settings.getAll().show_prices || 'yes').toLowerCase() === 'no';
  res.json({ rows: publishedPackages().map((p) => (hide ? { ...p, price_label: null, price_cents: null, price_xof: null, price_ngn: null, price_ghs: null, price_eur: null } : p)) });
}));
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

/* Website forms send first and last name separately; records keep one full name.
   Required dropdowns accept "unsure" (stored as no choice). */
const NAME_FIELDS = {
  first_name: { type: 'string', required: true, max: 60, label: 'First name' },
  last_name: { type: 'string', required: true, max: 60, label: 'Last name' },
};

function fullName(data) {
  return `${data.first_name} ${data.last_name}`.trim();
}

function choice(body, key, label, errors) {
  const v = body[key];
  if (v === undefined || v === null || String(v).trim() === '') {
    errors[key] = `${label} is required`;
    return;
  }
  if (String(v).trim() === 'unsure') delete body[key];
}

function formFields(body, spec, choices) {
  const extra = {};
  for (const [key, label] of choices) choice(body, key, label, extra);
  const result = validate({ ...NAME_FIELDS, ...spec }, body);
  Object.assign(result.errors, extra);
  if (Object.keys(extra).length) result.ok = false;
  if (result.ok) result.data.name = fullName(result.data);
  return result;
}

api.post('/inquiries', formLimiter, wrap((req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const { data, errors, ok } = formFields(req.body, {
    email: { type: 'email', required: true, label: 'Email' },
    phone: { type: 'phone', required: true, label: 'Phone' },
    company: { type: 'string', required: true, max: 160, label: 'Organisation' },
    service_id: { type: 'ref', label: 'Area of interest' },
    package_id: { type: 'ref', label: 'Package' },
    message: { type: 'text', required: true, min: 10, max: 5000, label: 'Message' },
  }, [['service_id', 'Area of interest'], ['package_id', 'Package']]);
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
  hubspot.syncContact({ email: data.email, name: data.name, phone: data.phone, company: data.company, source: 'Website inquiry', lead: true, leadSource: 'website' });
  mailer.queue(data.email, `We've received your message — ${s.firm_name}`,
    `Dear ${data.name},\n\nThank you for contacting ${s.firm_name}. We will reply within two working days.\n\nIf you would rather talk now, book a 30-minute discovery call: ${s.booking_url || config.siteUrl + '/book'}\n\nKind regards,\n${s.firm_name}\n${s.phone}`);
  res.status(201).json({ ok: true, id });
}));

/* ------------------------------------------------- social media leads */
/**
 * POST /api/leads — for automation tools (Make, Zapier, n8n) that forward leads from Facebook and
 * Instagram lead ads, LinkedIn lead-gen forms, TikTok lead forms or a WhatsApp/Messenger bot.
 * Authenticated with LEADS_API_KEY (header `Authorization: Bearer <key>` or `X-Api-Key: <key>`).
 * Accepts flat JSON with common field names, or Meta's `field_data` array. Retries are safe:
 * the same `lead_id` from the same platform is stored once.
 */
const leadLimiter = rateLimit({ windowMs: 60 * 60_000, max: 600, message: 'Too many leads from this address.' });
router.leadLimiter = leadLimiter;

const SOURCE_ALIASES = [
  [/^(fb|meta|facebook)/, 'facebook'], [/^(ig|insta)/, 'instagram'], [/^(li|linkedin)/, 'linkedin'],
  [/^(tt|tiktok)/, 'tiktok'], [/^(wa|whatsapp)/, 'whatsapp'], [/^(x|twitter)$/, 'x'], [/^(yt|youtube)/, 'youtube'],
];
function leadSource(v) {
  const s = String(v || '').trim().toLowerCase();
  if (LEAD_SOURCES.includes(s)) return s;
  for (const [re, name] of SOURCE_ALIASES) if (re.test(s)) return name;
  return 'social';
}

function leadKeyOk(req) {
  if (!config.leadsApiKey) return false;
  const auth = req.get('authorization') || '';
  const given = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (req.get('x-api-key') || '').trim();
  if (!given) return false;
  // Compare digests so the comparison takes the same time whatever the input length.
  return crypto.timingSafeEqual(Buffer.from(sha256(given), 'hex'), Buffer.from(sha256(config.leadsApiKey), 'hex'));
}

function flattenLead(body) {
  const out = {};
  const add = (k, v) => {
    const key = String(k).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    if (v === undefined || v === null || typeof v === 'object') return;
    if (key && out[key] === undefined && String(v).trim() !== '') out[key] = String(v).trim();
  };
  for (const [k, v] of Object.entries(body || {})) {
    if (k === 'field_data' && Array.isArray(v)) v.forEach((f) => f && add(f.name, Array.isArray(f.values) ? f.values[0] : f.value));
    else if ((k === 'answers' || k === 'fields') && v && typeof v === 'object' && !Array.isArray(v)) Object.entries(v).forEach(([a, b]) => add(a, b));
    else add(k, v);
  }
  return out;
}
const pick = (o, ...keys) => { for (const k of keys) if (o[k]) return o[k]; return undefined; };

api.post('/leads', leadLimiter, wrap((req, res) => {
  if (!config.leadsApiKey) throw new HttpError(503, 'Lead import is not configured on this server');
  if (!leadKeyOk(req)) throw new HttpError(401, 'Invalid or missing API key');
  const f = flattenLead(req.body);
  const first = pick(f, 'first_name', 'firstname', 'given_name');
  const last = pick(f, 'last_name', 'lastname', 'family_name', 'surname');
  const raw = {
    name: pick(f, 'full_name', 'name', 'fullname', 'contact_name') || [first, last].filter(Boolean).join(' ') || undefined,
    email: pick(f, 'email', 'email_address', 'work_email', 'e_mail'),
    phone: pick(f, 'phone', 'phone_number', 'mobile', 'mobile_number', 'whatsapp', 'whatsapp_number', 'telephone'),
    company: pick(f, 'company', 'company_name', 'organisation', 'organization', 'business_name', 'entreprise'),
    message: pick(f, 'message', 'comments', 'comment', 'question', 'notes', 'what_do_you_want_to_automate', 'need', 'besoin'),
    campaign: pick(f, 'campaign', 'campaign_name', 'ad_name', 'adset_name', 'form_name', 'utm_campaign'),
  };
  if (raw.email) raw.email = raw.email.toLowerCase();
  const { data, errors, ok } = validate({
    name: { type: 'string', max: 120, label: 'Name' },
    email: { type: 'email', label: 'Email' },
    phone: { type: 'phone', label: 'Phone' },
    company: { type: 'string', max: 160, label: 'Company' },
    message: { type: 'text', max: 5000, label: 'Message' },
    campaign: { type: 'string', max: 160, label: 'Campaign' },
  }, raw);
  if (!ok) throw new HttpError(400, 'Invalid lead', errors);
  if (!data.email && !data.phone) throw new HttpError(400, 'A lead needs an email or a phone number', { email: 'Email or phone required' });
  const source = leadSource(pick(f, 'source', 'platform', 'channel', 'utm_source'));
  const externalId = (pick(f, 'lead_id', 'leadgen_id', 'external_id', 'id') || '').slice(0, 120) || null;
  const name = data.name || (data.email ? data.email.split('@')[0] : 'Lead') ;
  const d = db.get();

  // Retries of the same lead, or the same person again within 7 days, are not stored twice.
  const existing = (externalId && one('SELECT id FROM inquiries WHERE source = ? AND external_id = ?', source, externalId))
    || one(`SELECT id FROM inquiries WHERE created_at >= datetime('now', '-7 days') AND ((? IS NOT NULL AND email = ?) OR (? IS NOT NULL AND phone = ?)) ORDER BY id DESC LIMIT 1`,
      data.email ?? null, data.email ?? null, data.phone ?? null, data.phone ?? null);
  if (existing) {
    if (!externalId || !one('SELECT 1 AS x FROM inquiries WHERE id = ? AND external_id = ?', existing.id, externalId)) {
      d.prepare('INSERT INTO notes (entity_type, entity_id, body) VALUES (?, ?, ?)').run('inquiries', existing.id,
        `Same person came in again via ${source}${data.campaign ? ` (${data.campaign})` : ''}.${data.message ? `\n\n${data.message}` : ''}`);
    }
    return res.status(200).json({ ok: true, id: existing.id, duplicate: true });
  }

  const r = d.prepare(`INSERT INTO inquiries (name, email, phone, company, message, source, campaign, external_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(name, data.email ?? null, data.phone ?? null, data.company ?? null, data.message ?? '', source, data.campaign ?? null, externalId);
  const id = Number(r.lastInsertRowid);

  // A lead from someone already on the outreach list means they replied.
  if (data.email) {
    d.prepare(`UPDATE prospects SET stage = 'replied', updated_at = datetime('now') WHERE email = ? AND stage IN ('new','queued','contacted')`).run(data.email);
  }
  mailer.queue(config.notifyEmail, `New ${source} lead #${id}: ${name}${data.company ? ` (${data.company})` : ''}`,
    `${name}${data.email ? ` <${data.email}>` : ''}${data.phone ? `\nPhone: ${data.phone}` : ''}${data.company ? `\nCompany: ${data.company}` : ''}\nSource: ${source}${data.campaign ? ` · ${data.campaign}` : ''}\n\n${data.message || '(no message)'}\n\nReply fast: leads from social media go cold within hours.\nReview: ${config.siteUrl}/admin/#/inquiries/${id}`);
  if (data.email) {
    const s = site();
    mailer.queue(data.email, `Thank you for your interest — ${s.firm_name}`,
      `Hello ${name},\n\nThank you for getting in touch with ${s.firm_name}. We will contact you within one working day.\n\nIf you would like to talk sooner, book a 30-minute discovery call: ${s.booking_url || config.siteUrl + '/book'}\n\nKind regards,\n${s.firm_name}\n${s.phone}`);
  }
  hubspot.syncContact({ email: data.email, name, phone: data.phone, company: data.company, source: `Lead (${source})`, lead: true, leadSource: source });
  res.status(201).json({ ok: true, id, source });
}));

api.post('/appointments', formLimiter, wrap((req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const { data, errors, ok } = formFields(req.body, {
    email: { type: 'email', required: true, label: 'Email' },
    phone: { type: 'phone', required: true, label: 'Phone' },
    company: { type: 'string', required: true, max: 160, label: 'Company' },
    service_id: { type: 'ref', label: 'Topic' },
    package_id: { type: 'ref', label: 'Package' },
    scheduled_at: { type: 'datetime', required: true, label: 'Preferred date and time' },
    mode: { type: 'enum', values: ['video', 'phone', 'in_person'], required: true, label: 'Format' },
    notes: { type: 'text', required: true, max: 3000, label: 'Notes' },
  }, [['service_id', 'Topic'], ['package_id', 'Package']]);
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
  hubspot.syncContact({ email: data.email, name: data.name, phone: data.phone, company: data.company, source: 'Discovery call request', leadSource: 'website' });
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
  const { data, errors, ok } = validate({ ...NAME_FIELDS, email: { type: 'email', required: true, label: 'Email' } }, req.body);
  if (!ok) throw new HttpError(400, Object.values(errors)[0], errors);
  const existing = one('SELECT * FROM subscribers WHERE email = ?', data.email);
  if (existing) {
    if (existing.status !== 'subscribed') {
      db.get().prepare("UPDATE subscribers SET status = 'subscribed', updated_at = datetime('now') WHERE id = ?").run(existing.id);
    }
    db.get().prepare("UPDATE subscribers SET first_name = ?, last_name = ?, updated_at = datetime('now') WHERE id = ?").run(data.first_name, data.last_name, existing.id);
  } else {
    db.get().prepare('INSERT INTO subscribers (email, first_name, last_name, unsubscribe_token) VALUES (?, ?, ?, ?)').run(data.email, data.first_name, data.last_name, randomToken(24));
  }
  // Same response either way: don't reveal whether an address was already on the list.
  res.status(201).json({ ok: true });
}));

module.exports = { pages: router, api };
