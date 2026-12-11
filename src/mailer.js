'use strict';
/**
 * Outbound email is written to the `outbox` table first, so nothing is lost and staff can
 * review it in the back office. The server sends queued messages every minute.
 */
const db = require('./db');
const config = require('./config');
const { escapeHtml } = require('./util');

// Branded HTML version of a plain-text email: navy letterhead band, logo, brand footer.
// The plain text is always sent too, for clients that do not show HTML.
function brandedHtml(subject, body) {
  const site = config.siteUrl;
  const paras = escapeHtml(body).split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, '<br>')}</p>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#EFEFF1">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEFF1"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;font-family:Arial,Helvetica,sans-serif;color:#1E2235;font-size:15px;line-height:1.55">
<tr><td style="background:#141C33;border-bottom:3px solid #C4A052;padding:20px 28px"><a href="${config.publicUrl}"><img src="${site}/img/logo-white.png" width="168" height="36" alt="Akouete &amp; Partners" style="display:block;border:0"></a></td></tr>
<tr><td style="padding:28px">${paras}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #D9DCE3;font-size:12px;color:#555B70">Akouete &amp; Partners · Lome, Republic of Togo · <a href="${config.publicUrl}" style="color:#2F55C0;text-decoration:none">${escapeHtml(config.publicUrl.replace(/^https?:\/\//, ''))}</a></td></tr>
</table></td></tr></table></body></html>`;
}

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
  await t.sendMail({ from: config.mailFrom, to: msg.to_address, subject: msg.subject, text: msg.body, html: brandedHtml(msg.subject, msg.body) });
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

module.exports = { queue, processOutbox, brandedHtml };
