'use strict';
const config = require('./config');
const db = require('./db');
const auth = require('./auth');
const mailer = require('./mailer');
const { createApp } = require('./app');
const { seedIfEmpty } = require('./seed');

db.open();
seedIfEmpty();

const app = createApp();
const server = app.listen(config.port, config.host, () => {
  console.log(`Akouete & Partners running at ${config.siteUrl} (${config.env})`);
  console.log(`Back office: ${config.siteUrl}/admin/`);
});

// Housekeeping
const housekeeping = setInterval(() => {
  try { auth.purgeExpiredSessions(); } catch (e) { console.error(e); }
  mailer.processOutbox().catch((e) => console.error(e));
}, 60_000);

function shutdown() {
  clearInterval(housekeeping);
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
