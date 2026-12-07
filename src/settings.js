'use strict';
const db = require('./db');

/** Editable firm details shown across the public site. */
const DEFAULTS = {
  firm_name: 'Amani & Partners',
  tagline: 'Counsel you can trust. Results you can measure.',
  intro: 'Amani & Partners is an independent advisory firm helping businesses, institutions and families navigate legal, regulatory and commercial decisions with clarity and confidence.',
  email: 'hello@amanipartners.example',
  phone: '+254 700 000 000',
  address: 'Amani House, 4th Floor\nWaiyaki Way, Westlands\nNairobi, Kenya',
  office_hours: 'Monday – Friday, 8:30 – 17:30 EAT',
  booking_timezone: 'Africa/Nairobi',
  default_currency: 'USD',
  // One per line: value|label  (shown on the home page hero; leave blank to hide)
  hero_stats: '20+|Years advising clients\n12|Jurisdictions covered\n94%|Client retention',
  linkedin_url: '',
  twitter_url: '',
  about: 'Founded on the principle of *amani* — peace of mind — our partners combine deep technical expertise with practical commercial judgement. We work as an extension of our clients\' teams, giving straight answers and owning outcomes.\n\nOur clients range from founders and family businesses to multinationals, development finance institutions and public bodies operating across East Africa and beyond.',
};

const KEYS = Object.keys(DEFAULTS);

function getAll() {
  const rows = db.get().prepare('SELECT key, value FROM settings').all();
  const out = { ...DEFAULTS };
  for (const r of rows) if (KEYS.includes(r.key)) out[r.key] = r.value;
  return out;
}

function update(values) {
  const stmt = db.get().prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const [k, v] of Object.entries(values)) {
    if (KEYS.includes(k)) stmt.run(k, String(v ?? '').slice(0, 5000));
  }
  return getAll();
}

module.exports = { DEFAULTS, KEYS, getAll, update };
