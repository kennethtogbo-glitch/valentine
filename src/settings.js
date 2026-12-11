'use strict';
const db = require('./db');

/** Editable firm details shown across the public site. */
const DEFAULTS = {
  firm_name: 'Akouete & Partners',
  tagline: 'Clear counsel. Patient capital.',
  headline: 'AI agents and automated workflows for African businesses.',
  intro: 'Akouete & Partners designs, builds and runs AI agents and automated workflows for companies across Africa. We start with one costly, repetitive process, prove the result in a fixed-price two-week pilot, then scale what works.',
  email: 'clients@akouetepartners.com',
  phone: '+20 155 114 5805',
  whatsapp: '+20 155 114 5805',
  address: 'Lome, Republic of Togo',
  office_hours: 'Monday – Friday, 8:00 – 18:00 Cairo time (GMT+2)',
  // A Cal.com (or Calendly) booking link; when set, the booking page embeds it.
  booking_url: 'https://cal.com/kenneth-togbo-tp8654/discovery-call',
  default_currency: 'USD',
  // yes = show package prices on the website; no = show "Fixed price, quoted after a call" instead.
  show_prices: 'yes',
  // Currency shown first on the website: USD, EUR, XOF (FCFA), NGN or GHS. Visitors can switch.
  price_currency: 'USD',
  // Printed on every invoice. Replace the blanks with your real details.
  payment_instructions: 'Mobile money: Flooz [+228 __ __ __ __] · Mixx by Yas [+228 __ __ __ __]\nBank transfer (FCFA): [Bank name], account [__________], IBAN [__________], SWIFT [________]\nPlease quote the invoice number as the payment reference.',
  linkedin_url: 'https://www.linkedin.com/company/akouete-partners',
  instagram_url: 'https://www.instagram.com/akouete_partners',
  facebook_url: 'https://www.facebook.com/akouetepartners',
  tiktok_url: 'https://www.tiktok.com/@akouetepartners',
  // One per line: value|label  (shown on the home page hero; leave blank to hide)
  hero_stats: '2 weeks|From kickoff to a working pilot\nFixed price|Agreed before we start\nFR · EN|We work in both languages',
  about: 'Akouete & Partners is a boutique advisory firm based in Lome, Nairobi, Cairo and Abuja. Our first practice helps companies put AI to work: we find the processes where agents and automation pay back fastest, build them on proven tools, and train your team to run them.\n\nWe work in French and English with businesses in Togo, Ghana, Nigeria and across Africa, and we price every engagement up front.',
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
