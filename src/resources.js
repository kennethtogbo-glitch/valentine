'use strict';
/**
 * Declarative definitions of every back-office record type. The generic CRUD router
 * (routes/admin.js) and the admin UI (public/admin) are both driven from these, so adding
 * a field here makes it validated, persisted, listed, filtered and editable everywhere.
 */
const db = require('./db');
const { slugify, randomToken, HttpError } = require('./util');

const ROLES_ALL = ['admin', 'staff'];
const ADMIN = ['admin'];

function nextSequence(table, column, prefix) {
  const year = new Date().getUTCFullYear();
  const like = `${prefix}-${year}-%`;
  const row = db.get().prepare(`SELECT ${column} AS v FROM ${table} WHERE ${column} LIKE ? ORDER BY ${column} DESC LIMIT 1`).get(like);
  const last = row ? Number(String(row.v).split('-').pop()) || 0 : 0;
  return `${prefix}-${year}-${String(last + 1).padStart(4, '0')}`;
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
      email: { type: 'email', required: true, label: 'Email' },
      phone: { type: 'phone', label: 'Phone' },
      company: { type: 'string', max: 160, label: 'Organisation' },
      service_id: { type: 'ref', ref: 'services', label: 'Service' },
      message: { type: 'text', required: true, max: 5000, label: 'Message' },
      source: { type: 'enum', values: ['website', 'referral', 'phone', 'email', 'event', 'other'], default: 'website', label: 'Source' },
      status: { type: 'enum', values: ['new', 'contacted', 'qualified', 'converted', 'closed'], default: 'new', label: 'Status' },
      assigned_to: { type: 'ref', ref: 'users', label: 'Assigned to' },
      client_id: { type: 'ref', ref: 'clients', label: 'Client' },
    },
    select: `s.title AS service_title, u.name AS assigned_name, c.name AS client_name`,
    joins: `LEFT JOIN services s ON s.id = t.service_id LEFT JOIN users u ON u.id = t.assigned_to LEFT JOIN clients c ON c.id = t.client_id`,
    columns: ['name', 'company', 'service_title', 'status', 'assigned_name', 'created_at'],
    search: ['t.name', 't.email', 't.company', 't.message'],
    filters: ['status', 'assigned_to', 'service_id', 'source'],
    dateField: 'created_at',
    order: 't.created_at DESC',
    display: 'name',
  },

  appointments: {
    label: 'Consultations', singular: 'Consultation', group: 'Pipeline',
    fields: {
      name: { type: 'string', required: true, max: 120, label: 'Name' },
      email: { type: 'email', required: true, label: 'Email' },
      phone: { type: 'phone', label: 'Phone' },
      service_id: { type: 'ref', ref: 'services', label: 'Service' },
      scheduled_at: { type: 'datetime', required: true, label: 'Date & time' },
      duration_minutes: { type: 'int', min: 15, max: 480, default: 60, label: 'Duration (min)' },
      mode: { type: 'enum', values: ['video', 'phone', 'in_person'], default: 'video', label: 'Mode' },
      notes: { type: 'text', max: 3000, label: 'Notes' },
      status: { type: 'enum', values: ['requested', 'confirmed', 'completed', 'cancelled', 'no_show'], default: 'requested', label: 'Status' },
      assigned_to: { type: 'ref', ref: 'users', label: 'With' },
      client_id: { type: 'ref', ref: 'clients', label: 'Client' },
    },
    select: `s.title AS service_title, u.name AS assigned_name, c.name AS client_name`,
    joins: `LEFT JOIN services s ON s.id = t.service_id LEFT JOIN users u ON u.id = t.assigned_to LEFT JOIN clients c ON c.id = t.client_id`,
    columns: ['scheduled_at', 'name', 'service_title', 'mode', 'status', 'assigned_name'],
    search: ['t.name', 't.email', 't.notes'],
    filters: ['status', 'assigned_to', 'mode', 'service_id'],
    dateField: 'scheduled_at',
    order: 't.scheduled_at ASC',
    display: 'name',
  },

  clients: {
    label: 'Clients', singular: 'Client', group: 'Practice',
    fields: {
      name: { type: 'string', required: true, max: 160, label: 'Name' },
      kind: { type: 'enum', values: ['organization', 'individual'], default: 'organization', label: 'Type' },
      contact_name: { type: 'string', max: 120, label: 'Primary contact' },
      email: { type: 'email', label: 'Email' },
      phone: { type: 'phone', label: 'Phone' },
      address: { type: 'text', max: 500, label: 'Address' },
      tax_id: { type: 'string', max: 60, label: 'Tax / registration no.' },
      status: { type: 'enum', values: ['prospect', 'active', 'inactive'], default: 'active', label: 'Status' },
      owner_id: { type: 'ref', ref: 'users', label: 'Relationship partner' },
    },
    select: `u.name AS owner_name,
      (SELECT COUNT(*) FROM matters m WHERE m.client_id = t.id AND m.status != 'closed') AS open_matters`,
    joins: `LEFT JOIN users u ON u.id = t.owner_id`,
    columns: ['name', 'kind', 'contact_name', 'email', 'status', 'open_matters', 'owner_name'],
    search: ['t.name', 't.contact_name', 't.email'],
    filters: ['status', 'kind', 'owner_id'],
    order: 't.name COLLATE NOCASE ASC',
    display: 'name',
    deleteGuard: (row) => {
      const n = db.get().prepare('SELECT (SELECT COUNT(*) FROM matters WHERE client_id = ?) + (SELECT COUNT(*) FROM invoices WHERE client_id = ?) AS n').get(row.id, row.id).n;
      if (n) throw new HttpError(409, 'This client has matters or invoices. Mark them inactive instead.');
    },
  },

  matters: {
    label: 'Matters', singular: 'Matter', group: 'Practice',
    fields: {
      reference: { type: 'string', max: 40, label: 'Reference (auto if blank)' },
      title: { type: 'string', required: true, max: 200, label: 'Title' },
      client_id: { type: 'ref', ref: 'clients', required: true, label: 'Client' },
      service_id: { type: 'ref', ref: 'services', label: 'Practice area' },
      lead_id: { type: 'ref', ref: 'users', label: 'Lead' },
      description: { type: 'text', max: 5000, label: 'Description' },
      billing_type: { type: 'enum', values: ['hourly', 'fixed', 'retainer', 'pro_bono'], default: 'hourly', label: 'Billing' },
      hourly_rate_cents: { type: 'money', label: 'Hourly rate' },
      status: { type: 'enum', values: ['open', 'on_hold', 'closed'], default: 'open', label: 'Status' },
      opened_on: { type: 'date', label: 'Opened' },
      closed_on: { type: 'date', label: 'Closed' },
    },
    select: `c.name AS client_name, s.title AS service_title, u.name AS lead_name,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries te WHERE te.matter_id = t.id) AS total_minutes,
      (SELECT COALESCE(SUM(minutes),0) FROM time_entries te WHERE te.matter_id = t.id AND te.billable = 1 AND te.invoice_id IS NULL) AS unbilled_minutes`,
    joins: `JOIN clients c ON c.id = t.client_id LEFT JOIN services s ON s.id = t.service_id LEFT JOIN users u ON u.id = t.lead_id`,
    columns: ['reference', 'title', 'client_name', 'lead_name', 'status', 'unbilled_minutes'],
    search: ['t.reference', 't.title', 'c.name'],
    filters: ['status', 'client_id', 'lead_id', 'service_id', 'billing_type'],
    order: 't.opened_on DESC, t.id DESC',
    display: 'title',
    beforeCreate(data) {
      if (!data.reference) data.reference = nextSequence('matters', 'reference', 'AP');
      if (!data.opened_on) data.opened_on = new Date().toISOString().slice(0, 10);
    },
    beforeUpdate(data, existing) {
      if (data.reference === null) delete data.reference;
      if (data.status === 'closed' && existing.status !== 'closed' && !data.closed_on && !existing.closed_on) {
        data.closed_on = new Date().toISOString().slice(0, 10);
      }
    },
  },

  tasks: {
    label: 'Tasks', singular: 'Task', group: 'Practice',
    fields: {
      title: { type: 'string', required: true, max: 200, label: 'Title' },
      details: { type: 'text', max: 5000, label: 'Details' },
      matter_id: { type: 'ref', ref: 'matters', label: 'Matter' },
      assigned_to: { type: 'ref', ref: 'users', label: 'Assignee' },
      due_on: { type: 'date', label: 'Due' },
      priority: { type: 'enum', values: ['low', 'normal', 'high', 'urgent'], default: 'normal', label: 'Priority' },
      status: { type: 'enum', values: ['todo', 'in_progress', 'done'], default: 'todo', label: 'Status' },
    },
    select: `m.reference AS matter_reference, m.title AS matter_title, u.name AS assigned_name,
      CASE WHEN t.status != 'done' AND t.due_on < date('now') THEN 1 ELSE 0 END AS is_overdue`,
    joins: `LEFT JOIN matters m ON m.id = t.matter_id LEFT JOIN users u ON u.id = t.assigned_to`,
    columns: ['title', 'matter_reference', 'assigned_name', 'priority', 'due_on', 'status'],
    search: ['t.title', 't.details'],
    filters: ['status', 'assigned_to', 'matter_id', 'priority'],
    dateField: 'due_on',
    order: "CASE t.status WHEN 'done' THEN 1 ELSE 0 END, t.due_on IS NULL, t.due_on ASC",
    display: 'title',
  },

  time_entries: {
    label: 'Time', singular: 'Time entry', group: 'Billing',
    fields: {
      matter_id: { type: 'ref', ref: 'matters', required: true, label: 'Matter' },
      user_id: { type: 'ref', ref: 'users', label: 'Timekeeper' },
      worked_on: { type: 'date', label: 'Date' },
      minutes: { type: 'int', required: true, min: 1, max: 1440, label: 'Minutes' },
      description: { type: 'string', required: true, max: 500, label: 'Description' },
      billable: { type: 'bool', default: 1, label: 'Billable' },
      invoice_id: { type: 'ref', ref: 'invoices', label: 'Invoice' },
    },
    select: `m.reference AS matter_reference, u.name AS user_name, i.number AS invoice_number`,
    joins: `JOIN matters m ON m.id = t.matter_id LEFT JOIN users u ON u.id = t.user_id LEFT JOIN invoices i ON i.id = t.invoice_id`,
    columns: ['worked_on', 'matter_reference', 'user_name', 'minutes', 'description', 'billable', 'invoice_number'],
    search: ['t.description', 'm.reference'],
    filters: ['matter_id', 'user_id', 'billable', 'invoice_id'],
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
      matter_id: { type: 'ref', ref: 'matters', label: 'Matter' },
      issued_on: { type: 'date', label: 'Issued' },
      due_on: { type: 'date', label: 'Due' },
      currency: { type: 'enum', values: ['USD', 'KES', 'EUR', 'GBP', 'TZS', 'UGX', 'RWF', 'ZAR'], default: 'USD', label: 'Currency' },
      tax_rate_bp: { type: 'int', min: 0, max: 10000, default: 0, label: 'Tax rate (basis points, 1600 = 16%)' },
      status: { type: 'enum', values: ['draft', 'sent', 'paid', 'void'], default: 'draft', label: 'Status' },
      paid_on: { type: 'date', label: 'Paid on' },
      notes: { type: 'text', max: 3000, label: 'Notes / payment instructions' },
    },
    select: `c.name AS client_name, m.reference AS matter_reference, ${INVOICE_TOTALS},
      CASE WHEN t.status = 'sent' AND t.due_on < date('now') THEN 1 ELSE 0 END AS is_overdue`,
    joins: `JOIN clients c ON c.id = t.client_id LEFT JOIN matters m ON m.id = t.matter_id`,
    columns: ['number', 'client_name', 'issued_on', 'due_on', 'total_cents', 'status'],
    search: ['t.number', 'c.name'],
    filters: ['status', 'client_id', 'matter_id', 'currency'],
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
      if (!data.due_on) {
        const d = new Date(data.issued_on + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + 30);
        data.due_on = d.toISOString().slice(0, 10);
      }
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
  clients: "SELECT id, name AS label FROM clients ORDER BY name COLLATE NOCASE",
  matters: "SELECT id, reference || ' — ' || title AS label FROM matters ORDER BY opened_on DESC, id DESC",
  team_members: 'SELECT id, name AS label FROM team_members ORDER BY sort_order, name',
  invoices: 'SELECT id, number AS label FROM invoices ORDER BY id DESC',
};

module.exports = { resources, LOOKUPS, nextSequence };
