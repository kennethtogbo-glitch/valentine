'use strict';
const path = require('path');
const { FIRM, monogram, fontCss, render } = require('./brand');
const OUT = path.join(__dirname, '..', 'out');
const PHASES = [
  ['1', 'Attract', 'Get seen', [
    ['Social media', 'Posts and lead ads on LinkedIn, Facebook, Instagram and TikTok (@akouetepartners)', 'Social-Media-Profiles'],
    ['Outreach', '10,000 companies imported in waves into the Outreach list; 3-step emails from the outreach domain', 'Cold-Email-Sequence'],
    ['Website', 'www.akouetepartners.com: services, prices in FCFA, contact form, booking', 'Brochure · Business cards']]],
  ['2', 'Capture', 'Automatic', [
    ['Back office', 'Every lead lands in Inquiries with its source (website, facebook, instagram, linkedin, tiktok…)', 'CRM: Inquiries'],
    ['Emails', 'Team alert, and a branded thank-you email to the lead', 'Navy letterhead emails'],
    ['HubSpot', 'Contact created: lifecycle Lead, status New, lead source', 'CRM-Setup-Guide']]],
  ['3', 'Qualify', 'Within 1 hour', [
    ['Reply', 'WhatsApp or email within 1 hour; send the booking link', 'Cold-Email-Sequence'],
    ['Discovery call', '30 minutes on Cal.com; score the lead out of 12', 'Discovery-Call-Guide · Sales-Deck'],
    ['NDA', 'If they will share data before signing', '01-Mutual-NDA']]],
  ['4', 'Win', 'Within 24 hours', [
    ['Proposal', 'Fixed price in the client\'s currency: Starter 300 000 FCFA, Pilot 900 000 FCFA', 'Proposal-Template · Quote'],
    ['Contract', 'Pilot Agreement (or MSA + SOW for Build) and Data Processing Agreement', '02 · 03 · 04 · 05'],
    ['Convert & invoice', 'Client and engagement AP-2027-0001 in the back office; invoice 50%', 'Invoice · Payment-Instructions']]],
  ['5', 'Deliver', '14 days', [
    ['Onboard', 'Welcome pack, onboarding and access form, kick-off meeting', 'Welcome · Onboarding · Kick-off'],
    ['Build & test', 'Weekly status report; any change signed first', 'Status report · Change request'],
    ['Results', 'Day 14: measured result, training, acceptance; invoice the other 50%', 'Results & Acceptance · Receipt']]],
  ['6', 'Run & grow', 'Monthly', [
    ['Run plan', 'Monitoring, fixes, improvements; support with response times', 'Run Agreement · Support Guide'],
    ['Report', 'Monthly usage and savings report and review call', 'Monthly-Run-Report'],
    ['Grow', 'Feedback survey, case study, Build proposal for the next process', 'Survey · Case study']]],
];
const style = `${fontCss()}@page{size:A4 landscape;margin:0}*{box-sizing:border-box}html,body{margin:0}
body{width:297mm;height:210mm;font-family:Lato,Arial,sans-serif;color:#1E2235;-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative;overflow:hidden}
.band{height:15mm;background:#141C33;border-bottom:2px solid #C4A052;display:flex;align-items:center;justify-content:space-between;padding:0 12mm;color:#C3CAE0;font-size:9pt}
.band .bw{display:flex;align-items:center;gap:8px;color:#fff;font:700 14pt/1 Lato}.band small{display:block;font:400 7pt Lato;letter-spacing:.12em;color:#C3CAE0;margin-top:2px}
.wrap{padding:5mm 12mm 0}h1{font:700 17pt/1.1 Lato;color:#141C33;margin:0 0 1mm}.sub{font-size:9pt;color:#555B70;margin:0 0 3.5mm}
.ph{display:grid;grid-template-columns:30mm 1fr 1fr 1fr;gap:2.5mm;margin-bottom:2.5mm}
.lab{background:#141C33;color:#fff;padding:2.5mm 3mm;display:flex;flex-direction:column;justify-content:center}.lab b{font:700 12.5pt/1.1 Lato}.lab b i{font-style:normal;color:#C4A052;margin-right:4px}.lab span{font-size:7.5pt;color:#C3CAE0;margin-top:1mm}
.st{background:#EFEFF1;padding:2.2mm 3mm;position:relative}.st h3{font:700 9.5pt/1.2 Lato;color:#24346B;margin:0 0 .8mm}.st p{margin:0;font-size:8pt;line-height:1.3}.st em{display:block;font-style:normal;font-size:7pt;color:#7A5C17;margin-top:1mm;font-weight:700}
.st:not(:last-child):after{content:"→";position:absolute;right:-2.4mm;top:40%;color:#C4A052;font-weight:700;font-size:9pt}
.goal{margin-top:1mm;background:#24346B;color:#fff;padding:2.5mm 4mm;display:flex;justify-content:space-between;align-items:center;font-size:9pt}.goal b{color:#C4A052;font-size:12pt}`;
const body = `<div class="band"><div class="bw">${monogram({ fg: '#fff', w: 46 })}<div>Akouete<small>&amp; Partners</small></div></div><span>Sales and delivery workflow</span></div>
<div class="wrap"><h1>From first contact to paying client, and beyond</h1><p class="sub">Who does what, in which system, with which document from the business kit. Stages in the website back office (the CRM) and in HubSpot follow this order.</p>
${PHASES.map(([n, t, w, steps]) => `<div class="ph"><div class="lab"><b><i>${n}</i>${t}</b><span>${w}</span></div>${steps.map(([h, p, d]) => `<div class="st"><h3>${h}</h3><p>${p}</p><em>${d}</em></div>`).join('')}</div>`).join('')}
<div class="goal"><span>Launch goal tracked on the back office dashboard</span><b>3 paying clients by day 30</b><span>${FIRM.web}</span></div></div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sales and delivery workflow</title><style>${style}</style></head><body>${body}</body></html>`;
(async () => {
  await render(html, { pdf: path.join(OUT, '00-Sales-and-Delivery-Workflow.pdf'), width: 1123, height: 794, scale: 1 });
  await render(html, { png: path.join(OUT, '..', 'workflow.png'), width: 1123, height: 794, scale: 1.5 });
  console.log('workflow done');
})();
