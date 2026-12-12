'use strict';
const fs = require('fs'); const path = require('path');
const QR = require('qrcode');
const { FIRM, PACKAGES, SERVICES, monogram, fontCss, render } = require('./brand');
const OUT = path.join(__dirname, '..', 'out');
const css = (extra) => `<style>${fontCss()}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}body{font-family:Lato,Arial,sans-serif;color:#1E2235;font-size:10.5pt;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;padding:18mm 18mm 16mm}
.page:last-child{page-break-after:auto}
.page.banded{padding-top:21mm}.band{position:absolute;left:0;right:0;top:0;height:13mm;background:#141C33;border-bottom:2px solid #C4A052;display:flex;align-items:center;justify-content:space-between;padding:0 18mm;color:#C3CAE0;font-size:8.5pt}
.band .bw{display:flex;align-items:center;gap:8px;color:#fff;font:700 13pt/1 Lato}.band .bw small{display:block;font:400 6.5pt Lato;letter-spacing:.12em;color:#C3CAE0;margin-top:2px}
.navy{background:#141C33;color:#F2F3F7}.grey{background:#EFEFF1}
h1{font:700 30pt/1.1 Lato;margin:0 0 10px;color:#141C33}.navy h1{color:#fff}
h2{font:700 18pt/1.2 Lato;margin:0 0 10px;color:#141C33}.navy h2{color:#fff}
h3{font:700 11.5pt/1.3 Lato;margin:0 0 4px;color:#24346B}
.eyebrow{font:400 9pt Lato;letter-spacing:.12em;text-transform:uppercase;color:#2F55C0;margin:0 0 8px}.navy .eyebrow{color:#C4A052}
.lede{font:300 13pt/1.5 Lato;color:#555B70;margin:0 0 18px}.navy .lede{color:#C3CAE0}
.brass{color:#C4A052}.muted{color:#555B70}p{margin:0 0 8px}
.lines{position:absolute;right:-30mm;top:20mm;opacity:.5}
.foot{position:absolute;left:18mm;right:18mm;bottom:7mm;font-size:8pt;color:#555B70;display:flex;justify-content:space-between;border-top:1px solid #D9DCE3;padding-top:6px}
.navy .foot{color:#C3CAE0;border-color:rgba(255,255,255,.2)}
${extra || ''}</style>`;
const lines = (w = 520, h = 520) => { let s = ''; for (let i = 0; i < 26; i++) s += `<path d="M0 ${h * .55 + i * 3} C ${w * .35} ${h * .2 + i * 9}, ${w * .65} ${h * .9 - i * 6}, ${w} ${h * .3 + i * 5}" stroke="${i % 3 ? '#5B6FA8' : '#C4A052'}" stroke-width="0.8" fill="none" opacity="${0.25 + (i % 5) * 0.08}"/>`; return `<svg class="lines" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`; };
const band = (label) => `<div class="band"><div class="bw">${monogram({ fg: "#fff", w: 44 })}<div>Akouete<small>&amp; Partners</small></div></div><span>${label}</span></div>`;
// Every light page gets the navy letterhead band.
const html = (title, style, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>${css(style)}</head><body>${body.replace(/<section class="page( grey)?">/g, (m, g) => `<section class="page banded${g || ''}">${band(title)}`)}</body></html>`;

async function brochure(qr) {
  const style = `.page{font-size:12pt}.page h2{font-size:25pt;margin-bottom:12px}.page h3{font-size:13.5pt;margin-bottom:6px}.page .lede{font-size:15pt}.page .eyebrow{font-size:10pt}
  .cover{display:flex;flex-direction:column;justify-content:space-between;padding:22mm 20mm}.cover .lines{opacity:.9;top:-10mm;right:-50mm}
  .big{font:700 44pt/1.05 Lato;color:#fff;margin:0 0 18px;max-width:160mm}
  .tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 14px}.tile{background:#fff;border-top:3px solid #5B6FA8;padding:14px 16px 12px}.tile:last-child:nth-child(odd){grid-column:1/-1}
  .tile:nth-child(1){border-top-color:#C4A052}
  ul.check{list-style:none;padding:0;margin:0 0 16px}ul.check li{padding:7px 0 7px 24px;position:relative;border-bottom:1px solid #D9DCE3}ul.check li:before{content:"✓";position:absolute;left:0;color:#C4A052;font-weight:700}
  .stats{display:grid;grid-template-columns:repeat(3,1fr);background:#141C33;color:#fff}.stats div{padding:16px 18px;border-right:1px solid rgba(255,255,255,.15)}.stats b{display:block;font:300 26pt/1.1 Lato;color:#C4A052}.stats span{font-size:10.5pt;color:#C3CAE0}
  .steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0 18px}.step{border-top:3px solid #24346B;padding-top:10px}.step b{display:block;color:#7A5C17;font-size:9.5pt;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
  .pk{display:grid;grid-template-columns:1fr 1fr;gap:14px}.card{border:1px solid #D9DCE3;border-top:4px solid #5B6FA8;padding:12px 16px}.card.f{border-top-color:#C4A052;box-shadow:0 10px 24px -16px rgba(20,28,51,.5)}
  .price{font:300 21pt Lato;color:#141C33;margin:4px 0 0}.usd{font-size:9.5pt;color:#555B70}.when{font-size:9pt;letter-spacing:.06em;text-transform:uppercase;color:#2F55C0;margin:4px 0 8px}
  .why{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;margin:12px 0 18px}.why div{border-left:3px solid #C4A052;padding-left:12px}
  .start{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0 22px}.start div{background:#fff;padding:14px 16px}.start b{display:block;font:700 22pt/1 Lato;color:#C4A052;margin-bottom:6px}
  .cta{background:#141C33;color:#fff;padding:20px 22px;display:flex;gap:22px;align-items:center}.cta svg.q{background:#fff;padding:5px;width:34mm;height:34mm;flex:none}`;
  const body = `
  <section class="page navy cover">${lines(700, 600)}
    <div>${monogram({ fg: '#fff', w: 150 })}</div>
    <div><p class="eyebrow">Lome · Nairobi · Cairo · Abuja</p><h1 class="big">Practical AI for African businesses</h1>
      <p class="lede" style="max-width:135mm">We automate one costly, repetitive process in two weeks, for a fixed price, and measure the result before you scale.</p></div>
    <div style="font-size:9.5pt;color:#C3CAE0">${FIRM.web} · ${FIRM.email} · ${FIRM.phone}</div>
  </section>
  <section class="page grey"><p class="eyebrow">What we do</p><h2>AI that does real work in your business</h2>
    <p class="lede">We design, build and run AI agents and automated workflows on the tools you already use, in French and English.</p>
    <div class="tiles">${SERVICES.map(([t, d]) => `<div class="tile"><h3>${t}</h3><p class="muted" style="margin:0">${d}</p></div>`).join('')}</div>
    <h3>Typical first workflows</h3>
    <ul class="check">${['A WhatsApp assistant that answers customer questions day and night and books appointments', 'Supplier invoices read, checked and entered into your accounting software', 'Leads from Facebook, Instagram and your website qualified and followed up automatically', 'Weekly sales and stock reports produced and sent by themselves'].map((x) => `<li>${x}</li>`).join('')}</ul>
    <h3>What clients can expect</h3><div class="stats"><div><b>10–20 h</b><span>saved per week on one process</span></div><div><b>Minutes</b><span>to reply to customers, not hours</span></div><div><b>14 days</b><span>from kick-off to a measured result</span></div></div>
    <p class="muted" style="font-size:9pt;margin-top:6px">Typical ranges for a first workflow; your pilot measures your own result.</p>
    <div class="foot"><span>Akouete & Partners</span><span>2</span></div></section>
  <section class="page"><p class="eyebrow">How we work</p><h2>The two-week pilot</h2>
    <div class="steps">${[['Days 1–3', 'Discover', 'Workshop with your team; map the process; agree the success measure'], ['Days 4–9', 'Build', 'We build the assistant or workflow on your tools'], ['Days 10–13', 'Test', 'It runs on real work, with your team checking'], ['Day 14', 'Decide', 'You see the measured result, get training and our recommendation']].map(([w, t, d]) => `<div class="step"><b>${w}</b><h3>${t}</h3><p class="muted">${d}</p></div>`).join('')}</div>
    <p class="eyebrow">Packages</p><h2>Simple, fixed prices</h2>
    <div class="pk">${PACKAGES.map((p, i) => `<div class="card${i === 0 ? ' f' : ''}"><h3>${p.name}</h3><div class="price">${p.price.replace(/ (?=\d{3})/g, '&#8239;')}</div><div class="usd">${p.usd}</div><div class="when">${p.when}</div><p style="margin:0;font-size:10.5pt;line-height:1.4">${p.what}</p></div>`).join('')}</div>
    <h3 style="margin-top:14px">Every pilot includes</h3>
    <ul class="check" style="columns:2;column-gap:24px;margin-bottom:8px">${['Process workshop with your team', 'Success measure agreed in writing', 'Build on your own tools and accounts', 'Supervised test on real work', 'Hand-over documents and training', 'Written recommendation for next steps'].map((x) => `<li style="break-inside:avoid;padding-top:4px;padding-bottom:4px">${x}</li>`).join('')}</ul>
    <p class="muted" style="font-size:9pt;margin-top:10px">Prices exclude taxes where they apply. AI and messaging usage fees are paid at cost. Starter and Pilot: 50% at the start, 50% at hand-over. Pay by bank transfer, mobile money (Flooz, Mixx by Yas, MTN MoMo, Orange Money, Wave) or card.</p>
    <div class="foot"><span>Akouete & Partners</span><span>3</span></div></section>
  <section class="page grey"><p class="eyebrow">Why us</p><h2>Why Akouete & Partners</h2>
    <div class="why">${[['Fixed price, measured result', 'You know the cost before we start and see the result before you scale.'], ['Built on your tools', 'WhatsApp, Google or Microsoft, your accounting software: no new system to learn.'], ['Local and bilingual', 'Offices in Lome, Nairobi, Cairo and Abuja, working in French and English.'], ['Your data stays yours', 'NDA and data agreement as standard. We use AI providers that do not train on your data, and keep a person in the loop where it matters.'], ['We stay after launch', 'Our Run plan monitors, fixes and improves your workflows every month.'], ['Practical, not hype', 'We start where AI pays back fastest, and tell you when it is not the right tool.']].map(([t, d]) => `<div><h3>${t}</h3><p class="muted" style="margin:0">${d}</p></div>`).join('')}</div>
    <h3>Who we work with</h3><p class="muted" style="margin-bottom:20px">Retail and distribution, pharmacies and clinics, logistics and transport, schools, microfinance and insurance, hotels, professional services.</p>
    <h3>How to start</h3><div class="start"><div><b>1</b>A 30-minute call about the process that costs you most</div><div><b>2</b>A fixed-price proposal within 24 hours</div><div><b>3</b>A two-week pilot with a measured result</div></div>
    <div class="cta"><div style="flex:1"><p class="eyebrow" style="color:#C4A052">Next step</p><h2 style="color:#fff;margin-bottom:6px">Book a 30-minute discovery call</h2>
      <p style="color:#C3CAE0;margin:0">Tell us which process costs you the most time. If AI can help, you get a fixed-price proposal within 24 hours.</p>
      <p style="margin:10px 0 0;color:#fff">${FIRM.web}/book · ${FIRM.email} · WhatsApp ${FIRM.whatsapp}</p></div>${qr.replace('<svg', '<svg class="q"')}</div>
    <div class="foot"><span>${FIRM.legal} · ${FIRM.address}</span><span>${FIRM.web}</span></div></section>`;
  await render(html('Akouete & Partners brochure', style, body), { pdf: path.join(OUT, '03-Sales-and-Marketing', 'Brochure.pdf'), width: 794, height: 1123, scale: 1 });
}

async function brandGuide() {
  const style = `.sw{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0 18px}.sw>div{height:30mm;padding:8px;font-size:8.5pt;display:flex;flex-direction:column;justify-content:flex-end}
  .logos{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 18px}.logos>div{height:38mm;display:flex;align-items:center;justify-content:center;border:1px solid #D9DCE3}
  table{border-collapse:collapse;width:100%;font-size:9.5pt}td,th{border-bottom:1px solid #D9DCE3;padding:6px 8px;text-align:left;vertical-align:top}th{color:#24346B}
  .do{display:grid;grid-template-columns:1fr 1fr;gap:16px}`;
  const wordmark = (fg, sub) => `<div style="display:flex;align-items:center;gap:12px">${monogram({ fg, w: 80 })}<div><div style="font:700 24pt/1 Lato;color:${fg}">Akouete</div><div style="font:400 9.5pt Lato;letter-spacing:.12em;color:${sub};margin-top:4px">&amp; Partners</div></div></div>`;
  const body = `<section class="page"><p class="eyebrow">Brand guide</p><h1>Akouete & Partners</h1><p class="lede">How to use the name, logo, colours and type so everything we send looks like one firm.</p>
    <h2>Name</h2><p>Write <b>Akouete & Partners</b> in full the first time, then <b>A&P</b> if space is short. Never "AKOUETE & PARTNERS" in capitals in running text, and never "Akouete and Partners". Legal documents use <b>${FIRM.legal}</b>. Website: <b>${FIRM.web}</b>.</p>
    <h2>Logo</h2><div class="logos"><div>${wordmark('#141C33', '#555B70')}</div><div style="background:#141C33">${wordmark('#fff', '#C3CAE0')}</div><div>${monogram({ w: 120 })}</div><div style="background:#141C33">${monogram({ fg: '#fff', w: 120 })}</div></div>
    <p class="muted">Use the files in <b>01-Brand/Logos</b>. Keep clear space around the logo equal to the height of the "A". Don't stretch, recolour, outline or put the logo on busy photos. Minimum width: 30 mm for the full logo, 12 mm for the monogram. Use the monogram alone for profile pictures, favicons and small spaces.</p>
    <div class="foot"><span>Brand guide</span><span>1</span></div></section>
  <section class="page"><h2>Colours</h2><div class="sw">
    <div style="background:#141C33;color:#fff"><b>Navy</b>#141C33 · main background, headings</div><div style="background:#24346B;color:#fff"><b>Indigo</b>#24346B · headings, tables</div>
    <div style="background:#C4A052;color:#141C33"><b>Brass</b>#C4A052 · the "&", accents only</div><div style="background:#EFEFF1"><b>Grey</b>#EFEFF1 · section backgrounds</div></div>
    <p class="muted">Navy leads (about 60%), white and grey support, brass is a small accent. Use blue #2F55C0 for links. Body text #1E2235; secondary text #555B70.</p>
    <h2>Type</h2><table><tr><th>Use</th><th>Font</th><th>Size</th></tr><tr><td>Website, brochure, print</td><td>Lato (free, Google Fonts); bold 700 for titles, light 300 for intros</td><td>Titles 24–40 pt, body 10–11 pt</td></tr>
    <tr><td>Word, Excel, PowerPoint, email</td><td>Arial (installed everywhere)</td><td>Titles 20 pt bold, body 10.5–11 pt</td></tr></table>
    <h2 style="margin-top:18px">Voice</h2><div class="do"><div><h3>We sound</h3><p>Clear, practical and calm. Short sentences. Concrete numbers: hours saved, days, prices. French and English with the same care.</p></div>
    <div><h3>We avoid</h3><p>Hype ("revolutionary", "magic"), jargon without explanation, promises we can't measure, and fear about AI replacing people.</p></div></div>
    <h2 style="margin-top:12px">Tagline</h2><p><b>Practical AI for African businesses</b> · <i>L'IA concrète pour les entreprises africaines</i></p>
    <div class="foot"><span>Brand guide</span><span>2</span></div></section>`;
  await render(html('Brand guide', style, body), { pdf: path.join(OUT, '01-Brand', 'Brand-Guide.pdf'), width: 794, height: 1123, scale: 1 });
}

async function startHere() {
  const STAGES = [
    ['1', 'Attract', 'Website, social media, cold outreach, events', ['Social-Media-Profiles.docx + images', 'Cold-Email-Sequence.docx', 'Brochure.pdf', 'Business cards', 'CRM-Setup-Guide.docx']],
    ['2', 'Qualify', '30-minute discovery call', ['Discovery-Call-Guide.docx', 'Sales-Deck.pptx', '01-Mutual-NDA.docx (if they share data)']],
    ['3', 'Propose', 'Within 24 hours of the call', ['Proposal-Template.docx', 'Quote sheet in Quote-Invoice-Receipt.xlsx', 'Payment-Instructions.docx']],
    ['4', 'Sign', 'Contract and first 50%', ['02-Pilot-Agreement.docx (Starter or Pilot)', '03-MSA + 04-Statement-of-Work (Build)', '05-Data-Processing-Agreement.docx', 'Invoice (50%)']],
    ['5', 'Onboard', 'Days 0–1', ['01-Client-Welcome-Pack.docx', '02-Onboarding-and-Access-Form.docx', '03-Kickoff-Meeting-Agenda.docx']],
    ['6', 'Deliver', 'Days 1–14', ['04-Weekly-Status-Report.docx', '05-Change-Request-Form.docx', '06-Pilot-Results-and-Acceptance.docx', 'Invoice (second 50%) and Receipt']],
    ['7', 'Run & support', 'Monthly', ['06-Run-and-Support-Agreement.docx', '01-Client-Support-Guide.docx', '02-Support-Request-Log.docx', '03-Monthly-Run-Report.docx']],
    ['8', 'Grow or close', 'After the pilot and every 6 months', ['04-Client-Feedback-Survey.docx', 'Case-Study-Template.docx', '05-Offboarding-Checklist.docx']],
  ];
  const style = `.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0 16px}.st{background:#EFEFF1;padding:12px 12px;min-height:0;position:relative}.st ul li{margin-bottom:2px}
  .st .n{font:700 20pt Lato;color:#C4A052;line-height:1}.st h3{margin:2px 0}.st .w{font-size:8pt;color:#2F55C0;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}.st ul{margin:0;padding-left:14px;font-size:9.5pt}
  .st:nth-child(-n+4){background:#141C33;color:#F2F3F7}.st:nth-child(-n+4) h3{color:#fff}.st:nth-child(-n+4) .w{color:#C3CAE0}
  table{border-collapse:collapse;width:100%;font-size:9pt}td,th{border-bottom:1px solid #D9DCE3;padding:3px 7px;text-align:left;vertical-align:top}th{background:#141C33;color:#fff}td:first-child{white-space:nowrap;font-weight:700;color:#24346B}`;
  const idx = [
    ['01-Brand', 'Logos (PNG, SVG), profile picture, Brand-Guide.pdf'],
    ['02-Stationery', 'Letterhead.docx, Business-Cards.pptx (edit names) + Business-Cards.pdf (print), Email-Signature (HTML + how-to)'],
    ['00 (this folder)', 'START-HERE.pdf (this guide) and Sales-and-Delivery-Workflow.pdf (one-page process map)'],
    ['03-Sales-and-Marketing', 'Brochure.pdf, Sales-Deck.pptx, CRM setup guide (HubSpot), Proposal, Discovery call guide, Cold emails (EN/FR), Case study, Social media pages (LinkedIn, Facebook, Instagram) + images'],
    ['04-Contracts', 'Mutual NDA, Pilot Agreement, Master Services Agreement, Statement of Work, Data Processing Agreement, Run and Support Agreement'],
    ['05-Finance', 'Quote-Invoice-Receipt.xlsx (with price list and invoice register), Payment-Instructions.docx'],
    ['06-Onboarding-and-Delivery', 'Welcome pack, Onboarding and access form, Kick-off agenda, Weekly status report, Change request, Pilot results and acceptance'],
    ['07-Support', 'Client support guide (with service levels), Support request log, Monthly run report, Feedback survey, Offboarding checklist'],
  ];
  const body = `<section class="page"><p class="eyebrow">Business kit · Start here</p><h1>From first contact to paying client, and beyond</h1>
    <p class="lede">Every document Akouete & Partners needs, in the order you use them. Templates are in English; contracts must be reviewed by a lawyer in Togo before first use.</p>
    <div class="flow">${STAGES.map(([n, t, w, docs]) => `<div class="st"><div class="n">${n}</div><h3>${t}</h3><div class="w">${w}</div><ul>${docs.map((d) => `<li>${d}</li>`).join('')}</ul></div>`).join('')}</div>
    <h2 style="margin-top:6px">Numbering</h2>
    <table><tr><th>Document</th><th>Format</th></tr><tr><td>Engagement / project</td><td>AP-2027-0001 (created by the back office)</td></tr><tr><td>Invoice</td><td>INV-2027-0001 (back office, or the Excel workbook: keep one sequence)</td></tr><tr><td>Quote / proposal</td><td>QUO-2027-0001</td></tr><tr><td>Receipt</td><td>REC-2027-0001</td></tr><tr><td>Change request</td><td>CR-AP-2027-0001-01</td></tr></table>
    <div class="foot"><span>Akouete & Partners business kit · December 2026</span><span>1</span></div></section>
  <section class="page">    <h2>What's in each folder</h2><table><tr><th>Folder</th><th>Contents</th></tr>${idx.map(([f, c]) => `<tr><td>${f}</td><td>${c}</td></tr>`).join('')}</table>
    <h2 style="margin-top:18px">Before you use the kit</h2>
    <table><tr><th>Do this once</th><th>Where</th></tr>${[
      ['Replace the placeholders: RCCM, NIF, phone, bank and mobile money numbers', 'Footer of Letterhead.docx and every Word template (double-click the footer); Quote-Invoice-Receipt.xlsx; Payment-Instructions.docx; email signature; business cards'],
      ['Have the six contracts reviewed by a lawyer in Togo (OHADA law), and translated into French for French-speaking clients', '04-Contracts'],
      ['Confirm the VAT rate and invoice wording with your accountant', 'Quote-Invoice-Receipt.xlsx'],
      ['Print business cards (85 × 55 mm, 3 mm bleed already included)', 'Business-Cards.pdf → any printer in Lome'],
      ['Install the email signature for every mailbox', 'Email-Signature/How-to-install.html'],
      ['Complete the LinkedIn, Facebook and Instagram pages as Akouete & Partners; upload the images and paste the bios', 'Social-Media-Profiles.docx'],
      ['Set up HubSpot in the brand, create the deal pipeline and connect it to the website', 'CRM-Setup-Guide.docx'],
      ['Check that prices match the website', 'Price list sheet · Website back office → Packages'],
    ].map(([a, b]) => `<tr><td style="white-space:normal;font-weight:400;color:#1E2235">${a}</td><td>${b}</td></tr>`).join('')}</table>
    <h2 style="margin-top:18px">How to fill in templates</h2>
    <p>Text in <span style="background:#ff0">[yellow brackets]</span> must be filled in or deleted before sending. Save each new document with the client's name and the date, e.g. <i>2027-01-15 Pilot Agreement – Example Holdings.docx</i>. Keep signed contracts as PDF in a shared drive folder per client.</p>

    <div class="foot"><span>Akouete & Partners business kit</span><span>2</span></div></section>`;
  await render(html('Start here', style, body), { pdf: path.join(OUT, '00-START-HERE.pdf'), width: 794, height: 1123, scale: 1 });
}

async function social() {
  const dir = path.join(OUT, '03-Sales-and-Marketing', 'Social-Media'); fs.mkdirSync(dir, { recursive: true });
  const cover = (w, h, big, small, mono) => html('cover', `body{width:${w}px;height:${h}px;background:#141C33;overflow:hidden;position:relative}.lines{top:0;right:-80px;opacity:.6}
    .t{position:absolute;left:${Math.round(w * 0.36)}px;top:50%;transform:translateY(-50%);color:#fff}.t b{display:block;font:700 ${big}px/1.1 Lato}.t span{display:block;font:300 ${small}px/1.4 Lato;color:#C3CAE0;margin-top:${Math.round(small / 2)}px}`,
    `${lines(Math.round(w * 0.7), h)}<div class="t"><b>Practical AI for African businesses</b><span>AI agents · automation · operations · project management · ${FIRM.web}</span></div>${mono || ''}`);
  await render(cover(1640, 624, 58, 26), { png: path.join(dir, 'facebook-cover.png'), width: 1640, height: 624, scale: 1 });
  await render(cover(1128, 191, 30, 15), { png: path.join(dir, 'linkedin-cover.png'), width: 1128, height: 191, scale: 2 });
  const post = html('post', `body{width:1080px;height:1080px;background:#141C33;position:relative;overflow:hidden;color:#fff}.lines{top:300px;right:-200px}
    .c{position:absolute;left:90px;top:110px;right:90px}.c b{display:block;font:700 76px/1.1 Lato;margin:60px 0 30px}.c span{font:300 34px/1.4 Lato;color:#C3CAE0}.u{position:absolute;left:90px;bottom:80px;font:400 30px Lato;color:#C4A052}`,
    `${lines(1100, 900)}<div class="c">${monogram({ fg: '#fff', w: 200 })}<b>One process.<br>Two weeks.<br>Fixed price.</b><span>We automate the task that costs you the most time, and measure the result.</span></div><div class="u">${FIRM.web}</div>`);
  await render(post, { png: path.join(dir, 'launch-post-1080.png'), width: 1080, height: 1080, scale: 1 });
  fs.copyFileSync(path.join(OUT, '01-Brand', 'Logos', 'profile-picture.png'), path.join(dir, 'profile-picture.png'));
}

function signature() {
  const dir = path.join(OUT, '02-Stationery', 'Email-Signature'); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  const FB = 'https://www.facebook.com/profile.php?id=61597663192928', IG = 'https://www.instagram.com/akouete_partners', LI = 'https://www.linkedin.com/company/akouete-partners';
  const THEMES = {
    White: { bg: '#FFFFFF', name: '#141C33', title: '#7A5C17', text: '#1E2235', muted: '#555B70', link: '#2F55C0', cta: '#7A5C17' },
    Blue: { bg: '#141C33', name: '#FFFFFF', title: '#C4A052', text: '#FFFFFF', muted: '#C9CEDB', link: '#FFFFFF', cta: '#C4A052' },
  };
  const icon = (href, file, alt) => `<a href="${href}" style="text-decoration:none"><img src="${FIRM.url}/img/${file}" width="22" height="22" alt="${alt}" style="display:inline-block;border:0;width:22px;height:22px;margin:0 3px"></a>`;
  const sig = ({ name, title, email }, t) => {
    const T = THEMES[t], L = `color:${T.text};text-decoration:none`;
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:${T.text};font-size:13px;line-height:1.5;border-collapse:collapse;background:${T.bg}">
<tr><td style="padding:14px 16px 14px 14px;border-right:2px solid #C4A052;vertical-align:middle;text-align:center">
<a href="${FIRM.url}"><img src="${FIRM.url}/img/email-logo.png" width="96" height="51" alt="Akouete &amp; Partners" style="display:block;border:0;width:96px;height:51px;margin:0 auto"></a>
<div style="margin-top:6px;font-size:11px"><a href="${FIRM.url}" style="color:${T.link};text-decoration:none">${FIRM.web}</a></div>
<div style="margin-top:6px;white-space:nowrap">${icon(LI, 'icon-linkedin.png', 'LinkedIn')}${icon(FB, 'icon-facebook.png', 'Facebook')}${icon(IG, 'icon-instagram.png', 'Instagram')}</div>
<div style="margin-top:6px;font-size:11px;color:${T.title};font-style:italic;white-space:nowrap">Practical Solutions for Businesses</div>
<div style="font-size:11px;color:${T.muted};white-space:nowrap">Lome · Nairobi · Cairo · Abuja</div></td>
<td style="padding:14px 16px 14px 16px;vertical-align:middle">
<div style="font-size:16px;font-weight:bold;color:${T.name};letter-spacing:0.2px">${name}</div>
<div style="font-size:13px;color:${T.title};font-weight:bold;margin-bottom:6px">${title}</div>
<div><a href="mailto:${email}" style="${L}">${email}</a></div>
<div>Phone: <a href="tel:+201551145805" style="${L}">+201551145805</a></div>
<div style="margin-top:6px"><a href="${FIRM.url}/book.html" style="color:${T.cta};font-weight:bold;text-decoration:none">Book a discovery call →</a></div></td>
<td style="padding:0;vertical-align:bottom;text-align:right;width:75px"><img src="${FIRM.url}/img/sig-circuit-${t.toLowerCase()}.png" width="75" height="100" alt="" style="display:block;border:0;width:75px;height:100px"></td></tr></table>`;
  };
  const who = [
    ['Kenneth-Togbo', { name: 'Kenneth Togbo', title: 'Managing Partner', email: 'kenneth@akouetepartners.com' }],
    ['Client-Services', { name: 'Client Services', title: 'Akouete &amp; Partners', email: 'clients@akouetepartners.com' }],
    ['Template', { name: '[Full name]', title: '[Title]', email: '[firstname]@akouetepartners.com' }],
  ];
  const people = [];
  for (const [n, o] of who) for (const t of Object.keys(THEMES)) people.push([`${n}-${t}`, sig(o, t)]);
  for (const [n, s] of people) fs.writeFileSync(path.join(dir, `signature-${n}.html`), `<!doctype html><html><head><meta charset="utf-8"><title>Email signature – ${n.replace(/-/g, ' ')}</title></head><body>\n${s}\n</body></html>\n`);
  const how = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Install the email signatures</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1E2235;line-height:1.55}h1{color:#141C33}h2{color:#24346B;margin-top:28px}.box{border:1px solid #D9DCE3;padding:20px;margin:14px 0}code{background:#EFEFF1;padding:1px 5px}</style></head><body>
<h1>Akouete &amp; Partners email signatures</h1>
<p>Each signature comes in a <b>White</b> and a <b>Blue</b> version: Kenneth Togbo, Client Services (for clients@) and a Template for new team members (edit the name, title and email in a text editor first). Pick one colour per person and use it everywhere.</p>
${people.map(([n, s]) => `<h2>${n.replace(/-/g, ' ')}</h2><div class="box">${s}</div>`).join('\n')}
<h2>Gmail / Google Workspace</h2><ol><li>Sign in to the mailbox the signature is for (kenneth@ or clients@).</li><li>Open the signature file in Chrome, select everything (Ctrl+A) and copy (Ctrl+C).</li><li>Gmail: Settings (gear) → See all settings → General → Signature → Create new.</li><li>Paste (Ctrl+V), choose it for new emails and replies, then Save changes at the bottom.</li></ol>
<h2>Image version (PNG)</h2><p>Each signature also comes as a PNG image, for apps where pasting does not work, or to share as a picture. An image signature is not clickable, so use the HTML version in Gmail and HubSpot whenever you can.</p>
<h2>HubSpot</h2><ol><li>Your own signature: profile picture (top right) → Profile and preferences → Email → Edit email signature → Rich text, then paste.</li><li>Team inbox (clients@): Settings → Inbox → your inbox → Team signature, then paste the Client Services signature.</li></ol>
<h2>Brevo</h2><p>Brevo emails use the footer of each template; no signature setup is needed.</p>
<h2>Phone</h2><p>Short text version: <i>Kenneth Togbo · Managing Partner · Akouete &amp; Partners · ${FIRM.web} · Phone: +201551145805</i></p>
<h2>Logo and icons</h2><p>The logo and the LinkedIn, Facebook and Instagram icons load from <code>${FIRM.url}/img/</code> on the website. Some email apps hide images until the reader allows them; the text still shows.</p>
</body></html>`;
  fs.writeFileSync(path.join(dir, 'How-to-install.html'), how);
}

(async () => {
  const qr = await QR.toString(FIRM.url + '/book.html', { type: 'svg', margin: 0, color: { dark: '#141C33', light: '#FFFFFF' } });
  await brochure(qr); console.log('brochure'); await brandGuide(); console.log('brand guide');
  await startHere(); console.log('start here'); await social(); console.log('social'); signature(); console.log('signature');
})().catch((e) => { console.error(e); process.exit(1); });
