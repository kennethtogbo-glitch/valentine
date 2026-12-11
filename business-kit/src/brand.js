'use strict';
// Shared brand data for every generated document.
const path = require('path');
const FONT_DIR = path.join(__dirname, '..', '..', 'public', 'fonts');

const FIRM = {
  name: 'Akouete & Partners',
  legal: 'Akouete & Partners',
  tagline: 'Practical AI for African businesses',
  city: 'Lome, Republic of Togo',
  address: 'Lome, Republic of Togo',
  phone: '+20 155 114 5805',
  whatsapp: '+20 155 114 5805',
  email: 'clients@akouetepartners.com',
  web: 'www.akouetepartners.com',
  url: 'https://www.akouetepartners.com',
  rccm: 'RCCM [TG-LOM-____-B-_____]',
  nif: 'NIF [__________]',
  bank: '[Bank name], IBAN [TG__ ____ ____ ____ ____ ____ ___]',
};

const C = { navy: '141C33', indigo: '24346B', blue: '2F55C0', slate: '5B6FA8', brass: 'C4A052', brassText: '7A5C17',
  text: '1E2235', muted: '555B70', line: 'D9DCE3', grey: 'EFEFF1', paper: 'F6F6F8', white: 'FFFFFF' };

const PACKAGES = [
  { name: 'Starter', price: '300 000 FCFA', usd: 'USD 500', when: 'About 1 week + 3 months of running',
    what: 'One AI assistant or automation for a single task, built on your tools, hosted and fixed for 3 months, with a short training session.' },
  { name: 'Pilot', price: '900 000 FCFA', usd: 'USD 1,500', when: 'Fixed price, 2 weeks',
    what: 'One workflow automated and tested on real work, with a measured result, hand-over documents and a recommendation.' },
  { name: 'Build', price: 'From 2 400 000 FCFA', usd: 'from USD 4,000', when: '4–6 weeks',
    what: 'Up to 4 connected workflows rolled out across a team, integrated with your CRM, accounting or ERP, with staff training.' },
  { name: 'Run', price: 'From 360 000 FCFA / month', usd: 'from USD 600 / month', when: 'Monthly, cancel any time',
    what: 'Monitoring, fixes, monthly improvements, a usage and savings report, and priority support.' },
];

const SERVICES = [
  ["AI agents: build and manage", "We design, build and manage AI agents that answer customers, qualify leads, book meetings and support staff, on WhatsApp, web and email."],
  ["Workflow automation", "Connect the tools you already use so work moves by itself: leads, orders, invoices, approvals, reminders and reports."],
  ["Business operations management", "Map, streamline and run day-to-day operations: finance and admin, documents, reporting and KPIs."],
  ["AI and systems project management", "Run AI, CRM, ERP and software projects end to end: scope, plan, vendors, testing, go-live and adoption."],
  ["AI consulting and training", "Independent advice on where AI pays back, simple rules for safe use, and practical training for your team."],
];

// Inline SVG of the A&P monogram. `fg` = letters, `amp` = ampersand and frame.
function monogram({ fg = '#141C33', amp = '#C4A052', frame = true, w = 120 } = {}) {
  const h = Math.round(w * 64 / 120);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 120 64">${frame ? `<rect x="2" y="2" width="116" height="60" fill="none" stroke="${amp}" stroke-width="3"/>` : ''}<text x="60" y="45" text-anchor="middle" font-family="Lato, Arial, sans-serif" font-weight="700" font-size="40" letter-spacing="1" fill="${fg}">A<tspan fill="${amp}">&amp;</tspan>P</text></svg>`;
}

function fontCss() {
  const f = (w, s = 'normal', file) => `@font-face{font-family:Lato;font-style:${s};font-weight:${w};src:url("file://${FONT_DIR}/${file}") format("woff2");}`;
  return f(300, 'normal', 'lato-latin-300-normal.woff2') + f(400, 'normal', 'lato-latin-400-normal.woff2') +
    f(400, 'italic', 'lato-latin-400-italic.woff2') + f(700, 'normal', 'lato-latin-700-normal.woff2');
}

// Render HTML to PDF or PNG with Chromium.
async function render(html, { pdf, png, width, height, pageWidth, pageHeight, scale = 2, omitBackground = false } = {}) {
  const { chromium } = require('playwright');
  const fs = require('fs'); const os = require('os');
  const tmp = path.join(os.tmpdir(), `kit-${process.pid}-${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: width || 800, height: height || 600 }, deviceScaleFactor: scale });
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
  if (pdf) await p.pdf({ path: pdf, width: pageWidth, height: pageHeight, printBackground: true, preferCSSPageSize: true });
  if (png) await p.screenshot({ path: png, omitBackground, clip: { x: 0, y: 0, width, height } });
  await b.close(); fs.unlinkSync(tmp);
}

module.exports = { FIRM, C, PACKAGES, SERVICES, monogram, fontCss, render };
