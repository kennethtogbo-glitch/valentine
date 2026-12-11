'use strict';
/**
 * Seeds website content (services, packages, draft articles) and the first admin account.
 * Runs automatically on first start. `npm run seed -- --demo` also adds sample back-office
 * records (prospects, inquiries, clients, engagements, invoices) for a walkthrough.
 *
 * Package prices below are placeholders to be confirmed by the partners in the back office.
 */
const db = require('./db');
const config = require('./config');
const { hashPassword, randomToken } = require('./util');

const SERVICES = [
  ["ai-agents", "AI agents: build and manage", "We design, build and manage AI agents for customer service, sales and internal support, on WhatsApp, web and email, in French and English.",
    `Most customer and staff questions are the same twenty questions. An AI agent answers them instantly, on the channels people already use, and passes anything unusual to a person with the full conversation attached. We don't stop at launch: we manage the agent so it stays accurate as your prices, products and policies change.

## What we build

- WhatsApp Business and website chat assistants trained on your prices, products and policies
- Sales agents that qualify leads and book meetings
- Internal assistants that answer staff questions from your manuals and policies
- Email triage that drafts replies for your team to approve
- Hand-over to a person, with a summary, whenever the agent is unsure

## How we manage it

- Monitoring of every conversation, with alerts when something goes wrong
- Monthly updates to answers, prices and policies
- A report on what customers ask most and how the agent performed
- Usage and cost tracking, so there are no surprises`],
  ["workflow-automation", "Workflow automation", "Connect the tools you already use so work moves by itself: forms to CRM, orders to invoices, spreadsheets to reports, approvals to the right person.",
    `If someone in your company copies information from one screen to another every day, that work can usually be automated.

## Typical workflows

- Leads from your website, Facebook and WhatsApp into your CRM, with same-day follow-up
- Orders turned into invoices and delivery notes
- Weekly management reports built from spreadsheets and systems
- Approvals routed to the right person with reminders

## How we build

We use proven automation platforms such as Make and n8n, connected to AI models where judgement is needed. You own the accounts, and everything is documented so your team can run it.`],
  ["business-operations", "Business operations management", "We map, streamline and help run your day-to-day operations: finance and admin processes, documents, reporting and the KPIs that keep the business on track.",
    `Growing companies often run on a few people who know how everything works, a lot of spreadsheets and a pile of paperwork. We put structure around your operations, automate the routine parts, and help you keep them running.

## What we cover

- Process mapping and clear standard operating procedures (SOPs)
- Finance and admin: invoices, receipts, payments, and reconciliation of bank and mobile money statements
- Documents: invoices, contracts, IDs and KYC files read, checked and filed, with a person signing off
- Operations dashboards and weekly KPI reports for management
- Follow-up of suppliers, orders and stock

## How we work

We start with an operations review, fix the processes that cost you most, then support your team month to month. Every automated step can go to a person for approval before anything is posted or sent.`],
  ["ai-systems-project-management", "AI and systems project management", "We run your AI, CRM, ERP and software projects from start to finish: scope, plan, budget, vendors, testing, go-live and adoption.",
    `Many technology projects fail not because of the software but because nobody owns the plan. We act as your project manager, or as your project office (PMO), so the project lands on time, on budget and actually gets used.

## What we manage

- AI agent and automation rollouts
- CRM, ERP, accounting and HR system implementations, for example HubSpot, Zoho, Odoo or Microsoft
- Website, app and data projects
- Moves from spreadsheets or old systems to new ones

## How we run a project

- Scope, plan, budget and risks agreed up front
- Vendor selection and management, so suppliers deliver what was promised
- Weekly progress reports for management, in French or English
- Testing with real users before go-live
- Training and adoption support after launch

## Pricing

Priced per project, or as a monthly retainer for longer programmes. You get a fixed quote after a discovery call.`],
  ["ai-strategy-training", "AI consulting and training", "Independent advice on where AI pays back in your business, simple rules for using it safely, and practical training that gets your team using it well.",
    `Before building anything, many leadership teams want a clear, independent view of where AI fits and where it doesn't.

## Consultancy

- A one-day AI opportunity workshop with your leadership team
- A prioritised roadmap of use cases with expected effort and payback
- A short AI use policy covering data, privacy and approvals
- Advice on tools and vendors, so you only pay for what you need

## Training solutions

- Hands-on workshops for staff in French or English
- Programmes by role: management, sales, finance and customer service
- Practical training on everyday AI assistants and the tools you already use
- Follow-up sessions and short guides your team can keep

The result is a plan you can act on, starting with a two-week pilot on the highest-value workflow.`],
];

// Local prices are round list prices, not live conversions (at the time of writing roughly
// 1 USD ≈ 600 FCFA ≈ 1,500 NGN ≈ 13 GHS ≈ 0.9 EUR). Set your own under Website → Packages.
const PACKAGES = [
  ['starter', 'Starter', 'One simple AI assistant or automation, built and run for you. One all-in price, nothing else to pay us.', 'USD 500 total', 'Build + 3 months of running', 'fixed', 50000, 1,
    'One AI assistant or automation for a single task (for example WhatsApp questions or invoice entry)\nBuilt on the tools you already use, ready in about a week\nWe host, monitor and fix it for the first 3 months\nA short training session for your team\nAI and messaging usage fees are paid directly by you, at cost'],
  ['pilot', 'Pilot', 'One workflow, automated and tested on real work in two weeks.', 'USD 1,500', 'Fixed price · 2 weeks', 'pilot', 150000, 0,
    'Discovery workshop with the people who run the process\nOne AI agent or automated workflow, built on your tools\nTesting on real work, with a measured result\nHand-over documentation and a training session\nA recommendation on what to scale next'],
  ['build', 'Build', 'Several connected workflows rolled out across a team or department.', 'From USD 4,000', '4–6 weeks', 'fixed', 400000, 0,
    'Everything in the pilot, for up to 4 workflows\nIntegration with your CRM, accounting or ERP\nRole-based approvals and audit trail\nStaff training in French or English\n30 days of post-launch support'],
  ['run', 'Run', 'We monitor, maintain and improve your AI workflows every month.', 'From USD 600 / month', 'Monthly, cancel any time', 'retainer', 60000, 0,
    'Monitoring and fixes when tools or providers change\nMonthly improvements and new automations\nUsage and savings report each month\nPriority support on WhatsApp and email'],
];

//                 FCFA       NGN        GHS     EUR   from  period
const LOCAL_PRICES = {
  starter: [300_000,   750_000,   6_500,   450,  0, 'once'],
  pilot:   [900_000,   2_250_000, 19_500,  1_400, 0, 'once'],
  build:   [2_400_000, 6_000_000, 52_000,  3_700, 1, 'once'],
  run:     [360_000,   900_000,   7_800,   550,  1, 'month'],
};

const POSTS = [
  ['Where to start with AI in a small or mid-sized business',
    'Pick one process that is frequent, rule-based and annoying. Here is how to find it.',
    `The best first AI project is rarely the most ambitious one. It is the process your team repeats every day, follows roughly the same steps each time, and would happily stop doing.\n\n## Three questions to find it\n\n1. Which task takes the most hours each week across the team?\n2. Which task has clear inputs and outputs, such as a message, a form or an invoice?\n3. Which mistakes cost you money or customers today?\n\nWhere the three answers overlap, you have your pilot.`],
  ['WhatsApp is your customer service channel. Treat it like one.',
    'Customers in Africa already expect answers on WhatsApp. An AI assistant can give them in seconds.',
    `For many businesses in Lome, Accra and Lagos, WhatsApp is the main way customers get in touch. Messages arrive at all hours, and many go unanswered.\n\n## What an assistant can do\n\n- Answer price, stock and delivery questions instantly\n- Collect order details and payment confirmations\n- Pass complex requests to a person, with a summary\n\n> Start with the twenty questions customers ask most. That usually covers most of the volume.`],
];

function seedContent() {
  const d = db.get();
  const insertService = d.prepare('INSERT INTO services (slug, title, summary, body, sort_order) VALUES (?, ?, ?, ?, ?)');
  SERVICES.forEach(([slug, title, summary, body], i) => insertService.run(slug, title, summary, body, (i + 1) * 10));

  const insertPackage = d.prepare(`INSERT INTO packages (slug, name, tagline, duration_label, billing_type, price_cents,
    price_xof, price_ngn, price_ghs, price_eur, price_from, price_period, highlighted, features, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  PACKAGES.forEach(([slug, name, tagline, , duration, billing, cents, hl, features], i) => {
    const [xof, ngn, ghs, eur, from, period] = LOCAL_PRICES[slug];
    insertPackage.run(slug, name, tagline, duration, billing, cents, xof, ngn, ghs, eur, from, period, hl, features, (i + 1) * 10);
  });

  // Articles start as drafts: a partner reviews and publishes them from the back office.
  const insertPost = d.prepare("INSERT INTO posts (slug, title, excerpt, body, status) VALUES (?, ?, ?, ?, 'draft')");
  POSTS.forEach(([title, excerpt, body]) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
    insertPost.run(slug, title, excerpt, body);
  });
}

function seedAdmin() {
  const password = config.seedAdminPassword || randomToken(12);
  db.get().prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Administrator', ?, ?, 'admin')")
    .run(config.seedAdminEmail, hashPassword(password));
  if (!config.seedAdminPassword) {
    console.log('\n  ┌───────────────────────────────────────────────────────────');
    console.log('  │ First admin account created');
    console.log(`  │   email:    ${config.seedAdminEmail}`);
    console.log(`  │   password: ${password}`);
    console.log('  │ Sign in at /admin/ and change it under "My account".');
    console.log('  └───────────────────────────────────────────────────────────\n');
  }
}

function seedDemo() {
  const d = db.get();
  const users = d.prepare('SELECT id FROM users ORDER BY id').all().map((r) => r.id);
  if (users.length < 2) {
    d.prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Demo Consultant', 'consultant@akouetepartners.example', ?, 'staff')")
      .run(hashPassword(randomToken(12)));
    users.push(Number(d.prepare('SELECT max(id) AS id FROM users').get().id));
  }
  const [admin, staff] = users;
  const svc = d.prepare('SELECT id FROM services ORDER BY sort_order').all().map((r) => r.id);
  const pkg = Object.fromEntries(d.prepare('SELECT slug, id FROM packages').all().map((r) => [r.slug, r.id]));
  const year = new Date().getUTCFullYear();

  // Outreach list (all fictional, example.* domains)
  const pr = d.prepare(`INSERT INTO prospects (company, website, domain, sector, country, city, contact_name, contact_title, email, tier, stage, campaign, owner_id, last_contacted_on, next_step_on)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Launch — Dec', ?, ?, ?)`);
  const today = (n) => { const x = new Date(); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  [
    ['Example Logistique', 'example-logistique.example', 'Logistics', 'TG', 'Lome', 'Afi Example', 'Directrice générale', 'afi@example-logistique.example', 'A', 'call_booked', today(-4), today(2)],
    ['Sample Agro Ltd', 'sample-agro.example', 'Agribusiness', 'GH', 'Accra', 'Kwame Sample', 'COO', 'kwame@sample-agro.example', 'A', 'replied', today(-3), today(0)],
    ['Demo Pharmacies', 'demo-pharma.example', 'Retail health', 'TG', 'Lome', 'Kossi Demo', 'Owner', 'kossi@demo-pharma.example', 'B', 'contacted', today(-2), today(3)],
    ['Placeholder Microfinance', 'placeholder-mf.example', 'Financial services', 'NG', 'Lagos', 'Ada Placeholder', 'Head of Operations', 'ada@placeholder-mf.example', 'A', 'contacted', today(-1), today(4)],
    ['Test Hotels Group', 'test-hotels.example', 'Hospitality', 'TG', 'Kpalimé', 'Yawa Test', 'GM', 'yawa@test-hotels.example', 'B', 'queued', null, null],
    ['Example Imports', 'example-imports.example', 'Trade', 'BJ', 'Cotonou', null, null, null, 'C', 'new', null, null],
  ].forEach((r) => pr.run(r[0], `https://${r[1]}`, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], admin, r[10], r[11]));

  const inq = d.prepare(`INSERT INTO inquiries (name, email, phone, company, service_id, package_id, message, source, status, assigned_to, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))`);
  inq.run('Grace Example', 'grace@example.com', '+228 90 00 00 01', 'Example Distribution', svc[0], pkg.pilot, 'We receive about 150 WhatsApp messages a day about prices and stock. Can an assistant handle them?', 'website', 'new', null, '-2 hours');
  inq.run('Daniel Sample', 'daniel@example.com', null, 'Sample Accounting', svc[2], pkg.pilot, 'We enter supplier invoices by hand into Sage. Looking to automate.', 'outreach', 'contacted', staff, '-2 days');
  // Leads that arrived from social media automation (fictional people, example.com addresses).
  const social = d.prepare(`INSERT INTO inquiries (name, email, phone, company, message, source, campaign, external_id, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', datetime('now', ?))`);
  social.run('Amivi Test', 'amivi@example.com', '+228 90 00 00 11', 'Test Boutique', 'Answering customer questions on WhatsApp', 'facebook', 'Lead ad: WhatsApp assistant (FR)', 'demo-fb-1', '-5 hours');
  social.run('Kofi Placeholder', null, '+233 20 000 0012', 'Placeholder Pharmacy', '', 'instagram', 'Instagram form: Starter USD 500', 'demo-ig-1', '-1 day');
  social.run('Ngozi Sample', 'ngozi@example.org', null, 'Sample Logistics Ltd', 'Invoice processing for 2,000 invoices a month', 'linkedin', 'LinkedIn lead form: Finance automation', 'demo-li-1', '-3 days');

  const client = d.prepare(`INSERT INTO clients (name, kind, contact_name, email, phone, country, status, owner_id) VALUES (?, 'organization', ?, ?, ?, ?, 'active', ?)`);
  const c1 = Number(client.run('Example Holdings SA', 'Jane Demo', 'jane@example.com', '+228 90 00 00 03', 'TG', admin).lastInsertRowid);
  const c2 = Number(client.run('Sample Retail Ltd', 'Peter Demo', 'peter@example.net', null, 'GH', staff).lastInsertRowid);

  const eng = d.prepare(`INSERT INTO engagements (reference, title, client_id, service_id, package_id, lead_id, billing_type, price_cents, currency, status, opened_on, target_end_on, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, date('now', ?), date('now', ?), ?)`);
  const e1 = Number(eng.run(`AP-${year}-0001`, 'WhatsApp customer service pilot', c1, svc[0], pkg.pilot, admin, 'pilot', 150000, 'active', '-6 days', '+8 days', 'Assistant answering price and stock questions in French and English; hand-over to the sales desk.').lastInsertRowid);
  const e2 = Number(eng.run(`AP-${year}-0002`, 'Invoice processing automation', c2, svc[2], pkg.build, staff, 'fixed', 400000, 'proposal', '-1 days', '+35 days', 'Supplier invoices read and posted to the accounting system with approval.').lastInsertRowid);

  const task = d.prepare(`INSERT INTO tasks (title, engagement_id, assigned_to, due_on, priority, status) VALUES (?, ?, ?, date('now', ?), ?, ?)`);
  task.run('Collect the 20 most common customer questions', e1, admin, '-1 days', 'high', 'in_progress');
  task.run('Connect WhatsApp Business number to the assistant', e1, staff, '+2 days', 'normal', 'todo');
  task.run('Send proposal and DPA for signature', e2, staff, '+1 days', 'urgent', 'todo');

  const te = d.prepare(`INSERT INTO time_entries (engagement_id, user_id, worked_on, minutes, description) VALUES (?, ?, date('now', ?), ?, ?)`);
  te.run(e1, admin, '-6 days', 180, 'Discovery workshop with sales desk');
  te.run(e1, staff, '-4 days', 240, 'Assistant build: FAQ and price list');

  const inv = Number(d.prepare(`INSERT INTO invoices (number, client_id, engagement_id, issued_on, due_on, currency, status, payment_method, paid_on)
    VALUES (?, ?, ?, date('now','-6 days'), date('now','+8 days'), 'USD', 'paid', 'stripe', date('now','-4 days'))`).run(`INV-${year}-0001`, c1, e1).lastInsertRowid);
  d.prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price_cents) VALUES (?, ?, 1, ?)').run(inv, `AP-${year}-0001 · Pilot (50% at kickoff)`, 75000);

  const appt = d.prepare(`INSERT INTO appointments (name, email, company, service_id, package_id, scheduled_at, duration_minutes, mode, status, assigned_to) VALUES (?, ?, ?, ?, ?, datetime('now', ?), 30, ?, ?, ?)`);
  appt.run('Afi Example', 'afi@example-logistique.example', 'Example Logistique', svc[1], pkg.pilot, '+2 days', 'video', 'confirmed', admin);
  appt.run('Grace Example', 'grace@example.com', 'Example Distribution', svc[0], pkg.pilot, '+3 days', 'phone', 'requested', null);

  d.prepare('INSERT INTO subscribers (email, unsubscribe_token) VALUES (?, ?)').run('reader@example.com', randomToken(24));
  console.log('Demo back-office data added.');
}

function seedIfEmpty({ demo = false } = {}) {
  const d = db.get();
  db.tx(() => {
    if (!d.prepare('SELECT COUNT(*) AS n FROM services').get().n) seedContent();
    if (!d.prepare('SELECT COUNT(*) AS n FROM users').get().n) seedAdmin();
    if (demo && !d.prepare('SELECT COUNT(*) AS n FROM clients').get().n) seedDemo();
  });
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  db.open();
  seedIfEmpty({ demo: process.argv.includes('--demo') });
  console.log('Seed complete.');
  db.close();
}
