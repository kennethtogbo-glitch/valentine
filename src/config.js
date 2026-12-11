'use strict';
const path = require('node:path');

// Minimal .env loader (no dependency): KEY=value lines, # comments.
try {
  const fs = require('node:fs');
  const envFile = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
} catch { /* ignore */ }

const env = process.env;

module.exports = {
  env: env.NODE_ENV || 'development',
  isProd: env.NODE_ENV === 'production',
  port: Number(env.PORT) || 3000,
  host: env.HOST || '0.0.0.0',
  siteUrl: (env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  // The public website, when it is hosted elsewhere (e.g. Wix at www) and this app runs at app.
  publicUrl: (env.PUBLIC_URL || env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  dbFile: env.DB_FILE || path.join(__dirname, '..', 'data', 'akouete.db'),
  sessionDays: Number(env.SESSION_DAYS) || 7,
  trustProxy: env.TRUST_PROXY === '1',
  notifyEmail: env.NOTIFY_EMAIL || 'clients@akouetepartners.com',
  hubspotToken: env.HUBSPOT_TOKEN || '',
  // Optional: internal name of a HubSpot contact property (e.g. lead_source) that receives the lead's source.
  hubspotSourceProperty: /^[a-z][a-z0-9_]{0,99}$/.test(env.HUBSPOT_SOURCE_PROPERTY || '') ? env.HUBSPOT_SOURCE_PROPERTY : '',
  // Shared secret for /api/leads (social media automation: Make, Zapier, n8n, Meta/LinkedIn lead forms).
  // At least 24 characters; the endpoint stays switched off until it is set.
  leadsApiKey: (env.LEADS_API_KEY || '').length >= 24 ? env.LEADS_API_KEY : '',
  smtp: env.SMTP_HOST ? {
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT) || 587,
    secure: env.SMTP_SECURE === '1',
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS || '' } : undefined,
  } : null,
  mailFrom: env.MAIL_FROM || 'Akouete & Partners <clients@akouetepartners.com>',
  // Seed admin (used only by `npm run seed` when no users exist)
  seedAdminEmail: env.ADMIN_EMAIL || 'admin@akouetepartners.com',
  seedAdminPassword: env.ADMIN_PASSWORD || '',
};
