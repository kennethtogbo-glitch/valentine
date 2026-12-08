'use strict';
/**
 * Declarative definitions of every back-office record type. The generic CRUD router
 * (routes/admin.js) and the admin UI (public/admin) are both driven from these, so adding
 * a field here makes it validated, persisted, listed, filtered and editable everywhere.
 */
const db = require('./db');
const { slugify, randomToken, HttpError } = require('./util');

const ROLES_ALL = ['admin', 'staff'];
// Where a lead came from. Social platforms are listed one by one so the dashboard can compare them.
const SOCIAL_SOURCES = ['facebook', 'instagram', 'linkedin', 'tiktok', 'whatsapp', 'x', 'youtube', 'social'];
const LEAD_SOURCES = ['website', ...SOCIAL_SOURCES, 'outreach', 'referral', 'event', 'other'];
const PROSPECT_STAGES = ['new', 'queued', 'contacted', 'replied', 'call_booked', 'proposal', 'won', 'lost', 'not_interested', 'bounced', 'unsubscribed'];

function domainOf(website, email) {
  const w = String(website || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
  if (w) return w;
  const e = String(email || '').toLowerCase().split('@')[1];
  return e || null;
}
const ADMIN = ['admin'];

function nextSequence(table, column, prefix) {
  const year = new Date().getUTCFullYear();
  const like = `${prefix}-${year}-%`;
  const row = db.get().prepare(`SELECT ${column} AS v FROM ${table} WHERE ${column} LIKE ? ORDER BY ${column} DESC LIMIT 1`).get(like);
  const last = row ? Number(String(row.v).split('-').pop()) || 0 : 0;
  return `${prefix}-${year}-${String(last + 1).padStart(4, '0')}`;
}

function addDays(isoDate, days) {
  const d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function ensureSlug(data, existing, table, from = 'title') {
  const explicit = Boolean(data.slug);
  if (!data.slug && !existing) data.slug = slugify(data[from]);
  if (data.slug) {
    const clash = db.get().prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(data.slug, existing?.id ?? 0);
    if (clash) {
      if (existing || explicit) throw new HttpError(409, 'That slug is already in use', { slug: 'Already in use' });
      data.slug = `${data.slug}-${randomToken(3).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    }
  }
}

const INVOICE_TOTALS = `
  (SELECT COALESCE(SUM(CAST(ROUND(ii.quantity * ii.unit_price_cents) AS INTEGER)), 0) FROM invoice_items ii WHERE ii.invoice_id = t.id) AS subtotal_cents`;

const resources = {
  inquiries: {
    label: 'Inquiries', singular: 'Inquiry', group: 'Pipeline',
    fields: {
      name: { type: 'string', required: true, max: 120, label: 'Name' },
      email: { type: 'email', label: 'Email' },
      phone: { type: 'phone', label: 'Phone / WhatsApp' },
      company: { type: 'string', max: 160, label: 'Organisation' },
      service_id: { type: 'ref', ref: 'services', label: 'Service' },
      package_id: { type: 'ref', ref: 'packages', label: 'Package' },
      message: { type: 'text', max: 5000, label: 'Message' },
      source: { type: 'enum', values: LEAD_SOURCES, default: 'website', label: 'Source' },
      campaign: { type: 'string', max: 160, label: 'Campaign / ad / form' },
      status: { type: 'enum', values: ['new', 'contacted', 'qualified', 'converted', 'closed'], default: 'new', label: 'Status' },
      assigned_to: { type: 'ref', ref: 'users', label: 'Assigned to' },
      client_id: { type: 'ref', ref: 'clients', label: 'Client' },
    },
    select: `s.title AS service_title, pk.name AS package_name, u.name AS assigned_name, c.name AS client_name`,
    joins: `LEFT JOIN services s ON s.id = t.service_id LEFT JOIN packages pk ON pk.id = t.package_id LEFT JOIN users u ON u.id = t.assigned_to LEFT JOIN clients c ON c.id = t.client_id`,
    columns: ['name', 'company', 'source', 'campaign', 'package_name', 'status', 'assigned_name', 'created_at'],
    search: ['t.name', 't.email', 't.phone', 't.company', 't.message', 't.campaign'],
    filters: ['status', 'source', 'campaign', 'assigned_to', 'package_id'],
    beforeCreate(data) { if (!data.email && !data.phone) throw new HttpError(400, 'Add an email or a phone number', { email: 'Email or phone required' }); },
    beforeUpdate(data, existing) { const v = (k) => (k in data ? data[k] : existing[k]); if (!v('email') && !v('phone')) throw new HttpError(400, 'Add an email or a phone number', { email: 'Email or phone required' }); },
    dateField: 'created_at',
    order: 't.created_at DESC',
    display: 'name',
  },

  appointments: {
    label: 'Discovery calls', singular: 'Discovery call', group: 'Pipeline',
    fields: {
      name: { type: 'string', required: true, max: 120, label: 'Name' },
      email: { type: 'email', required: true, label: 'Email' },
      phone: { type: 'phone', label: 'Phone' },
      company: { type: 'string', max: 160, label: 'Company' },
      service_id: { type: 'ref', ref: 'services', label: 'Service' },
      package_id: { type: 'ref', ref: 'packages', label: 'Package' },
      scheduled_at: { type: 'datetime', required: true, label: 'Date & time' },
      duration_minutes: { type: 'int', min: 15, max: 480, default: 30, label: 'Duration (min)' },
      mode: { type: 'enum', values: ['video', 'phone', 'in_person'], default: 'video', label: 'Mode' },
      notes: { type: 'text', max: 3000, label: 'Notes' },
      status: { type: 'enum', values: ['requested', 'confirmed', 'completed', 'cancelled', 'no_show'], default: 'requested', label: 'Status' },
      assigned_to: { type: 'ref', ref: 'users', label: 'With' },
      client_id: { type: 'ref', ref: 'clients', label: 'Client' },
    },
    select: `s.title AS service_title, u.name AS assigned_name, c.name AS client_name`,
    joins: `LEFT JOIN services s ON s.id = t.service_id LEFT JOIN users u ON u.id = t.assigned_to LEFT JOIN clients c ON c.id = t.client_id`,
    columns: ['scheduled_at', 'name', 'company', 'service_title', 'mode', 'status', 'assigned_name'],
    search: ['t.name', 't.email', 't.company', 't.notes'],
    filters: ['status', 'assigned_to', 'mode', 'service_id'],
    dateField: 'scheduled_at',
    order: 't.scheduled_at ASC',
    display: 'name',
  },

  clients: {
    label: 'Clients', singular: 'Client', group: 'Delivery',
    fields: {
      name: { type: 'string', required: true, max: 160, label: 'Name' },
      kind: { type: 'enum', values: ['organization', 'individual'], default: 'organization', label: 'Type' },
      contact_name: { type: 'string', max: 120, label: 'Primary contact' },
      email: { type: 'email', label: 'Email' },
      phone: { type: 'phone', label: 'Phone' },
      address: { type: 'text', max: 500, label: 'Address' },
      tax_id: { type: 'string', max: 60, label: 'Tax / registration no.' },
      status: { type: 'enum', values: ['prospect', 'active', 'inactive'], default: 'active', label: 'Status' },
      owner_id: { type: 'ref', ref: 'users', label: 'Account owner' },
      country: { type: 'enum', values: ['TG', 'GH', 'NG', 'BJ', 'CI', 'SN', 'US', 'FR', 'other'], label: 'Country' },
    },
    select: `u.name AS owner_name,
      (SELECT COUNT(*) FROM engagements m WHERE m.client_id = t.id AND m.status IN ('proposal','active','on_hold')) AS open_engagements`,
    joins: `LEFT JOIN users u ON u.id = t.owner_id`,
    columns: ['name', 'kind', 'contact_name', 'email', 'status', 'open_engagements', 'owner_name'],
    search: ['t.name', 't.contact_name', 't.email'],
    filters: ['status', 'kind', 'owner_id'],
    order: 't.name COLLATE NOCASE ASC',
    display: 'name',
    deleteGuard: (row) => {
      const n = db.get().prepare('SELECT (SELECT COUNT(*) FROM engagements WHERE client_id = ?) + (SELECT COUNT(*) FROM invoices WHERE client_id = ?) AS n').get(row.id, row.id).n;
      if (n) throw new HttpError(409, 'This client has engagements or invoices. Mark them inactive instead.');
    },
  },

  engagements: {
    label: 'Engagements', singular: 'Engagement', group: 'Delivery',
    fields: {
      reference: { type: 'string', max: 40, label: 'Reference (auto if blank)' },
      title: { type: 'string', required: true, max: 200, label: 'Title' },
      client_id: { type: 'ref', ref: 'clients', required: true, label: 'Client' },
      service_id: { type: 'ref', ref: 'services', label: 'Service' },
      package_id: { type: 'ref', ref: 'packages', label: 'Package' },
      lead_id: { type: 'ref', ref: 'users', label: 'Lead' },
      description: { type: 'text', max: 5000, label: 'Scope / workflow to automate' },
      billing_type: { type: 'enum', values: ['pilot', 'fixed', 'retainer', 'hourly'], default: 'pilot', label: 'Billing' },
      price_cents: { type: 'money', label: 'Agreed price' },
      hourly_rate_cents: { type: 'money', label: 'Hourly rate' },
      currency: { type: 'enum', values: ['USD', 'XOF', 'EUR', 'GHS', 'NGN'], default: 'USD', label: 'Currency' },
      status: { type: 'enum', values: ['proposal', 'active', 'on_hold', 'completed', 'lost'], default: 'proposal', label: 'Status' },
      opened_on: { type: 'date', label: 'Start' },
      target_end_on: { type: 'date', label: 'Target end (pilot: start + 14 days)' },
      closed_on: { type: 'date', label: 'Closed' },
    },
    select: `c.name AS client_name, s.title AS service_title, pk.name AS package_name, u.name AS lead_name,
      CASE WHEN t.status = 'active' AND t.target_end_on < date('now') THEN 1 ELSE 0 END AS is_overdue,
      (SELECT COALESCE(SUM(CAST(ROUND(ii.quantity * ii.unit_price_cents) AS INTEGER)),0) FROM invoices iv JOIN invoice_items ii ON ii.invoice_id = iv.id WHERE iv.engagement_id = t.id AND iv.status IN ('sent','paid')) AS invoiced_cents,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries te WHERE te.engagement_id = t.id) AS total_minutes,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries te WHERE te.engagement_id = t.id AND te.billable = 1 AND te.invoice_id IS NULL) AS unbilled_minutes`,
    joins: `JOIN clients c ON c.id = t.client_id LEFT JOIN services s ON s.id = t.service_id LEFT JOIN packages pk ON pk.id = t.package_id LEFT JOIN users u ON u.id = t.lead_id`,
    columns: ['reference', 'title', 'client_name', 'billing_type', 'price_cents', 'target_end_on', 'status'],
    search: ['t.reference', 't.title', 'c.name'],
    filters: ['status', 'client_id', 'lead_id', 'service_id', 'package_id', 'billing_type'],
    order: 't.opened_on DESC, t.id DESC',
    display: 'title',
    beforeCreate(data) {
      if (!data.reference) data.reference = nextSequence('engagements', 'reference', 'AMN');
      if (!data.opened_on) data.opened_on = new Date().toISOString().slice(0, 10);
      if (!data.target_end_on && data.billing_type === 'pilot') data.target_end_on = addDays(data.opened_on, 14);
    },
    beforeUpdate(data, existing) {
      if (data.reference === null) delete data.reference;
      const closing = ['completed', 'lost'];
      if (closing.includes(data.status) && !closing.includes(existing.status) && !data.closed_on && !existing.closed_on) {
        data.closed_on = new Date().toISOString().slice(0, 10);
      }
    },
  },

  tasks: {
    label: 'Tasks', singular: 'Task', group: 'Delivery',
    fields: {
      title: { type: 'string', required: true, max: 200, label: 'Title' },
      details: { type: 'text', max: 5000, label: 'Details' },
      engagement_id: { type: 'ref', ref: 'engagements', label: 'Engagement' },
      assigned_to: { type: 'ref', ref: 'users', label: 'Assignee' },
      due_on: { type: 'date', label: 'Due' },
      priority: { type: 'enum', values: ['low', 'normal', 'high', 'urgent'], default: 'normal', label: 'Priority' },
      status: { type: 'enum', values: ['todo', 'in_progress', 'done'], default: 'todo', label: 'Status' },
    },
    select: `m.reference AS engagement_reference, m.title AS engagement_title, u.name AS assigned_name,
      CASE WHEN t.status != 'done' AND t.due_on < date('now') THEN 1 ELSE 0 END AS is_overdue`,
    joins: `LEFT JOIN engagements m ON m.id = t.engagement_id LEFT JOIN users u ON u.id = t.assigned_to`,
    columns: ['title', 'engagement_reference', 'assigned_name', 'priority', 'due_on', 'status'],
    search: ['t.title', 't.details'],
    filters: ['status', 'assigned_to', 'engagement_id', 'priority'],
    dateField: 'due_on',
    order: "CASE t.status WHEN 'done' THEN 1 ELSE 0 END, t.due_on IS NULL, t.due_on ASC",
    display: 'title',
  },

  time_entries: {
    label: 'Time', singular: 'Time entry', group: 'Billing',
    fields: {
      engagement_id: { type: 'ref', ref: 'engagements', required: true, label: 'Engagement' },
      user_id: { type: 'ref', ref: 'users', label: 'Timekeeper' },
      worked_on: { type: 'date', label: 'Date' },
      minutes: { type: 'int', required: true, min: 1, max: 1440, label: 'Minutes' },
      description: { type: 'string', required: true, max: 500, label: 'Description' },
      billable: { type: 'bool', default: 1, label: 'Billable' },
      invoice_id: { type: 'ref', ref: 'invoices', label: 'Invoice' },
    },
    select: `m.reference AS engagement_reference, u.name AS user_name, i.number AS invoice_number`,
    joins: `JOIN engagements m ON m.id = t.engagement_id LEFT JOIN users u ON u.id = t.user_id LEFT JOIN invoices i ON i.id = t.invoice_id`,
    columns: ['worked_on', 'engagement_reference', 'user_name', 'minutes', 'description', 'billable', 'invoice_number'],
    search: ['t.description', 'm.reference'],
    filters: ['engagement_id', 'user_id', 'billable', 'invoice_id'],
    dateField: 'worked_on',
    order: 't.worked_on DESC, t.id DESC',
    display: 'description',
    beforeCreate(data, req) {
      if (!data.user_id) data.user_id = req.user.id;
      if (!data.worked_on) data.worked_on = new Date().toISOString().slice(0, 10);
    },
  },

  invoices: {
    label: 'Invoices', singular: 'Invoice', group: 'Billing',
    fields: {
      number: { type: 'string', max: 40, label: 'Number (auto if blank)' },
      client_id: { type: 'ref', ref: 'clients', required: true, label: 'Client' },
      engagement_id: { type: 'ref', ref: 'engagements', label: 'Engagement' },
      issued_on: { type: 'date', label: 'Issued' },
      due_on: { type: 'date', label: 'Due' },
      currency: { type: 'enum', values: ['USD', 'XOF', 'EUR', 'GHS', 'NGN'], default: 'USD', label: 'Currency' },
      tax_rate_bp: { type: 'int', min: 0, max: 10000, default: 0, label: 'Tax rate (basis points, 1800 = 18%)' },
      status: { type: 'enum', values: ['draft', 'sent', 'paid', 'void'], default: 'draft', label: 'Status' },
      payment_link: { type: 'url', label: 'Payment link (e.g. Stripe Payment Link)' },
      payment_method: { type: 'enum', values: ['stripe', 'mobile_money', 'bank_transfer', 'paystack', 'other'], label: 'Paid via' },
      payment_reference: { type: 'string', max: 120, label: 'Payment reference' },
      paid_on: { type: 'date', label: 'Paid on' },
      notes: { type: 'text', max: 3000, label: 'Notes / payment instructions' },
    },
    select: `c.name AS client_name, m.reference AS engagement_reference, ${INVOICE_TOTALS},
      CASE WHEN t.status = 'sent' AND t.due_on < date('now') THEN 1 ELSE 0 END AS is_overdue`,
    joins: `JOIN clients c ON c.id = t.client_id LEFT JOIN engagements m ON m.id = t.engagement_id`,
    columns: ['number', 'client_name', 'issued_on', 'due_on', 'total_cents', 'status'],
    search: ['t.number', 'c.name'],
    filters: ['status', 'client_id', 'engagement_id', 'currency', 'payment_method'],
    dateField: 'issued_on',
    order: 't.issued_on DESC, t.id DESC',
    display: 'number',
    decorate(row) {
      row.tax_cents = Math.round((row.subtotal_cents * row.tax_rate_bp) / 10000);
      row.total_cents = row.subtotal_cents + row.tax_cents;
      return row;
    },
    beforeCreate(data) {
      if (!data.number) data.number = nextSequence('invoices', 'number', 'INV');
      if (!data.issued_on) data.issued_on = new Date().toISOString().slice(0, 10);
      if (!data.due_on) data.due_on = addDays(data.issued_on, 14);
      if (data.status === 'paid' && !data.paid_on) data.paid_on = new Date().toISOString().slice(0, 10);
    },
    beforeUpdate(data, existing) {
      if (data.number === null) delete data.number;
      if (data.status === 'paid' && existing.status !== 'paid' && !data.paid_on) data.paid_on = new Date().toISOString().slice(0, 10);
    },
    afterDelete(row) {
      db.get().prepare('UPDATE time_entries SET invoice_id = NULL WHERE invoice_id = ?').run(row.id);
    },
  },

  invoice_items: {
    label: 'Invoice lines', singular: 'Invoice line', group: 'Billing', hidden: true,
    fields: {
      invoice_id: { type: 'ref', ref: 'invoices', required: true, label: 'Invoice' },
      description: { type: 'string', required: true, max: 500, label: 'Description' },
      quantity: { type: 'number', min: 0, max: 100000, default: 1, label: 'Quantity' },
      unit_price_cents: { type: 'money', required: true, label: 'Unit price' },
    },
    select: `CAST(ROUND(t.quantity * t.unit_price_cents) AS INTEGER) AS amount_cents`,
    joins: '',
    columns: ['description', 'quantity', 'unit_price_cents', 'amount_cents'],
    search: ['t.description'],
    filters: ['invoice_id'],
    order: 't.id ASC',
    display: 'description',
  },

  prospects: {
    label: 'Outreach list', singular: 'Prospect', group: 'Pipeline',
    fields: {
      company: { type: 'string', required: true, max: 200, label: 'Company' },
      website: { type: 'string', max: 300, label: 'Website' },
      sector: { type: 'string', max: 100, label: 'Sector' },
      country: { type: 'string', max: 60, label: 'Country' },
      city: { type: 'string', max: 100, label: 'City' },
      employees: { type: 'string', max: 40, label: 'Employees' },
      contact_name: { type: 'string', max: 160, label: 'Contact name' },
      contact_title: { type: 'string', max: 160, label: 'Contact title' },
      email: { type: 'email', label: 'Email' },
      phone: { type: 'string', max: 40, label: 'Phone' },
      linkedin_url: { type: 'string', max: 300, label: 'LinkedIn URL' },
      tier: { type: 'enum', values: ['A', 'B', 'C'], default: 'B', label: 'Tier (A = best fit)' },
      stage: { type: 'enum', values: PROSPECT_STAGES, default: 'new', label: 'Stage' },
      campaign: { type: 'string', max: 120, label: 'Campaign' },
      owner_id: { type: 'ref', ref: 'users', label: 'Owner' },
      last_contacted_on: { type: 'date', label: 'Last contacted' },
      next_step_on: { type: 'date', label: 'Next step due' },
      client_id: { type: 'ref', ref: 'clients', label: 'Client (once won)' },
    },
    select: `u.name AS owner_name`,
    joins: `LEFT JOIN users u ON u.id = t.owner_id`,
    columns: ['company', 'contact_name', 'sector', 'country', 'tier', 'stage', 'campaign', 'next_step_on'],
    search: ['t.company', 't.contact_name', 't.email', 't.domain', 't.sector'],
    filters: ['stage', 'tier', 'country', 'sector', 'campaign', 'owner_id'],
    dateField: 'next_step_on',
    order: "t.tier ASC, t.company COLLATE NOCASE ASC",
    display: 'company',
    beforeCreate(data) { data.domain = domainOf(data.website, data.email); },
    beforeUpdate(data, existing) {
      if ('website' in data || 'email' in data) data.domain = domainOf(data.website ?? existing.website, data.email ?? existing.email);
      if (data.stage === 'contacted' && existing.stage !== 'contacted' && !data.last_contacted_on) data.last_contacted_on = new Date().toISOString().slice(0, 10);
    },
  },

  packages: {
    label: 'Packages', singular: 'Package', group: 'Website',
    fields: {
      name: { type: 'string', required: true, max: 80, label: 'Name' },
      slug: { type: 'slug', label: 'URL slug (auto if blank)' },
      tagline: { type: 'string', max: 200, label: 'One-line description' },
      price_label: { type: 'string', max: 80, label: 'Custom price text (optional: replaces the prices below on the site)' },
      duration_label: { type: 'string', max: 80, label: 'Duration shown on site' },
      features: { type: 'text', max: 3000, label: 'What is included (one per line)' },
      billing_type: { type: 'enum', values: ['pilot', 'fixed', 'retainer', 'hourly'], default: 'fixed', label: 'Billing' },
      price_cents: { type: 'money', label: 'Price in USD' },
      currency: { type: 'enum', values: ['USD'], default: 'USD', label: 'Currency of that price' },
      price_xof: { type: 'int', min: 0, max: 1e12, label: 'Price in FCFA (XOF)' },
      price_ngn: { type: 'int', min: 0, max: 1e12, label: 'Price in naira (NGN)' },
      price_ghs: { type: 'int', min: 0, max: 1e12, label: 'Price in cedis (GHS)' },
      price_eur: { type: 'int', min: 0, max: 1e12, label: 'Price in euros (EUR)' },
      price_from: { type: 'bool', default: 0, label: 'Show as "From …"' },
      price_period: { type: 'enum', values: ['once', 'month'], default: 'once', label: 'Price is per' },
      highlighted: { type: 'bool', default: 0, label: 'Highlight on pricing' },
      sort_order: { type: 'int', min: 0, max: 9999, default: 0, label: 'Sort order' },
      published: { type: 'bool', default: 1, label: 'Published' },
    },
    select: '', joins: '',
    columns: ['name', 'price_cents', 'price_xof', 'duration_label', 'billing_type', 'published'],
    search: ['t.name', 't.tagline'],
    filters: ['published', 'billing_type'],
    order: 't.sort_order ASC, t.name ASC',
    display: 'name',
    writeRoles: ADMIN,
    beforeCreate(data) { ensureSlug(data, null, 'packages', 'name'); },
    beforeUpdate(data, existing) { if (data.slug === null) delete data.slug; ensureSlug(data, existing, 'packages', 'name'); },
  },

  services: {
    label: 'Services', singular: 'Service', group: 'Website',
    fields: {
      title: { type: 'string', required: true, max: 120, label: 'Title' },
      slug: { type: 'slug', label: 'URL slug (auto if blank)' },
      summary: { type: 'string', max: 300, label: 'Summary' },
      body: { type: 'text', max: 20000, label: 'Page content (Markdown)' },
      sort_order: { type: 'int', min: 0, max: 9999, default: 0, label: 'Sort order' },
      published: { type: 'bool', default: 1, label: 'Published' },
    },
    select: '', joins: '',
    columns: ['title', 'slug', 'sort_order', 'published'],
    search: ['t.title', 't.summary'],
    filters: ['published'],
    order: 't.sort_order ASC, t.title ASC',
    display: 'title',
    writeRoles: ADMIN,
    beforeCreate(data) { ensureSlug(data, null, 'services'); },
    beforeUpdate(data, existing) { if (data.slug === null) delete data.slug; ensureSlug(data, existing, 'services'); },
  },

  team_members: {
    label: 'People', singular: 'Team member', group: 'Website',
    fields: {
      name: { type: 'string', required: true, max: 120, label: 'Name' },
      slug: { type: 'slug', label: 'URL slug (auto if blank)' },
      position: { type: 'string', max: 120, label: 'Position' },
      bio: { type: 'text', max: 5000, label: 'Biography (Markdown)' },
      email: { type: 'email', label: 'Public email' },
      photo_url: { type: 'url', label: 'Photo URL' },
      sort_order: { type: 'int', min: 0, max: 9999, default: 0, label: 'Sort order' },
      published: { type: 'bool', default: 1, label: 'Published' },
    },
    select: '', joins: '',
    columns: ['name', 'position', 'sort_order', 'published'],
    search: ['t.name', 't.position'],
    filters: ['published'],
    order: 't.sort_order ASC, t.name ASC',
    display: 'name',
    writeRoles: ADMIN,
    beforeCreate(data) { ensureSlug(data, null, 'team_members', 'name'); },
    beforeUpdate(data, existing) { if (data.slug === null) delete data.slug; ensureSlug(data, existing, 'team_members', 'name'); },
  },

  posts: {
    label: 'Insights', singular: 'Article', group: 'Website',
    fields: {
      title: { type: 'string', required: true, max: 200, label: 'Title' },
      slug: { type: 'slug', label: 'URL slug (auto if blank)' },
      excerpt: { type: 'string', max: 400, label: 'Excerpt' },
      body: { type: 'text', max: 50000, label: 'Body (Markdown)' },
      author_id: { type: 'ref', ref: 'team_members', label: 'Author' },
      status: { type: 'enum', values: ['draft', 'published'], default: 'draft', label: 'Status' },
      published_at: { type: 'datetime', label: 'Publish date' },
    },
    select: `a.name AS author_name`,
    joins: `LEFT JOIN team_members a ON a.id = t.author_id`,
    columns: ['title', 'author_name', 'status', 'published_at'],
    search: ['t.title', 't.excerpt', 't.body'],
    filters: ['status', 'author_id'],
    order: 'COALESCE(t.published_at, t.created_at) DESC',
    display: 'title',
    beforeCreate(data) {
      ensureSlug(data, null, 'posts');
      if (data.status === 'published' && !data.published_at) data.published_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
    },
    beforeUpdate(data, existing) {
      if (data.slug === null) delete data.slug;
      ensureSlug(data, existing, 'posts');
      if (data.status === 'published' && !existing.published_at && !data.published_at) {
        data.published_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
      }
    },
  },

  subscribers: {
    label: 'Subscribers', singular: 'Subscriber', group: 'Website',
    fields: {
      email: { type: 'email', required: true, label: 'Email' },
      status: { type: 'enum', values: ['subscribed', 'unsubscribed'], default: 'subscribed', label: 'Status' },
    },
    select: '', joins: '',
    columns: ['email', 'status', 'created_at'],
    search: ['t.email'],
    filters: ['status'],
    order: 't.created_at DESC',
    display: 'email',
    hiddenColumns: ['unsubscribe_token'],
    beforeCreate(data) { data.unsubscribe_token = randomToken(24); },
  },

  outbox: {
    label: 'Outbox', singular: 'Email', group: 'System',
    fields: {
      to_address: { type: 'email', required: true, label: 'To' },
      subject: { type: 'string', required: true, max: 300, label: 'Subject' },
      body: { type: 'text', required: true, max: 20000, label: 'Body' },
      status: { type: 'enum', values: ['queued', 'sent', 'failed'], default: 'queued', label: 'Status' },
    },
    select: '', joins: '',
    columns: ['created_at', 'to_address', 'subject', 'status'],
    search: ['t.to_address', 't.subject'],
    filters: ['status'],
    order: 't.id DESC',
    display: 'subject',
    writeRoles: ADMIN,
  },

  audit_log: {
    label: 'Audit log', singular: 'Audit entry', group: 'System',
    fields: {},
    select: `u.name AS user_name`,
    joins: `LEFT JOIN users u ON u.id = t.user_id`,
    columns: ['created_at', 'user_name', 'action', 'entity_type', 'entity_id', 'ip'],
    search: ['t.action', 't.entity_type', 't.details'],
    filters: ['user_id', 'entity_type', 'action'],
    dateField: 'created_at',
    order: 't.id DESC',
    display: 'action',
    readRoles: ADMIN,
    writeRoles: [],
    deleteRoles: [],
  },
};

for (const [name, r] of Object.entries(resources)) {
  r.name = name;
  r.table = name;
  r.readRoles ||= ROLES_ALL;
  r.writeRoles ||= ROLES_ALL;
  r.deleteRoles ||= ADMIN;
  r.hiddenColumns ||= [];
}

/** Lookup lists used to populate <select> inputs for ref fields. */
const LOOKUPS = {
  users: "SELECT id, name AS label FROM users WHERE active = 1 ORDER BY name",
  services: 'SELECT id, title AS label FROM services ORDER BY sort_order, title',
  packages: 'SELECT id, name AS label FROM packages ORDER BY sort_order, name',
  clients: "SELECT id, name AS label FROM clients ORDER BY name COLLATE NOCASE",
  engagements: "SELECT id, reference || ' — ' || title AS label FROM engagements ORDER BY opened_on DESC, id DESC",
  team_members: 'SELECT id, name AS label FROM team_members ORDER BY sort_order, name',
  invoices: 'SELECT id, number AS label FROM invoices ORDER BY id DESC',
};

module.exports = { resources, LOOKUPS, nextSequence, domainOf, addDays, PROSPECT_STAGES, LEAD_SOURCES, SOCIAL_SOURCES };
