'use strict';
/**
 * Outbound email is written to the `outbox` table so nothing is lost and staff can
 * review it in the back office. Plug a real transport in `deliver()` (SMTP, SES,
 * Postmark...) and run `processOutbox()` on an interval to send queued messages.
 */
const db = require('./db');

function queue(to, subject, body) {
  const r = db.get().prepare('INSERT INTO outbox (to_address, subject, body) VALUES (?, ?, ?)').run(to, subject, body);
  return Number(r.lastInsertRowid);
}

// Default transport: log only. Replace with a real provider in production.
async function deliver(msg) {
  if (process.env.MAIL_LOG === '1') console.log(`[mail] to=${msg.to_address} subject=${msg.subject}`);
  return { delivered: false };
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
