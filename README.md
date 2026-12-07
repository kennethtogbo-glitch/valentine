# Amani & Partners: website and back office

A full-stack platform for a professional-services firm. It has two parts:

- **Public website** (pages built on the server, so search engines can read them): home, services, people, insights (blog), about, contact, consultation booking, privacy notice, sitemap and newsletter sign-up.
- **Back office** at `/admin/`: a sign-in-protected app for running the firm day to day.

| Area | What it does |
|---|---|
| **Pipeline** | Website inquiries (new → contacted → qualified → converted/closed), consultation bookings (confirm / complete / cancel), assignment to staff, one-click *convert inquiry to client + matter* |
| **Practice** | Clients, matters (auto references `AP-2026-0001`), tasks with priorities and due dates, internal notes on every record |
| **Billing** | Time recording, *invoice unbilled time* (builds a draft invoice from billable time at the matter rate), invoices with line items, tax, overdue tracking, printable invoice / PDF |
| **Website CMS** | Edit services, people, insights (Markdown) and site-wide settings (firm name, tagline, contact details, home-page figures) without touching code |
| **System** | Users and roles (admin / staff), outbox of every email the system queues, full audit log, CSV export of any list |
| **Dashboard** | New inquiries, upcoming consultations, open matters, your tasks, unbilled time, outstanding receivables, pipeline funnel, inquiries per month |

## Stack

- Node.js ≥ 22.5, Express 4 (the only runtime dependency)
- SQLite through Node's built-in `node:sqlite`. No native build step, and the data lives in a single file (`data/amani.db`).
- Plain HTML, CSS and JS with no front-end build step. The admin UI builds its lists and forms from the server's resource definitions (`src/resources.js`), so adding a field there shows up everywhere.

## Quick start

```bash
npm install
cp .env.example .env          # optional: set ADMIN_EMAIL / ADMIN_PASSWORD
npm run seed -- --demo        # optional: sample clients, matters, invoices
npm start                     # http://localhost:3000  ·  back office at /admin/
```

On first start the site creates its content and the first admin account. If `ADMIN_PASSWORD` is blank, a random password is printed in the console once. To add more users, use **Users** in the back office or run:

```bash
npm run create-admin -- "Full Name" person@firm.com 'a-long-password' admin
```

Run the tests with `npm test`.

## Security

- Passwords are hashed with scrypt. Login responses take the same time whether or not an email exists, and sign-in is rate-limited.
- Sessions use a random token stored only as a hash. The cookie is `HttpOnly; SameSite=Strict`, plus `Secure` in production. Changing a password or deactivating a user ends their other sessions.
- CSRF protection: admin write requests must be JSON and same-origin.
- A strict Content Security Policy (no inline scripts or styles), plus `X-Frame-Options`, `nosniff`, a referrer policy and HSTS over HTTPS.
- All input is validated on the server against field specs, and every reference to another record is checked. Output is HTML-escaped, Markdown rendering is safe, and CSV exports are protected against spreadsheet formula injection.
- Public forms have a honeypot, rate limiting and a consent checkbox.
- Admin-only actions: changing the website, settings and users, deleting records, and viewing the audit log.

## Deploying

```bash
docker build -t amani-partners .
docker run -p 3000:3000 -v amani-data:/app/data \
  -e SITE_URL=https://amanipartners.com -e TRUST_PROXY=1 amani-partners
```

Run it behind HTTPS (a reverse proxy or your platform's load balancer) with `NODE_ENV=production` and `TRUST_PROXY=1`. To back up, copy `data/amani.db`, or use `sqlite3 data/amani.db ".backup backup.db"` while it is running.

## Before going live

- **Content is placeholder.** The partner names, bios, articles, address, phone and home-page figures (20+ years, 12 jurisdictions, 94% retention) are invented. Replace them under *Website → People / Insights* and *Site settings*.
- **Email delivery.** Notifications and auto-replies are queued in the `outbox` table, which you can view in the back office. Plug a provider (SMTP, SES, Postmark…) into `deliver()` in `src/mailer.js`. The server already processes the queue every minute.
- Review the privacy notice text with your own counsel.

## Project layout

```
src/
  server.js        entry point, housekeeping timers
  app.js           Express app, error handling
  db.js            schema + SQLite connection
  resources.js     back-office record definitions (fields, joins, hooks)
  routes/public.js website pages + public API (inquiries, bookings, subscribe)
  routes/admin.js  auth, dashboard, generic CRUD, workflows, invoice print
  views.js         server-rendered page templates
  validate.js, security.js, auth.js, audit.js, mailer.js, settings.js, seed.js
public/            site CSS/JS, admin SPA (public/admin)
tests/             end-to-end API tests (node:test)
```
