'use strict';
const db = require('./db');

function audit(req, action, entityType = null, entityId = null, details = null) {
  try {
    db.get().prepare(`INSERT INTO audit_log (user_id, action, entity_type, entity_id, details, ip)
      VALUES (?, ?, ?, ?, ?, ?)`).run(
      req?.user?.id ?? null, action, entityType, entityId ?? null,
      details ? JSON.stringify(details).slice(0, 4000) : null, req?.ip ?? null,
    );
  } catch (err) {
    console.error('audit log failed', err);
  }
}

module.exports = { audit };
