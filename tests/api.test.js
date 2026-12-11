'use strict';
process.env.DB_FILE = ':memory:';
process.env.NODE_ENV = 'test';
process.env.LEADS_API_KEY = 'test-leads-key-0123456789abcdef';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/db');
const { hashPassword } = require('../src/util');
const { createApp } = require('../src/app');
const { seedIfEmpty } = require('../src/seed');
const publicRoutes = require('../src/routes/public');
const adminRoutes = require('../src/routes/admin');

let server, base;

before(async () => {
  db.open(':memory:');
  process.env.ADMIN_PASSWORD = 'unused-seed-password';
  seedIfEmpty();
  db.get().prepare("DELETE FROM users").run();
  db.get().prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Ada Admin', 'admin@test.io', ?, 'admin')").run(hashPassword('admin-password-1'));
  db.get().prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Sam Staff', 'staff@test.io', ?, 'staff')").run(hashPassword('staff-password-1'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => { server.close(); db.close(); });

function resetLimits() { publicRoutes.pages.formLimiter.reset(); publicRoutes.pages.leadLimiter.reset(); adminRoutes.loginLimiter.reset(); }

async function req(method, path, { body, cookie, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const type = res.headers.get('content-type') || '';
  const data = type.includes('json') ? await res.json() : await res.text();
  return { status: res.status, data, headers: res.headers };
}

async function login(email, password) {
  resetLimits();
  const r = await req('POST', '/api/admin/auth/login', { body: { email, password } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.headers.get('set-cookie').split(';')[0];
}

test('public pages render with security headers', async () => {
  for (const p of ['/', '/services', '/services/ai-agents', '/pricing', '/how-we-work', '/insights', '/about', '/contact', '/book', '/privacy', '/sitemap.xml', '/robots.txt']) {
    const r = await req('GET', p);
    assert.equal(r.status, 200, p);
  }
  const home = await req('GET', '/');
  assert.match(home.data, /Akouete &amp; Partners/);
  assert.match((await req('GET', '/pricing')).data, /Pilot/);
  const pk = await req('GET', '/api/packages');
  assert.ok(pk.data.rows.length >= 3 && pk.data.rows.some((p) => p.billing_type === 'pilot'));
  assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.equal((await req('GET', '/services/does-not-exist')).status, 404);
  assert.equal((await req('GET', '/api/nope')).status, 404);
});

test('contact form validates, stores the inquiry and queues emails', async () => {
  resetLimits();
  let r = await req('POST', '/api/inquiries', { body: { first_name: '', email: 'bad', message: 'short' } });
  assert.equal(r.status, 400);
  const f = r.data.fields;
  assert.ok(f.first_name && f.last_name && f.email && f.message && f.company && f.phone && f.service_id && f.package_id, JSON.stringify(f));

  const ok = { first_name: 'Jo <script>', last_name: 'Mensah', email: 'Jo@Example.com', company: 'Jo Co', phone: '+228 90 00 00 00',
    service_id: 1, package_id: 'unsure', message: 'Need help with a contract please' };
  r = await req('POST', '/api/inquiries', { body: ok });
  assert.equal(r.status, 400, 'consent is required');

  r = await req('POST', '/api/inquiries', { body: { ...ok, consent: true } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  const row = db.get().prepare('SELECT * FROM inquiries WHERE id = ?').get(r.data.id);
  assert.equal(row.email, 'jo@example.com');
  assert.equal(row.name, 'Jo <script> Mensah');
  assert.equal(row.package_id, null, '"Not sure yet" stores no package');
  assert.equal(row.status, 'new');
  const mails = db.get().prepare('SELECT * FROM outbox').all();
  assert.ok(mails.length >= 2);

  // Honeypot: accepted silently, not stored
  const before = db.get().prepare('SELECT COUNT(*) n FROM inquiries').get().n;
  r = await req('POST', '/api/inquiries', { body: { ...ok, consent: true, website: 'http://spam' } });
  assert.equal(r.status, 201);
  assert.equal(db.get().prepare('SELECT COUNT(*) n FROM inquiries').get().n, before);
});

test('social media leads: webhook auth, field mapping, dedupe and prospect match', async () => {
  const key = { Authorization: 'Bearer test-leads-key-0123456789abcdef' };
  const lead = { full_name: 'Afi Lead', email: 'Afi.Lead@Example.com', phone_number: '+228 90 11 22 33', company_name: 'Lead Co', platform: 'fb', campaign_name: 'Lead ad FR', lead_id: 'L-1' };
  assert.equal((await req('POST', '/api/leads', { body: lead })).status, 401);
  assert.equal((await req('POST', '/api/leads', { body: lead, headers: { Authorization: 'Bearer wrong' } })).status, 401);

  let r = await req('POST', '/api/leads', { body: lead, headers: key });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.source, 'facebook');
  const row = db.get().prepare('SELECT * FROM inquiries WHERE id = ?').get(r.data.id);
  assert.equal(row.email, 'afi.lead@example.com');
  assert.equal(row.company, 'Lead Co');
  assert.equal(row.campaign, 'Lead ad FR');
  assert.ok(db.get().prepare("SELECT 1 FROM outbox WHERE subject LIKE 'New facebook lead%'").get());

  // A retry of the same lead is not stored twice
  r = await req('POST', '/api/leads', { body: lead, headers: key });
  assert.equal(r.status, 200);
  assert.equal(r.data.duplicate, true);

  // Meta field_data format, phone only, Instagram
  r = await req('POST', '/api/leads', { headers: { 'X-Api-Key': 'test-leads-key-0123456789abcdef' }, body: {
    leadgen_id: 'IG-9', platform: 'instagram', field_data: [{ name: 'first_name', values: ['Yao'] }, { name: 'last_name', values: ['Test'] }, { name: 'phone_number', values: ['+228 91 00 00 00'] }] } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  const ig = db.get().prepare('SELECT * FROM inquiries WHERE id = ?').get(r.data.id);
  assert.equal(ig.name, 'Yao Test');
  assert.equal(ig.source, 'instagram');
  assert.equal(ig.email, null);

  // Needs an email or a phone
  assert.equal((await req('POST', '/api/leads', { headers: key, body: { full_name: 'Nobody' } })).status, 400);

  // Someone on the outreach list who comes in through social media is marked as replied
  db.get().prepare("INSERT INTO prospects (company, email, stage) VALUES ('Outreach Co', 'ceo@outreach-co.example', 'contacted')").run();
  r = await req('POST', '/api/leads', { headers: key, body: { name: 'CEO', email: 'ceo@outreach-co.example', source: 'linkedin' } });
  assert.equal(r.status, 201);
  assert.equal(db.get().prepare("SELECT stage FROM prospects WHERE email = 'ceo@outreach-co.example'").get().stage, 'replied');
});

test('prices can be hidden from the website', async () => {
  const admin = await login('admin@test.io', 'admin-password-1');
  assert.equal((await req('PUT', '/api/admin/settings', { cookie: admin, body: { show_prices: 'maybe' } })).status, 400);
  assert.equal((await req('PUT', '/api/admin/settings', { cookie: admin, body: { show_prices: 'no' } })).status, 200);
  let page = (await req('GET', '/pricing')).data;
  assert.doesNotMatch(page, /USD\u00a01,500|900\u202f000/);
  assert.match(page, /Fixed price, quoted after a call/);
  assert.equal((await req('GET', '/api/packages')).data.rows[0].price_cents, null);
  await req('PUT', '/api/admin/settings', { cookie: admin, body: { show_prices: 'yes' } });
  assert.match((await req('GET', '/pricing')).data, /USD\u00a01,500/);
  const integ = await req('GET', '/api/admin/integrations', { cookie: admin });
  assert.equal(integ.data.leads_webhook.configured, true);
});

test('pricing shows USD first, then EUR, FCFA, naira and cedis; conversion and invoices use the chosen currency', async () => {
  const page = (await req('GET', '/pricing')).data;
  assert.match(page, /class="cur-switch"/);
  const order = [...page.match(/<div class="cur-switch"[\s\S]*?<\/div>/)[0].matchAll(/data-cur="([A-Z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(order, ['USD', 'EUR', 'XOF', 'NGN', 'GHS']);
  assert.match(page, /<span class="amt" data-cur="USD"><span class="n">USD\u00a01,500<\/span><\/span>/, 'USD visible by default');
  assert.match(page, /<span class="amt" data-cur="XOF" hidden><span class="n">900\u202f000\u00a0FCFA<\/span><\/span>/);
  assert.match(page, /data-cur="NGN" hidden><small>From<\/small> <span class="n">₦900,000<\/span> <small>\/ month<\/small>/);

  const admin = await login('admin@test.io', 'admin-password-1');
  const pilot = db.get().prepare("SELECT id FROM packages WHERE slug = 'pilot'").get();
  const pid = Number(db.get().prepare("INSERT INTO prospects (company, email, stage) VALUES ('FCFA Client', 'boss@fcfa.example', 'call_booked')").run().lastInsertRowid);
  let r = await req('POST', `/api/admin/prospects/${pid}/convert`, { cookie: admin, body: { open_engagement: true, package_id: pilot.id, currency: 'XOF' } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const eng = (await req('GET', `/api/admin/engagements/${r.data.engagement_id}`, { cookie: admin })).data;
  assert.equal(eng.currency, 'XOF');
  assert.equal(eng.price_cents, 900000 * 100);
  assert.equal((await req('POST', `/api/admin/prospects/${pid}/convert`, { cookie: admin, body: {} })).status, 409);

  r = await req('POST', `/api/admin/engagements/${eng.id}/invoice-price`, { cookie: admin, body: { percent: 50 } });
  assert.equal(r.status, 201);
  await req('PUT', '/api/admin/settings', { cookie: admin, body: { payment_instructions: 'Flooz +228 99 99 99 99' } });
  const print = (await req('GET', `/api/admin/invoices/${r.data.invoice_id}/print`, { cookie: admin })).data;
  assert.match(print, /How to pay/);
  assert.match(print, /Flooz \+228 99 99 99 99/);
  assert.match(print, /450,000/);
  assert.equal((await req('PUT', '/api/admin/settings', { cookie: admin, body: { price_currency: 'JPY' } })).status, 400);
});

test('booking requires a future time', async () => {
  resetLimits();
  const past = new Date(Date.now() - 86400e3).toISOString();
  const base = { first_name: 'Ama', last_name: 'Doe', email: 'a@example.com', company: 'A Co', phone: '+228 90 00 00 00',
    service_id: 'unsure', package_id: 'unsure', mode: 'phone', notes: 'Invoices', consent: true };
  let r = await req('POST', '/api/appointments', { body: { ...base, scheduled_at: past } });
  assert.equal(r.status, 400);
  const future = new Date(Date.now() + 3 * 86400e3).toISOString();
  r = await req('POST', '/api/appointments', { body: { ...base, notes: '', scheduled_at: future } });
  assert.equal(r.status, 400, 'every field is required');
  r = await req('POST', '/api/appointments', { body: { ...base, scheduled_at: future } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(db.get().prepare('SELECT name FROM appointments WHERE id = ?').get(r.data.id).name, 'Ama Doe');
});

test('newsletter subscribe is idempotent and unsubscribe works', async () => {
  resetLimits();
  assert.equal((await req('POST', '/api/subscribe', { body: { email: 'reader@test.io' } })).status, 400, 'names are required');
  const who = { first_name: 'Kofi', last_name: 'Reader' };
  assert.equal((await req('POST', '/api/subscribe', { body: { ...who, email: 'reader@test.io' } })).status, 201);
  assert.equal((await req('POST', '/api/subscribe', { body: { ...who, email: 'READER@test.io' } })).status, 201);
  const sub = db.get().prepare("SELECT * FROM subscribers WHERE email = 'reader@test.io'").get();
  assert.ok(sub);
  assert.equal(sub.first_name, 'Kofi');
  const r = await req('GET', `/unsubscribe?token=${sub.unsubscribe_token}`);
  assert.equal(r.status, 200);
  assert.equal(db.get().prepare('SELECT status FROM subscribers WHERE id = ?').get(sub.id).status, 'unsubscribed');
});

test('form endpoints are rate limited', async () => {
  resetLimits();
  let last;
  for (let i = 0; i < 11; i++) last = await req('POST', '/api/subscribe', { body: { email: `r${i}@test.io` } });
  assert.equal(last.status, 429);
  resetLimits();
});

test('admin API requires authentication and rejects bad credentials', async () => {
  resetLimits();
  assert.equal((await req('GET', '/api/admin/inquiries')).status, 401);
  assert.equal((await req('POST', '/api/admin/auth/login', { body: { email: 'admin@test.io', password: 'wrong-password' } })).status, 401);
  const cookie = await login('admin@test.io', 'admin-password-1');
  const me = await req('GET', '/api/admin/auth/me', { cookie });
  assert.equal(me.data.user.email, 'admin@test.io');
  const set = (await req('POST', '/api/admin/auth/login', { body: { email: 'admin@test.io', password: 'admin-password-1' } })).headers.get('set-cookie');
  assert.match(set, /HttpOnly/);
  assert.match(set, /SameSite=Strict/);
});

test('admin API blocks cross-origin and non-JSON writes (CSRF)', async () => {
  const cookie = await login('admin@test.io', 'admin-password-1');
  let r = await req('POST', '/api/admin/clients', { cookie, body: { name: 'X' }, headers: { Origin: 'https://evil.example' } });
  assert.equal(r.status, 403);
  const res = await fetch(base + '/api/admin/clients', { method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'name=X' });
  assert.equal(res.status, 415);
});

test('full workflow: inquiry → client + engagement → time → invoice', async () => {
  const cookie = await login('staff@test.io', 'staff-password-1');
  const inquiry = db.get().prepare("SELECT id FROM inquiries ORDER BY id LIMIT 1").get();

  let r = await req('POST', `/api/admin/inquiries/${inquiry.id}/convert`, { cookie, body: { open_engagement: true, engagement_title: 'Invoice-processing agent' } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const { client_id, engagement_id } = r.data;
  assert.ok(client_id && engagement_id);
  r = await req('POST', `/api/admin/inquiries/${inquiry.id}/convert`, { cookie, body: {} });
  assert.equal(r.status, 409, 'cannot convert twice');

  r = await req('GET', `/api/admin/engagements/${engagement_id}`, { cookie });
  assert.match(r.data.reference, /^AP-\d{4}-\d{4}$/);
  assert.equal(r.data.client_id, client_id);

  r = await req('PATCH', `/api/admin/engagements/${engagement_id}`, { cookie, body: { hourly_rate_cents: 20000 } });
  assert.equal(r.status, 200);

  for (const minutes of [90, 30]) {
    r = await req('POST', '/api/admin/time_entries', { cookie, body: { engagement_id, minutes, description: 'Drafting' } });
    assert.equal(r.status, 201, JSON.stringify(r.data));
  }
  r = await req('POST', '/api/admin/time_entries', { cookie, body: { engagement_id, minutes: 0, description: 'x' } });
  assert.equal(r.status, 400);

  r = await req('POST', `/api/admin/engagements/${engagement_id}/invoice-time`, { cookie, body: {} });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.lines, 2);
  const invoiceId = r.data.invoice_id;

  r = await req('GET', `/api/admin/invoices/${invoiceId}`, { cookie });
  assert.equal(r.data.subtotal_cents, 40000); // 2h × 200.00
  r = await req('PATCH', `/api/admin/invoices/${invoiceId}`, { cookie, body: { tax_rate_bp: 1600, status: 'paid' } });
  assert.equal(r.data.total_cents, 46400);
  assert.ok(r.data.paid_on);

  r = await req('POST', `/api/admin/engagements/${engagement_id}/invoice-time`, { cookie, body: {} });
  assert.equal(r.status, 400, 'no unbilled time left');

  r = await req('GET', `/api/admin/invoices/${invoiceId}/print`, { cookie });
  assert.equal(r.status, 200);
  assert.match(r.data, /Total due/);

  // client with engagements cannot be deleted (admin only anyway)
  const admin = await login('admin@test.io', 'admin-password-1');
  r = await req('DELETE', `/api/admin/clients/${client_id}`, { cookie: admin });
  assert.equal(r.status, 409);
});

test('fixed-price pilot: price invoice in instalments', async () => {
  const cookie = await login('staff@test.io', 'staff-password-1');
  const pilot = db.get().prepare("SELECT id FROM packages WHERE billing_type = 'pilot'").get();
  const client = (await req('POST', '/api/admin/clients', { cookie, body: { name: 'Pilot Co', kind: 'organization' } })).data;
  let r = await req('POST', '/api/admin/engagements', { cookie, body: { title: 'Pilot', client_id: client.id, billing_type: 'pilot', package_id: pilot.id, price_cents: 150000, opened_on: '2026-12-01' } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.target_end_on, '2026-12-15', 'pilots run two weeks');
  const eid = r.data.id;
  r = await req('POST', `/api/admin/engagements/${eid}/invoice-price`, { cookie, body: { percent: 50 } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.match(r.data.number, /^INV-\d{4}-\d{4}$/);
  const inv = (await req('GET', `/api/admin/invoices/${r.data.invoice_id}`, { cookie })).data;
  assert.equal(inv.subtotal_cents, 75000);
  assert.equal((await req('POST', `/api/admin/engagements/${eid}/invoice-price`, { cookie, body: { percent: 0 } })).status, 400);
});

test('outreach: import dedupes, bulk updates and converts a prospect', async () => {
  const cookie = await login('staff@test.io', 'staff-password-1');
  let r = await req('POST', '/api/admin/prospects/import', { cookie, body: { campaign: 'Test wave', rows: [
    { company: 'Alpha Logistics', website: 'https://www.alpha-logistics.tg/', email: 'CEO@alpha-logistics.tg', country: 'TG', tier: 'a', __row: 2 },
    { company: 'Alpha Logistics', email: 'ceo@alpha-logistics.tg', __row: 3 },
    { company: 'Beta Bank', website: 'betabank.example', __row: 4 },
    { company: 'Beta Bank (HQ)', website: 'http://betabank.example/contact', __row: 5 },
    { company: '', email: 'x@y.z', __row: 6 },
    { company: 'Gamma', email: 'not-an-email', __row: 7 },
  ] } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.created, 2);
  assert.equal(r.data.duplicates, 2);
  assert.deepEqual(r.data.invalid.map((x) => x.row), [6, 7]);
  const alpha = db.get().prepare("SELECT * FROM prospects WHERE company = 'Alpha Logistics'").get();
  assert.equal(alpha.domain, 'alpha-logistics.tg');
  assert.equal(alpha.tier, 'A');
  assert.equal(alpha.campaign, 'Test wave');

  const ids = db.get().prepare("SELECT id FROM prospects WHERE campaign = 'Test wave'").all().map((x) => x.id);
  r = await req('POST', '/api/admin/prospects/bulk', { cookie, body: { ids, set: { stage: 'contacted' } } });
  assert.equal(r.status, 200);
  assert.equal(r.data.updated, 2);
  assert.ok(db.get().prepare('SELECT last_contacted_on FROM prospects WHERE id = ?').get(alpha.id).last_contacted_on);
  assert.equal((await req('POST', '/api/admin/prospects/bulk', { cookie, body: { ids, set: { stage: 'nonsense' } } })).status, 400);

  r = await req('POST', `/api/admin/prospects/${alpha.id}/convert`, { cookie, body: { open_engagement: true } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.ok(r.data.client_id && r.data.engagement_id);
  assert.equal(db.get().prepare('SELECT stage FROM prospects WHERE id = ?').get(alpha.id).stage, 'won');
  assert.equal((await req('POST', `/api/admin/prospects/${alpha.id}/convert`, { cookie, body: {} })).status, 409);

  const dash = (await req('GET', '/api/admin/dashboard', { cookie })).data;
  assert.ok(dash.counts.prospects_total >= 2);
  assert.ok(dash.outreach.some((x) => x.stage === 'won'));
});

test('CRUD: validation, filtering, search, notes and CSV export', async () => {
  const cookie = await login('staff@test.io', 'staff-password-1');
  let r = await req('POST', '/api/admin/clients', { cookie, body: { name: '', email: 'nope' } });
  assert.equal(r.status, 400);
  assert.ok(r.data.fields.name && r.data.fields.email);

  r = await req('POST', '/api/admin/clients', { cookie, body: { name: '=HYPERLINK("x")', kind: 'individual', status: 'prospect' } });
  assert.equal(r.status, 201);
  const id = r.data.id;

  r = await req('GET', '/api/admin/clients?status=prospect&q=HYPERLINK', { cookie });
  assert.equal(r.data.total, 1);

  r = await req('POST', '/api/admin/tasks', { cookie, body: { title: 'Call', engagement_id: 99999 } });
  assert.equal(r.status, 400, 'unknown references are rejected');

  r = await req('POST', '/api/admin/notes', { cookie, body: { entity_type: 'clients', entity_id: id, body: 'Met at conference' } });
  assert.equal(r.status, 201);
  r = await req('GET', `/api/admin/notes?entity_type=clients&entity_id=${id}`, { cookie });
  assert.equal(r.data.rows.length, 1);

  r = await req('GET', '/api/admin/clients/export.csv?status=prospect', { cookie });
  assert.equal(r.status, 200);
  assert.match(r.data, /'=HYPERLINK/, 'formula injection is neutralised');
});

test('role permissions are enforced', async () => {
  const staff = await login('staff@test.io', 'staff-password-1');
  assert.equal((await req('POST', '/api/admin/services', { cookie: staff, body: { title: 'New' } })).status, 403);
  assert.equal((await req('GET', '/api/admin/audit_log', { cookie: staff })).status, 403);
  assert.equal((await req('PUT', '/api/admin/settings', { cookie: staff, body: { firm_name: 'X' } })).status, 403);
  assert.equal((await req('POST', '/api/admin/users', { cookie: staff, body: { name: 'x', email: 'x@x.io', password: 'abcdefghijk' } })).status, 403);
  const c = (await req('POST', '/api/admin/clients', { cookie: staff, body: { name: 'Temp' } })).data;
  assert.equal((await req('DELETE', `/api/admin/clients/${c.id}`, { cookie: staff })).status, 403);

  const admin = await login('admin@test.io', 'admin-password-1');
  assert.equal((await req('DELETE', `/api/admin/clients/${c.id}`, { cookie: admin })).status, 200);
  const audit = await req('GET', '/api/admin/audit_log?action=clients.delete', { cookie: admin });
  assert.ok(audit.data.total >= 1);
});

test('CMS: publishing a post makes it public; settings update the site', async () => {
  const admin = await login('admin@test.io', 'admin-password-1');
  let r = await req('POST', '/api/admin/posts', { cookie: admin, body: { title: 'Hello World Update', body: '## Heading\n\n<b>raw</b> and **bold**', status: 'draft' } });
  assert.equal(r.status, 201);
  const post = r.data;
  assert.equal(post.slug, 'hello-world-update');
  assert.equal((await req('GET', `/insights/${post.slug}`)).status, 404);

  r = await req('PATCH', `/api/admin/posts/${post.id}`, { cookie: admin, body: { status: 'published' } });
  assert.ok(r.data.published_at);
  const page = await req('GET', `/insights/${post.slug}`);
  assert.equal(page.status, 200);
  assert.match(page.data, /&lt;b&gt;raw&lt;\/b&gt;/, 'raw HTML in markdown is escaped');
  assert.match(page.data, /<strong>bold<\/strong>/);

  r = await req('PUT', '/api/admin/settings', { cookie: admin, body: { tagline: 'Peace of mind, delivered.' } });
  assert.equal(r.status, 200);
  assert.match((await req('GET', '/')).data, /Peace of mind, delivered\./);
});

test('users: admin can manage, cannot lock themselves out; password change works', async () => {
  const admin = await login('admin@test.io', 'admin-password-1');
  const me = (await req('GET', '/api/admin/auth/me', { cookie: admin })).data.user;
  assert.equal((await req('PATCH', `/api/admin/users/${me.id}`, { cookie: admin, body: { role: 'staff' } })).status, 400);

  let r = await req('POST', '/api/admin/users', { cookie: admin, body: { name: 'New Person', email: 'new@test.io', password: 'short' } });
  assert.equal(r.status, 400);
  r = await req('POST', '/api/admin/users', { cookie: admin, body: { name: 'New Person', email: 'new@test.io', password: 'long-enough-pw' } });
  assert.equal(r.status, 201);
  assert.equal(r.data.password_hash, undefined);

  const userCookie = await login('new@test.io', 'long-enough-pw');
  r = await req('POST', '/api/admin/auth/password', { cookie: userCookie, body: { current_password: 'wrong', new_password: 'another-long-pw' } });
  assert.equal(r.status, 400);
  r = await req('POST', '/api/admin/auth/password', { cookie: userCookie, body: { current_password: 'long-enough-pw', new_password: 'another-long-pw' } });
  assert.equal(r.status, 200);
  await login('new@test.io', 'another-long-pw');

  // Deactivation kills sessions
  await req('PATCH', `/api/admin/users/${r.data.id ?? (await req('GET', '/api/admin/users', { cookie: admin })).data.rows.find((u) => u.email === 'new@test.io').id}`, { cookie: admin, body: { active: false } });
  assert.equal((await req('GET', '/api/admin/auth/me', { cookie: userCookie })).status, 401);
});

test('dashboard returns operational summary', async () => {
  const admin = await login('admin@test.io', 'admin-password-1');
  const r = await req('GET', '/api/admin/dashboard', { cookie: admin });
  assert.equal(r.status, 200);
  assert.ok('new_inquiries' in r.data.counts);
  assert.ok(Array.isArray(r.data.pipeline));
  const meta = await req('GET', '/api/admin/meta', { cookie: admin });
  assert.ok(meta.data.resources.invoices.fields.client_id);
});

test('emails are sent with a branded HTML version that escapes the text', () => {
  const { brandedHtml } = require('../src/mailer');
  const html = brandedHtml('Hello', 'Dear Ama,\n\nThanks <script>x</script>');
  assert.match(html, /background:#141C33/);
  assert.match(html, /\/img\/logo-white\.png/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});
