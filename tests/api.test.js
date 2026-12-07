'use strict';
process.env.DB_FILE = ':memory:';
process.env.NODE_ENV = 'test';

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

function resetLimits() { publicRoutes.pages.formLimiter.reset(); adminRoutes.loginLimiter.reset(); }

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
  for (const p of ['/', '/services', '/services/corporate-commercial', '/team', '/insights', '/about', '/contact', '/book', '/privacy', '/sitemap.xml', '/robots.txt']) {
    const r = await req('GET', p);
    assert.equal(r.status, 200, p);
  }
  const home = await req('GET', '/');
  assert.match(home.data, /Amani &amp; Partners/);
  assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.equal((await req('GET', '/services/does-not-exist')).status, 404);
  assert.equal((await req('GET', '/api/nope')).status, 404);
});

test('contact form validates, stores the inquiry and queues emails', async () => {
  resetLimits();
  let r = await req('POST', '/api/inquiries', { body: { name: '', email: 'bad', message: 'short' } });
  assert.equal(r.status, 400);
  assert.ok(r.data.fields.name && r.data.fields.email && r.data.fields.message);

  r = await req('POST', '/api/inquiries', { body: { name: 'Jo', email: 'jo@example.com', message: 'Need help with a contract please' } });
  assert.equal(r.status, 400, 'consent is required');

  r = await req('POST', '/api/inquiries', { body: { name: 'Jo <script>', email: 'Jo@Example.com', message: 'Need help with a contract please', consent: true, service_id: 1 } });
  assert.equal(r.status, 201);
  const row = db.get().prepare('SELECT * FROM inquiries WHERE id = ?').get(r.data.id);
  assert.equal(row.email, 'jo@example.com');
  assert.equal(row.status, 'new');
  const mails = db.get().prepare('SELECT * FROM outbox').all();
  assert.ok(mails.length >= 2);

  // Honeypot: accepted silently, not stored
  const before = db.get().prepare('SELECT COUNT(*) n FROM inquiries').get().n;
  r = await req('POST', '/api/inquiries', { body: { name: 'Bot', email: 'b@b.co', message: 'spam spam spam', consent: true, website: 'http://spam' } });
  assert.equal(r.status, 201);
  assert.equal(db.get().prepare('SELECT COUNT(*) n FROM inquiries').get().n, before);
});

test('booking requires a future time', async () => {
  resetLimits();
  const past = new Date(Date.now() - 86400e3).toISOString();
  let r = await req('POST', '/api/appointments', { body: { name: 'A', email: 'a@example.com', scheduled_at: past, consent: true } });
  assert.equal(r.status, 400);
  const future = new Date(Date.now() + 3 * 86400e3).toISOString();
  r = await req('POST', '/api/appointments', { body: { name: 'A', email: 'a@example.com', scheduled_at: future, mode: 'phone', consent: true } });
  assert.equal(r.status, 201);
});

test('newsletter subscribe is idempotent and unsubscribe works', async () => {
  resetLimits();
  assert.equal((await req('POST', '/api/subscribe', { body: { email: 'reader@test.io' } })).status, 201);
  assert.equal((await req('POST', '/api/subscribe', { body: { email: 'READER@test.io' } })).status, 201);
  const sub = db.get().prepare("SELECT * FROM subscribers WHERE email = 'reader@test.io'").get();
  assert.ok(sub);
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

test('full workflow: inquiry → client + matter → time → invoice', async () => {
  const cookie = await login('staff@test.io', 'staff-password-1');
  const inquiry = db.get().prepare("SELECT id FROM inquiries ORDER BY id LIMIT 1").get();

  let r = await req('POST', `/api/admin/inquiries/${inquiry.id}/convert`, { cookie, body: { open_matter: true, matter_title: 'Contract review' } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const { client_id, matter_id } = r.data;
  assert.ok(client_id && matter_id);
  r = await req('POST', `/api/admin/inquiries/${inquiry.id}/convert`, { cookie, body: {} });
  assert.equal(r.status, 409, 'cannot convert twice');

  r = await req('GET', `/api/admin/matters/${matter_id}`, { cookie });
  assert.match(r.data.reference, /^AP-\d{4}-\d{4}$/);
  assert.equal(r.data.client_id, client_id);

  r = await req('PATCH', `/api/admin/matters/${matter_id}`, { cookie, body: { hourly_rate_cents: 20000 } });
  assert.equal(r.status, 200);

  for (const minutes of [90, 30]) {
    r = await req('POST', '/api/admin/time_entries', { cookie, body: { matter_id, minutes, description: 'Drafting' } });
    assert.equal(r.status, 201, JSON.stringify(r.data));
  }
  r = await req('POST', '/api/admin/time_entries', { cookie, body: { matter_id, minutes: 0, description: 'x' } });
  assert.equal(r.status, 400);

  r = await req('POST', `/api/admin/matters/${matter_id}/invoice-time`, { cookie, body: {} });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.lines, 2);
  const invoiceId = r.data.invoice_id;

  r = await req('GET', `/api/admin/invoices/${invoiceId}`, { cookie });
  assert.equal(r.data.subtotal_cents, 40000); // 2h × 200.00
  r = await req('PATCH', `/api/admin/invoices/${invoiceId}`, { cookie, body: { tax_rate_bp: 1600, status: 'paid' } });
  assert.equal(r.data.total_cents, 46400);
  assert.ok(r.data.paid_on);

  r = await req('POST', `/api/admin/matters/${matter_id}/invoice-time`, { cookie, body: {} });
  assert.equal(r.status, 400, 'no unbilled time left');

  r = await req('GET', `/api/admin/invoices/${invoiceId}/print`, { cookie });
  assert.equal(r.status, 200);
  assert.match(r.data, /Total due/);

  // client with matters cannot be deleted (admin only anyway)
  const admin = await login('admin@test.io', 'admin-password-1');
  r = await req('DELETE', `/api/admin/clients/${client_id}`, { cookie: admin });
  assert.equal(r.status, 409);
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

  r = await req('POST', '/api/admin/tasks', { cookie, body: { title: 'Call', matter_id: 99999 } });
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
