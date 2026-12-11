# Akouete & Partners: AI consulting website and back office

The website and back office for Akouete & Partners (Lome, Republic of Togo). The firm sells AI agents and workflow automation, starting with a **fixed-price two-week pilot**.

- **Public website** (pages built on the server, so search engines can read them; light and dark mode):
  - home, services, pricing (Pilot → Build → Run) and how-we-work (the 14-day pilot plan);
  - about, contact, discovery-call booking (your Cal.com page is embedded), privacy notice, sitemap and newsletter;
  - Insights and Team pages, which appear once they have content.
- **Back office** at `/admin/`: the operations behind the launch plan.

| Area | What it does |
|---|---|
| **Dashboard** | Progress toward the launch goal of **3 paying clients**. Also: prospects contacted this week, follow-ups due, the outreach funnel, discovery calls, active engagements, your tasks and money still owed to you |
| **Outreach list** | Import the cold-outreach list from CSV (thousands of rows, English or French headers, comma or semicolon). Duplicates are skipped by email or company domain. Tier companies A/B/C, tag campaigns and track each company's stage (new → contacted → replied → call booked → proposal → won/lost). Select many rows to update them at once. One click turns a won prospect into a client with a pilot engagement |
| **Pipeline** | Website inquiries, **social media leads** (Facebook, Instagram, LinkedIn, TikTok and WhatsApp, sent by your automation tool) and discovery-call requests. Each lead shows its source and campaign, and the dashboard compares leads by source. An inquiry converts into a client and an engagement |
| **Delivery** | Clients, engagements (references like `AP-2026-0001`; a pilot's end date is set 14 days after it starts), tasks and internal notes |
| **Billing** | Invoice an engagement's agreed price, either 50% at kickoff and 50% at hand-over or 100% at once. You can also invoice unbilled time for hourly work. Each invoice carries a payment link (Stripe or mobile money) and has a printable/PDF version |
| **Website CMS** | Edit packages and prices, services, people, insights (Markdown) and site settings without touching code |
| **System** | Users and roles (admin/staff), an outbox of every email, a full audit log, and CSV export of any list |

## Stack

- Node.js 22.5 or later with Express 4. Nodemailer sends email over SMTP.
- The database is SQLite through Node's built-in `node:sqlite`. There is no native build step, and everything lives in one file (`data/akouete.db`).
- Plain HTML, CSS and JS with no front-end build step.
  - The admin UI builds its lists and forms from `src/resources.js`, so a field added there shows up everywhere.
  - The fonts (Instrument Serif and Instrument Sans) are served from the site itself.

## Quick start

```bash
npm install
cp .env.example .env          # set ADMIN_EMAIL / ADMIN_PASSWORD, SMTP, HubSpot
npm run seed -- --demo        # optional: fictional prospects, clients, a pilot, an invoice
npm start                     # http://localhost:3000 · back office at /admin/
```

On first start the app creates its content and the first admin account. If `ADMIN_PASSWORD` is blank, a random password is printed in the console once. To add more users, use **Users** in the back office or run:

```bash
npm run create-admin -- "Full Name" person@akouetepartners.com 'a-long-password' admin
```

Run the tests with `npm test`.

## Connecting the launch-plan tools

- **Cal.com:** paste your booking link (for example `https://cal.com/akouete/discovery`) into *Site settings → booking link*, and `/book` embeds it. Without a link, `/book` shows a request form, and the requests appear under *Discovery calls*.
- **Google Workspace email:** set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=1`, plus `SMTP_USER` and an app password in `SMTP_PASS`.
  - The app sends you an alert for each new inquiry and booking, and sends the visitor a confirmation.
  - Without SMTP, messages wait in *System → Outbox*.
- **HubSpot CRM:** create a private app with the `crm.objects.contacts.write` scope and put its token in `HUBSPOT_TOKEN`. Every website inquiry and booking is then copied into HubSpot as a contact. The back office stays the record of your pipeline.
- **Stripe or mobile money:**
  1. Create a payment link in Stripe (or your mobile-money provider).
  2. Paste it into the invoice's *payment link* field.
  3. The printable invoice then shows a "Pay online" link, and *Copy payment link* in the back office puts it on your clipboard for email or WhatsApp.
  4. When the money arrives, mark the invoice paid and record the payment reference.
  Paystack can use the same field later.
- **Social media leads:**
  1. Set `LEADS_API_KEY` (24+ characters).
  2. In Make, Zapier or n8n, add an HTTP step that POSTs each new lead to `/api/leads` with `Authorization: Bearer <key>`.
  - Leads land in *Inquiries* with their source. The team gets an alert, the lead gets a thank-you email, and the contact goes to HubSpot as a new lead. Someone already on your outreach list moves to *replied*.
  - Field names and step-by-step setup are in [deploy/README.md](deploy/README.md) and under *Site settings → Connections*.
- **Prices on the website:** *Site settings → Show prices* switches between real prices and "Fixed price, quoted after a call".
- **Cold outreach:** export your list (from Apollo, a directory or a spreadsheet) as CSV with at least a company column, then use *Outreach list → Import CSV*.
  - Recognised headers include company/entreprise, website/site web, sector/secteur, country/pays, city/ville, contact/nom, title/poste, email, phone/téléphone, linkedin and tier.
  - Send the emails from your outreach tool. Then set each prospect's stage here, or select many and update them at once, so the dashboard funnel stays accurate.
  - Marking a prospect *contacted* sets a follow-up 3 days later.

## Security

- Passwords are hashed with scrypt. Login responses take the same time whether or not an email exists, and sign-in is rate-limited.
- Sessions use a random token stored only as a hash. The cookie is `HttpOnly; SameSite=Strict`, plus `Secure` in production. Changing a password or deactivating a user ends their other sessions.
- CSRF protection: admin write requests must be JSON and same-origin.
- A strict Content Security Policy (no inline scripts or styles), plus `X-Frame-Options`, `nosniff`, a referrer policy and HSTS over HTTPS.
- All input is validated on the server against field specs, and every reference to another record is checked. Output is HTML-escaped, Markdown rendering is safe, and CSV exports are protected against spreadsheet formula injection.
- Public forms have a honeypot, rate limiting and a consent checkbox.
- Admin-only actions: changing the website, settings and users, deleting records, and viewing the audit log.

## Deploying

Everything needed is in [`deploy/`](deploy/): a step-by-step guide, a launch checklist ([deploy/CHECKLIST.md](deploy/CHECKLIST.md)), a Docker + Caddy (automatic HTTPS) setup, server setup, backups and updates. The short version:

```bash
docker build -t akouete-partners .
docker run -p 3000:3000 -v akouete-data:/app/data \
  -e SITE_URL=https://www.akouetepartners.com -e TRUST_PROXY=1 akouete-partners
```

Run it behind HTTPS (a reverse proxy or your platform's load balancer) with `NODE_ENV=production` and `TRUST_PROXY=1`. To back up, copy `data/akouete.db`, or use `sqlite3 data/akouete.db ".backup backup.db"` while it is running.

## Before going live

- **Prices are placeholders.** Starter USD 500 total (build + 3 months of running), Pilot USD 1,500, Build from USD 4,000 and Run from USD 600/month are starting values. Set the real ones under *Website → Packages*. The engagement and invoice tools use these prices.
- **Contact details.** clients@akouetepartners.com and +20 155 114 5805 (phone and WhatsApp). Change them, and your social links, in *Site settings*.
- **Articles are drafts.** The two sample insights are not published, and the Team page stays hidden until you add a person under *Website → People*.
- **Privacy notice.** The text is generic. Have it reviewed against Togo's personal-data law before launch.
- **French version.** The site is in English only. French pages are the obvious next step for the Lome market.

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
  hubspot.js       optional HubSpot contact sync
  validate.js, security.js, auth.js, audit.js, mailer.js, settings.js, seed.js
public/            site CSS/JS, admin SPA (public/admin)
tests/             end-to-end API tests (node:test)
```

## Business kit

`business-kit/` generates the firm's documents (brand, stationery, sales deck, brochure, contracts, invoices, onboarding and support templates) in the Akouete & Partners brand. Run `business-kit/build.sh` (needs Node, Python with openpyxl, LibreOffice and Chromium); the zip is written to `dist/Akouete-Partners-Business-Kit.zip`.
