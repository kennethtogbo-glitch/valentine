'use strict';
/**
 * Outbound email is written to the `outbox` table first, so nothing is lost and staff can
 * review it in the back office. The server sends queued messages every minute.
 */
const db = require('./db');
const config = require('./config');

let transport;
function getTransport() {
  if (!config.smtp) return null;
  if (!transport) transport = require('nodemailer').createTransport(config.smtp);
  return transport;
}

function queue(to, subject, body) {
  const r = db.get().prepare('INSERT INTO outbox (to_address, subject, body) VALUES (?, ?, ?)').run(to, subject, body);
  return Number(r.lastInsertRowid);
}

// Sends through SMTP when configured (e.g. Google Workspace: smtp.gmail.com with an app password).
// Without SMTP settings, messages stay queued in the outbox for staff to see.
async function deliver(msg) {
  const t = getTransport();
  if (!t) return { delivered: false };
  await t.sendMail({ from: config.mailFrom, to: msg.to_address, subject: msg.subject, text: msg.body });
  return { delivered: true };
}

async function processOutbox(limit = 20) {
  const rows = db.get().prepare("SELECT * FROM outbox WHERE status = 'queued' ORDER BY id LIMIT ?").all(limit);
  for (const msg of rows) {
    try {
      const out = await deliver(msg);
      if (out.delivered) db.get().prepare("UPDATE outbox SET status='sent', sent_at=datetime('now') WHERE id=?").run(msg.id);
    } catch (err) {
      db.get().prepare("UPDATE outbox SET status='failed', error=? WHERE id=?").run(String(err.message).slice(0, 500), msg.id);
    }
  }
}

module.exports = { queue, processOutbox };
