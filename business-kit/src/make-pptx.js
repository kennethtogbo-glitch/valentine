'use strict';
const path = require('path'); const fs = require('fs');
const pptxgen = require('pptxgenjs'); const QR = require('qrcode');
const SKILL = require('child_process').execSync('ls -d /root/.claude/skills/synced/*/pptx').toString().trim();
const { applyTheme } = require(path.join(SKILL, 'scripts', 'apply_theme.js'));
const { FIRM, PACKAGES, SERVICES } = require('./brand');
const OUT = path.join(__dirname, '..', 'out');
const LOGOS = path.join(OUT, '01-Brand', 'Logos');
const img64 = (f) => 'image/png;base64,' + fs.readFileSync(path.join(LOGOS, f)).toString('base64');

const THEME = { name: 'Akouete & Partners', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: '1E2235', lt1: 'FFFFFF', dk2: '141C33', lt2: 'EFEFF1', accent1: '24346B', accent2: 'C4A052', accent3: '2F55C0', accent4: '5B6FA8', accent5: '7A5C17', accent6: '555B70', hlink: '2F55C0', folHlink: '5B6FA8' } };

async function deck() {
  const pres = new pptxgen(); pres.layout = 'LAYOUT_16x9'; pres.author = FIRM.name; pres.company = 'Akouete &amp; Partners'; pres.title = 'Akouete & Partners – Sales deck';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const logoW = img64('logo-horizontal-white.png'); const mono = img64('monogram-white.png');
  pres.defineSlideMaster({ title: 'DARK', background: { color: '141C33' },
    objects: [{ image: { data: mono, x: 0.6, y: 0.5, w: 1.1, h: 0.59 } }],
    placeholders: undefined });
  pres.defineSlideMaster({ title: 'CONTENT', background: { color: 'FFFFFF' },
    objects: [
      { rect: { x: 0, y: 0, w: 10, h: 0.95, fill: { color: '141C33' } } },
      { rect: { x: 0, y: 0.95, w: 10, h: 0.04, fill: { color: 'C4A052' } } },
      { image: { data: logoW, x: 8.2, y: 0.33, w: 1.3, h: 0.28 } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.14, w: 7.6, h: 0.7, fontSize: 22, bold: true, color: 'FFFFFF', valign: 'middle', align: 'left', margin: 0 }, text: '' } },
      { text: { text: FIRM.web, options: { x: 0.5, y: 5.25, w: 4, h: 0.25, fontSize: 9, color: '555B70', margin: 0 } } },
    ],
    slideNumber: { x: 9.1, y: 5.25, w: 0.4, h: 0.25, fontSize: 9, color: '555B70', align: 'right' } });
  const add = (master, section) => pres.addSlide({ masterName: master, sectionTitle: section });
  const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: 'Arial', color: '1E2235', fontSize: 14, valign: 'top', ...o });

  // 1 Title
  pres.addSection({ title: 'Opening' });
  let s = add('DARK', 'Opening');
  T(s, 'AI CONSULTING · LOMÉ, TOGO', { x: 0.6, y: 1.9, w: 8, h: 0.3, fontSize: 11, color: 'C4A052', charSpacing: 3, objectName: 'eyebrow' });
  T(s, 'Practical AI for African businesses', { x: 0.6, y: 2.25, w: 8.5, h: 1.3, fontSize: 40, bold: true, color: 'FFFFFF', objectName: 'title' });
  T(s, 'We automate one costly, repetitive process in two weeks, for a fixed price, and measure the result before you scale.', { x: 0.6, y: 3.75, w: 7, h: 0.8, fontSize: 16, color: 'C3CAE0', objectName: 'subtitle' });
  T(s, `${FIRM.web}  ·  ${FIRM.email}`, { x: 0.6, y: 4.9, w: 8, h: 0.3, fontSize: 11, color: 'C3CAE0', objectName: 'contact' });
  s.addNotes('Introduce yourself and Akouete & Partners in one sentence. Ask what they hope to get from the meeting.');

  // 2 Problem
  pres.addSection({ title: 'Why AI now' });
  s = add('CONTENT', 'Why AI now'); s.addText('Hours lost to work a machine can do', { placeholder: 'title' });
  const probs = [['20+', 'hours a week', 'answering the same customer questions on WhatsApp, often after hours'], ['6 min', 'per invoice', 'typing supplier invoices into accounting software by hand'], ['Weekly', 'a manual report', 'copied from several spreadsheets, with errors']];
  probs.forEach(([big, unit, d], i) => { const x = 0.5 + i * 3.1;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.4, w: 2.85, h: 3.2, fill: { color: 'EFEFF1' }, line: { color: 'EFEFF1' }, objectName: `card${i}` });
    T(s, big, { x: x + 0.25, y: 1.65, w: 2.4, h: 0.8, fontSize: 36, bold: true, color: '24346B' });
    T(s, unit, { x: x + 0.25, y: 2.45, w: 2.4, h: 0.35, fontSize: 14, bold: true, color: '7A5C17' });
    T(s, d, { x: x + 0.25, y: 2.9, w: 2.4, h: 1.5, fontSize: 14, color: '555B70' }); });
  T(s, 'Typical examples from businesses we speak to; your discovery call measures your own numbers.', { x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 10, color: '555B70', italic: true });
  s.addNotes('Ask: which of these sounds like your business? Which task takes your team the most time?');

  // 3 Services
  pres.addSection({ title: 'What we do' });
  s = add('CONTENT', 'What we do'); s.addText('What we do', { placeholder: 'title' });
  SERVICES.forEach(([t, d], i) => { const x = 0.5 + (i % 2) * 4.6, y = 1.2 + Math.floor(i / 2) * 1.3;
    s.addShape(pres.shapes.OVAL, { x, y: y + 0.05, w: 0.5, h: 0.5, fill: { color: i === 0 ? 'C4A052' : '24346B' }, line: { color: 'FFFFFF' } });
    T(s, String(i + 1), { x, y: y + 0.05, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    T(s, t, { x: x + 0.7, y, w: 3.7, h: 0.4, fontSize: 14, bold: true, color: '141C33', fit: 'shrink' });
    T(s, d, { x: x + 0.7, y: y + 0.4, w: 3.7, h: 0.8, fontSize: 12, color: '555B70' }); });

  // 4 Workflows
  s = add('CONTENT', 'What we do'); s.addText('Typical first workflows', { placeholder: 'title' });
  const flows = [['WhatsApp assistant', 'Answers customer questions day and night, in French and English, and books appointments'], ['Invoice processing', 'Reads supplier invoices, checks them and enters them in your accounting software'], ['Lead follow-up', 'Qualifies leads from Facebook, Instagram and your website, and books calls'], ['Automatic reports', 'Builds weekly sales and stock reports and sends them by themselves'], ['Document checks', 'Checks IDs and forms for customer onboarding, with a person approving'], ['Staff assistant', 'Answers staff questions from your procedures and policies']];
  flows.forEach(([t, d], i) => { const x = 0.5 + (i % 3) * 3.05, y = 1.3 + Math.floor(i / 3) * 1.95;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.85, h: 1.75, fill: { color: i === 0 ? '141C33' : 'EFEFF1' }, line: { color: i === 0 ? '141C33' : 'EFEFF1' } });
    T(s, t, { x: x + 0.2, y: y + 0.18, w: 2.45, h: 0.4, fontSize: 16, bold: true, color: i === 0 ? 'FFFFFF' : '141C33' });
    T(s, d, { x: x + 0.2, y: y + 0.6, w: 2.45, h: 1.1, fontSize: 12, color: i === 0 ? 'C3CAE0' : '555B70' }); });

  // 5 Pilot
  pres.addSection({ title: 'How we work' });
  s = add('CONTENT', 'How we work'); s.addText('The two-week pilot', { placeholder: 'title' });
  const steps = [['Days 1–3', 'Discover', 'Workshop with your team, map the process, agree the success measure'], ['Days 4–9', 'Build', 'We build the assistant or workflow on your tools'], ['Days 10–13', 'Test', 'It runs on real work, with your team checking'], ['Day 14', 'Decide', 'Measured result, training, hand-over and our recommendation']];
  s.addShape(pres.shapes.LINE, { x: 0.9, y: 1.85, w: 8.2, h: 0, line: { color: 'D9DCE3', width: 2 } });
  steps.forEach(([w, t, d], i) => { const x = 0.5 + i * 2.3;
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 1.55, w: 0.6, h: 0.6, fill: { color: i === 3 ? 'C4A052' : '24346B' }, line: { color: 'FFFFFF', width: 2 } });
    T(s, String(i + 1), { x: x + 0.15, y: 1.55, w: 0.6, h: 0.6, fontSize: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    T(s, w.toUpperCase(), { x, y: 2.35, w: 2.1, h: 0.3, fontSize: 11, bold: true, color: '7A5C17', charSpacing: 1 });
    T(s, t, { x, y: 2.65, w: 2.1, h: 0.4, fontSize: 18, bold: true, color: '141C33' });
    T(s, d, { x, y: 3.1, w: 2.1, h: 1.3, fontSize: 13, color: '555B70' }); });
  T(s, 'You pay 50% at the start and 50% at hand-over. You decide what to scale only after you see the result.', { x: 0.5, y: 4.55, w: 9, h: 0.45, fontSize: 14, bold: true, color: '24346B' });

  // 6 Example before/after
  s = add('CONTENT', 'How we work'); s.addText('Example: a pharmacy WhatsApp assistant', { placeholder: 'title' });
  const col = (x, head, fill, fg, items) => { s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 4.4, h: 3.55, fill: { color: fill }, line: { color: fill } });
    T(s, head, { x: x + 0.3, y: 1.45, w: 3.8, h: 0.45, fontSize: 18, bold: true, color: fg === 'FFFFFF' ? 'C4A052' : '141C33' });
    T(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })), { x: x + 0.3, y: 2.0, w: 3.85, h: 2.7, fontSize: 14, color: fg, paraSpaceAfter: 8 }); };
  col(0.5, 'Before', 'EFEFF1', '1E2235', ['Two staff answer 150 messages a day', 'Customers wait hours after closing time', 'Same questions: opening hours, stock, prices, delivery', 'Orders lost when nobody replies']);
  col(5.1, 'After two weeks', '141C33', 'FFFFFF', ['Assistant answers common questions in seconds, in French and English', 'Hands complex cases and orders to staff', 'Works at night and on weekends', 'Staff focus on customers in the shop']);
  T(s, 'Illustrative example. Your pilot sets and measures your own target.', { x: 0.5, y: 4.95, w: 9, h: 0.25, fontSize: 10, italic: true, color: '555B70' });

  // 7 Packages
  pres.addSection({ title: 'Packages' });
  s = add('CONTENT', 'Packages'); s.addText('Simple, fixed prices', { placeholder: 'title' });
  PACKAGES.forEach((p, i) => { const x = 0.5 + i * 2.3; const f = i === 0;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.1, h: 3.5, fill: { color: f ? '141C33' : 'FFFFFF' }, line: { color: f ? '141C33' : 'D9DCE3' }, shadow: f ? { type: 'outer', color: '141C33', blur: 8, offset: 3, angle: 90, opacity: 0.3 } : undefined });
    T(s, p.name, { x: x + 0.18, y: 1.45, w: 1.8, h: 0.4, fontSize: 18, bold: true, color: f ? 'C4A052' : '141C33' });
    T(s, p.price.replace('From ', 'From\n').replace(' / month', '\n/ month'), { x: x + 0.18, y: 1.9, w: 1.8, h: 0.95, fontSize: 15, bold: true, color: f ? 'FFFFFF' : '24346B' });
    T(s, p.usd, { x: x + 0.18, y: 2.85, w: 1.8, h: 0.25, fontSize: 10, color: f ? 'C3CAE0' : '555B70' });
    T(s, p.when, { x: x + 0.18, y: 3.12, w: 1.8, h: 0.4, fontSize: 10, bold: true, color: f ? 'C4A052' : '2F55C0' });
    T(s, p.what, { x: x + 0.18, y: 3.52, w: 1.8, h: 1.25, fontSize: 10, color: f ? 'F2F3F7' : '1E2235' }); });
  T(s, 'Excluding taxes; usage fees at cost. Pay by bank transfer, mobile money or card.', { x: 0.5, y: 4.9, w: 9, h: 0.25, fontSize: 10, color: '555B70' });

  // 8 You get / we need
  s = add('CONTENT', 'Packages'); s.addText('What you get, and what we need from you', { placeholder: 'title' });
  const two = (x, head, items, dark) => { s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 4.4, h: 3.6, fill: { color: dark ? '24346B' : 'EFEFF1' }, line: { color: dark ? '24346B' : 'EFEFF1' } });
    T(s, head, { x: x + 0.3, y: 1.45, w: 3.8, h: 0.45, fontSize: 18, bold: true, color: dark ? 'FFFFFF' : '141C33' });
    T(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })), { x: x + 0.3, y: 2.0, w: 3.85, h: 2.8, fontSize: 14, color: dark ? 'F2F3F7' : '1E2235', paraSpaceAfter: 8 }); };
  two(0.5, 'You get', ['A working assistant or workflow on your tools', 'A measured result against an agreed target', 'Hand-over documents and team training', 'A written recommendation on what to scale'], true);
  two(5.1, 'We need', ['A sponsor and a process owner, about 3 hours a week', 'Access to the tools involved, by day 2', '20–100 real examples of the work', 'Quick feedback during the test days'], false);

  // 9 Data
  pres.addSection({ title: 'Trust' });
  s = add('CONTENT', 'Trust'); s.addText('Your data stays yours', { placeholder: 'title' });
  const trust = [['NDA and data agreement', 'Signed before you share anything sensitive'], ['Minimum data', 'We use samples and anonymised data where we can'], ['No training on your data', 'We only use AI providers that do not train on customer inputs'], ['A person in the loop', 'Human checks where a mistake would matter'], ['Your accounts', 'Tools set up in your name; you keep control'], ['Local law', 'Togo\'s data protection law, and Ghana or Nigeria where relevant']];
  trust.forEach(([t, d], i) => { const x = 0.5 + (i % 2) * 4.6, y = 1.25 + Math.floor(i / 2) * 1.25;
    s.addShape(pres.shapes.OVAL, { x, y: y + 0.05, w: 0.45, h: 0.45, fill: { color: 'C4A052' }, line: { color: 'C4A052' } });
    T(s, '✓', { x, y: y + 0.05, w: 0.45, h: 0.45, fontSize: 14, bold: true, color: '141C33', align: 'center', valign: 'middle' });
    T(s, t, { x: x + 0.65, y, w: 3.7, h: 0.38, fontSize: 16, bold: true, color: '141C33' });
    T(s, d, { x: x + 0.65, y: y + 0.4, w: 3.7, h: 0.7, fontSize: 13, color: '555B70' }); });

  // 10 Journey
  s = add('CONTENT', 'Trust'); s.addText('From first call to monthly support', { placeholder: 'title' });
  const j = [['Call', '30 minutes'], ['Proposal', 'within 24 h'], ['Pilot', '2 weeks'], ['Results', 'day 14'], ['Build', '4–6 weeks'], ['Run', 'monthly']];
  j.forEach(([t, d], i) => { const x = 0.5 + i * 1.53;
    s.addShape(pres.shapes.CHEVRON, { x, y: 1.9, w: 1.45, h: 1.0, fill: { color: i < 4 ? '24346B' : '141C33' }, line: { color: 'FFFFFF' } });
    T(s, t, { x: x + 0.25, y: 2.08, w: 1.0, h: 0.35, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center' });
    T(s, d, { x: x + 0.25, y: 2.45, w: 1.0, h: 0.3, fontSize: 10, color: 'C3CAE0', align: 'center' }); });
  T(s, 'Most clients start with Starter or a Pilot. Build and Run only come after a measured result.', { x: 0.5, y: 3.4, w: 9, h: 0.5, fontSize: 16, color: '1E2235' });
  T(s, 'Run plan: monitoring, fixes, monthly improvements, a usage and savings report, and priority support with response times in writing.', { x: 0.5, y: 4.0, w: 9, h: 0.7, fontSize: 14, color: '555B70' });

  // 11 Why us
  s = add('CONTENT', 'Trust'); s.addText('Why Akouete & Partners', { placeholder: 'title' });
  const why = [['Fixed price', 'You know the cost before we start'], ['Measured result', 'You see it before you scale'], ['Your tools', 'No new system for your team'], ['Local', 'Lome, Nairobi, Cairo and Abuja'], ['Bilingual', 'French and English, with the same care'], ['We stay', 'Monthly support after launch']];
  why.forEach(([t, d], i) => { const x = 0.5 + (i % 3) * 3.05, y = 1.3 + Math.floor(i / 3) * 1.8;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.85, h: 1.6, fill: { color: 'EFEFF1' }, line: { color: 'EFEFF1' } });
    T(s, t, { x: x + 0.25, y: y + 0.25, w: 2.4, h: 0.45, fontSize: 20, bold: true, color: i % 2 ? '24346B' : '7A5C17' });
    T(s, d, { x: x + 0.25, y: y + 0.75, w: 2.4, h: 0.7, fontSize: 14, color: '555B70' }); });

  // 12 Next steps
  pres.addSection({ title: 'Next steps' });
  s = add('DARK', 'Next steps');
  T(s, 'NEXT STEPS', { x: 0.6, y: 1.45, w: 6, h: 0.3, fontSize: 11, color: 'C4A052', charSpacing: 3 });
  T(s, 'Let\'s pick the first process', { x: 0.6, y: 1.8, w: 6.2, h: 0.7, fontSize: 32, bold: true, color: 'FFFFFF' });
  [['1', 'Agree the process and the success measure'], ['2', 'Receive a fixed-price proposal within 24 hours'], ['3', 'Start the pilot within a week']].forEach(([n, t], i) => { const y = 2.7 + i * 0.6;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.42, h: 0.42, fill: { color: 'C4A052' }, line: { color: 'C4A052' } });
    T(s, n, { x: 0.6, y, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: '141C33', align: 'center', valign: 'middle' });
    T(s, t, { x: 1.2, y: y + 0.02, w: 5.6, h: 0.4, fontSize: 16, color: 'F2F3F7', valign: 'middle' }); });
  T(s, `${FIRM.web}/book  ·  ${FIRM.email}  ·  WhatsApp ${FIRM.whatsapp}`, { x: 0.6, y: 4.85, w: 8.8, h: 0.3, fontSize: 12, color: 'C3CAE0' });
  const qr = await QR.toDataURL(FIRM.url + '/book.html', { margin: 1, width: 600, color: { dark: '#141C33', light: '#FFFFFF' } });
  s.addImage({ data: 'image/png;base64,' + qr.split(',')[1], x: 7.3, y: 1.8, w: 2.0, h: 2.0, altText: 'QR code to book a discovery call' });
  T(s, 'Scan to book a call', { x: 7.3, y: 3.85, w: 2.0, h: 0.3, fontSize: 11, color: 'C3CAE0', align: 'center' });

  const file = path.join(OUT, '03-Sales-and-Marketing', 'Sales-Deck.pptx');
  await pres.writeFile({ fileName: file }); await applyTheme(file, THEME); return file;
}

async function cards() {
  // 85 x 55 mm trim + 3 mm bleed each side = 91 x 61 mm.
  const mm = (v) => v / 25.4; const W = mm(91), H = mm(61), B = mm(3);
  const pres = new pptxgen(); pres.defineLayout({ name: 'CARD', width: W, height: H }); pres.layout = 'CARD';
  pres.company = 'Akouete &amp; Partners'; pres.title = 'Business cards';
  const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: 'Arial', valign: 'top', ...o });
  const ico = (f) => 'image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', '..', 'wix-site', 'img', f)).toString('base64');
  // Front (same for everyone)
  let s = pres.addSlide(); s.background = { color: '141C33' };
  s.addImage({ data: img64('monogram-white.png'), x: W / 2 - mm(16), y: B + mm(8), w: mm(32), h: mm(17), altText: 'A&P monogram' });
  T(s, 'Practical Solutions for Businesses', { x: B, y: B + mm(28), w: W - 2 * B, h: mm(5), fontSize: 8, italic: true, color: 'C4A052', align: 'center' });
  T(s, 'Lome  ·  Nairobi  ·  Cairo  ·  Abuja', { x: B, y: B + mm(34), w: W - 2 * B, h: mm(4), fontSize: 6.5, color: 'C3CAE0', align: 'center' });
  T(s, FIRM.web, { x: B, y: B + mm(45), w: W - 2 * B, h: mm(4), fontSize: 7, color: 'FFFFFF', align: 'center' });
  s.addNotes('FRONT. Same for everyone. The 3 mm outer border is bleed and is trimmed off by the printer.');
  // Back, one per person
  const people = [
    ['Kenneth Togbo', 'Managing Partner', 'kenneth@akouetepartners.com'],
    ['Client Services', 'Akouete & Partners', 'clients@akouetepartners.com'],
    ['[Full Name]', '[Title]', '[firstname]@akouetepartners.com'],
  ];
  for (const [name, title, email] of people) {
    s = pres.addSlide(); s.background = { color: 'FFFFFF' };
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: B + mm(13), fill: { color: '141C33' }, line: { color: '141C33' } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: B + mm(13), w: W, h: mm(0.7), fill: { color: 'C4A052' }, line: { color: 'C4A052' } });
    s.addImage({ data: img64('logo-horizontal-white.png'), x: B + mm(5), y: B + mm(3.3), w: mm(29), h: mm(6.2), altText: 'Akouete & Partners' });
    s.addImage({ data: 'image/png;base64,' + fs.readFileSync(path.join(__dirname, 'card-tech.png')).toString('base64'), x: W - mm(30), y: B + mm(15), w: mm(30), h: mm(40), altText: 'Circuit pattern' });
    T(s, name, { x: B + mm(5), y: B + mm(17.5), w: mm(70), h: mm(5.5), fontSize: 11, bold: true, color: '141C33' });
    T(s, title, { x: B + mm(5), y: B + mm(23), w: mm(70), h: mm(4), fontSize: 7.5, bold: true, color: '7A5C17' });
    T(s, [
      { text: email, options: { breakLine: true } },
      { text: 'Phone: +201551145805', options: { breakLine: true } },
      { text: FIRM.web }], { x: B + mm(5), y: B + mm(30), w: mm(60), h: mm(13), fontSize: 7, color: '1E2235', lineSpacingMultiple: 1.25 });
    [['icon-linkedin.png', 'LinkedIn', 'https://www.linkedin.com/company/akouete-partners'], ['icon-facebook.png', 'Facebook', 'https://www.facebook.com/profile.php?id=61597663192928'], ['icon-instagram.png', 'Instagram', 'https://www.instagram.com/akouete_partners']].forEach(([f, alt, url], i) =>
      s.addImage({ data: ico(f), x: B + mm(5) + i * mm(6), y: B + mm(45.5), w: mm(4.5), h: mm(4.5), altText: alt, hyperlink: { url } }));
    T(s, '@akouete_partners', { x: B + mm(24), y: B + mm(46), w: mm(40), h: mm(4), fontSize: 6.5, color: '555B70' });
    s.addNotes(name.startsWith('[') ? 'BACK – TEMPLATE. Duplicate this slide, replace the name, title and email, then File > Export > PDF. Keep text inside the 5 mm safe zone.' : `BACK – ${name}. Ready to print.`);
  }
  const file = path.join(OUT, '02-Stationery', 'Business-Cards.pptx');
  await pres.writeFile({ fileName: file }); await applyTheme(file, THEME); return file;
}

(async () => { console.log(await deck()); console.log(await cards()); })().catch((e) => { console.error(e); process.exit(1); });
