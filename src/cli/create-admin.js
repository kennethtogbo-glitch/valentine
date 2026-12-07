'use strict';
// Usage: npm run create-admin -- "Full Name" email@example.com 'a-long-password' [admin|staff]
const db = require('../db');
const { hashPassword } = require('../util');

const [name, email, password, role = 'admin'] = process.argv.slice(2);
if (!name || !email || !password) {
  console.error('Usage: npm run create-admin -- "Full Name" email@example.com \'password\' [admin|staff]');
  process.exit(1);
}
if (password.length < 10) { console.error('Password must be at least 10 characters.'); process.exit(1); }
if (!['admin', 'staff'].includes(role)) { console.error('Role must be admin or staff.'); process.exit(1); }

db.open();
const existing = db.get().prepare('SELECT id FROM users WHERE email = ?').get(email);
if (existing) {
  db.get().prepare('UPDATE users SET name = ?, password_hash = ?, role = ?, active = 1 WHERE id = ?').run(name, hashPassword(password), role, existing.id);
  console.log(`Updated ${email} (${role}).`);
} else {
  db.get().prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(name, email, hashPassword(password), role);
  console.log(`Created ${email} (${role}).`);
}
db.close();
