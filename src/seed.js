'use strict';
/**
 * Seeds website content (services, people, insights) and the first admin account.
 * Runs automatically on first start. `npm run seed -- --demo` also adds sample
 * back-office records (inquiries, clients, matters, time, invoices) for a walkthrough.
 *
 * All people and articles below are placeholders: replace them from the back office.
 */
const db = require('./db');
const config = require('./config');
const { hashPassword, randomToken } = require('./util');

const SERVICES = [
  ['corporate-commercial', 'Corporate & Commercial', 'Company formation, M&A, joint ventures, governance and the commercial contracts that keep a business running.',
    `We advise founders, family businesses, multinationals and investors throughout the life of a company.\n\n## What we do\n\n- Company formation, restructuring and group reorganisations\n- Mergers, acquisitions and disposals, including due diligence\n- Joint ventures and shareholder agreements\n- Board advisory, corporate governance and company secretarial support\n- Commercial contracts: supply, distribution, agency, licensing and outsourcing\n\n## Why clients choose us\n\nWe combine technical depth with commercial judgement — focusing on the issues that move the deal, not the ones that only move the fee.`],
  ['disputes-arbitration', 'Disputes & Arbitration', 'Strategic advice and robust advocacy in commercial litigation, arbitration and mediation.',
    `When a dispute arises, early strategy determines cost and outcome. We assess merits candidly and pursue the most efficient route to resolution.\n\n## What we do\n\n- Commercial and contractual disputes\n- Domestic and international arbitration\n- Mediation and negotiated settlement\n- Injunctions and urgent interim relief\n- Enforcement of judgments and awards`],
  ['banking-finance', 'Banking & Finance', 'Lender- and borrower-side advice on facilities, security, project finance and fintech regulation.',
    `We act for banks, development finance institutions, funds and borrowers on transactions across the region.\n\n## What we do\n\n- Corporate and syndicated lending\n- Security packages and perfection\n- Project and infrastructure finance\n- Fintech, payments and digital lending regulation\n- Debt restructuring`],
  ['real-estate-infrastructure', 'Real Estate & Infrastructure', 'Acquisitions, development, leasing and PPPs — from land due diligence to completion.',
    `Property and infrastructure projects carry long horizons and many stakeholders. We help keep them on track.\n\n## What we do\n\n- Acquisitions, disposals and title due diligence\n- Development and construction contracts\n- Commercial leasing\n- Public–private partnerships\n- Land use, planning and environmental approvals`],
  ['employment-people', 'Employment & People', 'Contracts, policies, restructuring, disputes and immigration for employers of every size.',
    `People issues are business issues. We give employers practical, defensible advice.\n\n## What we do\n\n- Employment contracts, handbooks and policies\n- Redundancy and restructuring\n- Workplace investigations and disciplinary matters\n- Employment tribunal claims\n- Work permits and business immigration`],
  ['tax-regulatory', 'Tax & Regulatory', 'Tax structuring, compliance and disputes, plus licensing and regulatory approvals.',
    `We help clients understand and manage tax and regulatory exposure before it becomes a problem.\n\n## What we do\n\n- Transaction tax structuring\n- Tax audits, objections and appeals\n- Data protection compliance\n- Sector licensing and regulatory approvals\n- Competition and consumer protection`],
];

const TEAM = [
  ['Partner Name One', 'Managing Partner', 'Leads the firm and its Corporate & Commercial practice, advising boards and investors on transactions across the region.\n\n*Placeholder profile — edit in the back office under Website → People.*'],
  ['Partner Name Two', 'Partner, Disputes & Arbitration', 'Represents clients in high-value commercial disputes before courts and arbitral tribunals.\n\n*Placeholder profile — edit in the back office under Website → People.*'],
  ['Partner Name Three', 'Partner, Banking & Finance', 'Advises lenders and borrowers on financing, security and regulatory matters.\n\n*Placeholder profile — edit in the back office under Website → People.*'],
  ['Partner Name Four', 'Partner, Employment & People', 'Helps employers build fair, compliant workplaces and resolve people disputes.\n\n*Placeholder profile — edit in the back office under Website → People.*'],
];

const POSTS = [
  ['Five questions to ask before signing a shareholder agreement',
    'A short checklist for founders and investors that prevents most of the disputes we see later.',
    `Shareholder agreements are easy to sign and expensive to fix. Before you put pen to paper, make sure you can answer these five questions.\n\n## 1. Who decides what?\n\nList the reserved matters that need investor or unanimous approval — and make sure day-to-day decisions are not among them.\n\n## 2. What happens if someone wants out?\n\nPre-emption rights, tag-along and drag-along clauses determine whether an exit is orderly or contentious.\n\n## 3. How is a deadlock broken?\n\nA 50/50 company without a deadlock mechanism is a dispute waiting to happen.\n\n## 4. What if a founder leaves?\n\nGood and bad leaver provisions should be clear, fair and enforceable.\n\n## 5. How will disputes be resolved?\n\nChoose your forum now — arbitration, mediation or courts — while everyone is still on good terms.`, 0],
  ['Data protection: what growing businesses must do this year',
    'Registration, consent and breach response — the practical minimum for compliance.',
    `Regulators across the region are moving from guidance to enforcement. For most businesses, three steps cover the majority of risk.\n\n- **Register** with the data protection regulator where required.\n- **Map** the personal data you hold, why you hold it and who you share it with.\n- **Prepare** a breach response plan before you need one.\n\nIf you are unsure where to start, a short compliance health-check is a good investment.`, 1],
  ['Arbitration or litigation? Choosing the right forum',
    'Speed, confidentiality, enforceability and cost: how to weigh the options when drafting a contract.',
    `The dispute-resolution clause is often the last thing negotiated and the first thing read when a relationship breaks down.\n\n## When arbitration makes sense\n\nCross-border contracts, technical subject matter, and a need for confidentiality all point towards arbitration.\n\n## When courts may be better\n\nWhere urgent injunctive relief or multi-party joinder is likely, national courts can be faster and cheaper.\n\n> The right answer depends on the counterparty, the assets and where you would need to enforce.`, 2],
];

function seedContent() {
  const d = db.get();
  const insertService = d.prepare('INSERT INTO services (slug, title, summary, body, sort_order) VALUES (?, ?, ?, ?, ?)');
  SERVICES.forEach(([slug, title, summary, body], i) => insertService.run(slug, title, summary, body, (i + 1) * 10));

  const insertTeam = d.prepare('INSERT INTO team_members (slug, name, position, bio, sort_order) VALUES (?, ?, ?, ?, ?)');
  TEAM.forEach(([name, position, bio], i) => insertTeam.run(`partner-${i + 1}`, name, position, bio, (i + 1) * 10));

  const teamIds = d.prepare('SELECT id FROM team_members ORDER BY sort_order').all().map((r) => r.id);
  const insertPost = d.prepare(`INSERT INTO posts (slug, title, excerpt, body, author_id, status, published_at)
    VALUES (?, ?, ?, ?, ?, 'published', datetime('now', ?))`);
  POSTS.forEach(([title, excerpt, body, author], i) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    insertPost.run(slug, title, excerpt, body, teamIds[author] ?? null, `-${(i + 1) * 9} days`);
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
    d.prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Demo Associate', 'associate@amanipartners.example', ?, 'staff')")
      .run(hashPassword(randomToken(12)));
    users.push(Number(d.prepare('SELECT max(id) AS id FROM users').get().id));
  }
  const [admin, staff] = users;
  const svc = d.prepare('SELECT id FROM services ORDER BY sort_order').all().map((r) => r.id);

  const inq = d.prepare(`INSERT INTO inquiries (name, email, phone, company, service_id, message, source, status, assigned_to, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))`);
  inq.run('Grace Example', 'grace@example.com', '+254 711 000 001', 'Example Logistics Ltd', svc[0], 'We are considering a joint venture with a regional partner and need advice on structure.', 'website', 'new', null, '-1 hours');
  inq.run('Daniel Sample', 'daniel@example.com', null, null, svc[4], 'I need a review of an employment contract before I sign it.', 'website', 'contacted', staff, '-2 days');
  inq.run('Fatma Placeholder', 'fatma@example.org', '+255 700 000 002', 'Example Foundation', svc[5], 'Seeking help with data-protection registration and policies.', 'referral', 'qualified', admin, '-6 days');

  const client = d.prepare(`INSERT INTO clients (name, kind, contact_name, email, phone, address, status, owner_id) VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`);
  const c1 = Number(client.run('Example Holdings Plc', 'organization', 'Jane Demo', 'jane@example.com', '+254 722 000 003', 'Example Towers\nNairobi', admin).lastInsertRowid);
  const c2 = Number(client.run('Sample Microfinance Ltd', 'organization', 'Peter Demo', 'peter@example.net', null, 'Kampala, Uganda', staff).lastInsertRowid);

  const matter = d.prepare(`INSERT INTO matters (reference, title, client_id, service_id, lead_id, billing_type, hourly_rate_cents, opened_on, description)
    VALUES (?, ?, ?, ?, ?, 'hourly', ?, date('now', ?), ?)`);
  const year = new Date().getUTCFullYear();
  const m1 = Number(matter.run(`AP-${year}-0001`, 'Acquisition of regional distributor', c1, svc[0], admin, 30000, '-40 days', 'Buy-side due diligence and SPA negotiation.').lastInsertRowid);
  const m2 = Number(matter.run(`AP-${year}-0002`, 'Digital lending licence application', c2, svc[2], staff, 22500, '-15 days', 'Regulatory application and policy drafting.').lastInsertRowid);

  const task = d.prepare(`INSERT INTO tasks (title, matter_id, assigned_to, due_on, priority, status) VALUES (?, ?, ?, date('now', ?), ?, ?)`);
  task.run('Circulate due diligence request list', m1, admin, '-2 days', 'high', 'in_progress');
  task.run('Draft SPA warranties schedule', m1, staff, '+5 days', 'normal', 'todo');
  task.run('Prepare licence application cover letter', m2, staff, '+2 days', 'urgent', 'todo');

  const te = d.prepare(`INSERT INTO time_entries (matter_id, user_id, worked_on, minutes, description) VALUES (?, ?, date('now', ?), ?, ?)`);
  te.run(m1, admin, '-10 days', 120, 'Kick-off meeting with client and deal team');
  te.run(m1, staff, '-8 days', 240, 'Review of target company records');
  te.run(m1, admin, '-3 days', 90, 'Negotiation call with seller counsel');
  te.run(m2, staff, '-4 days', 180, 'Draft credit and data policies');

  const invNo = `INV-${year}-0001`;
  const inv = Number(d.prepare(`INSERT INTO invoices (number, client_id, matter_id, issued_on, due_on, currency, tax_rate_bp, status)
    VALUES (?, ?, ?, date('now','-35 days'), date('now','-5 days'), 'USD', 1600, 'sent')`).run(invNo, c1, m1).lastInsertRowid);
  d.prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price_cents) VALUES (?, ?, ?, ?)').run(inv, 'Initial engagement — fixed fee', 1, 250000);

  const appt = d.prepare(`INSERT INTO appointments (name, email, service_id, scheduled_at, mode, status, assigned_to) VALUES (?, ?, ?, datetime('now', ?), ?, ?, ?)`);
  appt.run('Grace Example', 'grace@example.com', svc[0], '+2 days', 'video', 'requested', null);
  appt.run('Jane Demo', 'jane@example.com', svc[0], '+4 days', 'in_person', 'confirmed', admin);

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
