// Lead magnet: "The Quick-Win Automation Checklist" (EN + FR), A4 PDF.
// Usage: node social/src/magnet.js <outDir>
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.resolve(process.argv[2] || 'social/out/magnet');
const SRC = __dirname;
const FONTS = path.join(SRC, '../../public/fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal.png'));
const LOGO_W = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal-white.png'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// effort: 1 = quick (days), 2 = medium (1–2 weeks), 3 = larger project
const GROUPS = [
  { en: 'Customer service', fr: 'Service client', items: [
    [1, 'Answer FAQs on WhatsApp and web chat (prices, hours, delivery)', 'Répondre aux questions fréquentes sur WhatsApp et le chat (prix, horaires, livraison)'],
    [1, 'Confirm orders and bookings automatically', 'Confirmer automatiquement commandes et réservations'],
    [2, 'Route each request to the right person, with a summary', 'Envoyer chaque demande à la bonne personne, avec un résumé'],
    [1, 'Send delivery and appointment reminders', 'Envoyer les rappels de livraison et de rendez-vous'],
    [1, 'Collect feedback after every sale or service', 'Recueillir un avis après chaque vente ou prestation'],
  ] },
  { en: 'Sales and CRM', fr: 'Ventes et CRM', items: [
    [1, 'Capture every lead (website, Facebook, Instagram, LinkedIn) in one CRM', 'Centraliser chaque prospect (site, Facebook, Instagram, LinkedIn) dans un CRM'],
    [1, 'Reply to new leads within minutes, day and night', 'Répondre aux nouveaux prospects en quelques minutes, jour et nuit'],
    [2, 'Create quotes from a template in one click', 'Créer les devis à partir d\'un modèle en un clic'],
    [1, 'Follow up automatically when a quote gets no answer', 'Relancer automatiquement un devis resté sans réponse'],
    [2, 'Send a weekly pipeline summary to management', 'Envoyer chaque semaine un résumé du pipeline à la direction'],
  ] },
  { en: 'Finance', fr: 'Finance', items: [
    [2, 'Read supplier invoices (PDF) and prepare the accounting entry', 'Lire les factures fournisseurs (PDF) et préparer l\'écriture comptable'],
    [1, 'Issue invoices as soon as a job is marked done', 'Émettre la facture dès qu\'une mission est terminée'],
    [1, 'Send polite payment reminders on day 7, 14 and 30', 'Envoyer des relances polies à J+7, J+14 et J+30'],
    [2, 'Match payments received to open invoices', 'Rapprocher les paiements reçus des factures ouvertes'],
    [2, 'Build the monthly cash and expense report', 'Préparer le rapport mensuel de trésorerie et de dépenses'],
  ] },
  { en: 'Operations', fr: 'Opérations', items: [
    [1, 'Send the Monday KPI report without opening Excel', 'Envoyer le rapport d\'indicateurs du lundi sans ouvrir Excel'],
    [2, 'Alert the team when stock falls below a threshold', 'Alerter l\'équipe quand le stock passe sous un seuil'],
    [2, 'Turn emails and forms into tasks with owners and deadlines', 'Transformer e-mails et formulaires en tâches avec responsable et échéance'],
    [3, 'Check documents (IDs, contracts, forms) for missing fields', 'Vérifier les documents (pièces d\'identité, contrats, formulaires) incomplets'],
    [3, 'Give staff an internal assistant that answers from your procedures', 'Donner au personnel un assistant interne qui répond à partir de vos procédures'],
  ] },
  { en: 'HR and admin', fr: 'RH et administration', items: [
    [1, 'Screen CVs against the job criteria and shortlist', 'Trier les CV selon les critères du poste et établir une liste courte'],
    [1, 'Schedule interviews without back-and-forth emails', 'Planifier les entretiens sans échanges d\'e-mails'],
    [2, 'Run onboarding checklists for new hires', 'Dérouler la checklist d\'accueil des nouveaux employés'],
    [1, 'Handle leave requests and approvals', 'Gérer les demandes de congés et leur validation'],
    [1, 'Draft meeting minutes and action lists automatically', 'Rédiger automatiquement comptes rendus et listes d\'actions'],
  ] },
];

const TXT = {
  en: {
    kicker: 'Free checklist', title: 'The Quick-Win Automation Checklist', sub: '25 processes to automate first, and how to choose yours',
    howTitle: 'How to use this checklist', how: [
      'Tick every process that happens in your business at least once a week.',
      'For each tick, note roughly how many hours a week it takes your team.',
      'Circle the 3 with the most hours and the lowest effort. Those are your quick wins.',
    ],
    effort: ['Quick: a few days', 'Medium: 1–2 weeks', 'Project: 3+ weeks'], effortH: 'Effort to automate',
    hours: 'Hours / week', p2: 'The 25 processes', scoreT: 'Your top 3 quick wins',
    scoreCols: ['Process', 'Hours / week', 'Effort'],
    math: 'Quick estimate: hours per week × hourly cost × 48 weeks = what the manual version costs you each year.',
    nextT: 'Next step', next: 'Bring your top 3 to a free 30-minute discovery call. We\'ll tell you which one to start with, what it would take, and a fixed price. No obligation.',
    book: 'Book your call', fine: 'Effort levels are typical ranges, not quotes. Every business is different.',
    foot: 'Practical Solutions for Businesses · Lome · Nairobi · Cairo · Abuja',
  },
  fr: {
    kicker: 'Checklist gratuite', title: 'La checklist Automatisation', sub: '25 processus à automatiser en premier, et comment choisir les vôtres',
    howTitle: 'Comment utiliser cette checklist', how: [
      'Cochez chaque processus qui revient dans votre entreprise au moins une fois par semaine.',
      'Pour chaque case cochée, notez combien d\'heures par semaine il prend à votre équipe.',
      'Entourez les 3 qui prennent le plus d\'heures pour le moins d\'effort. Ce sont vos gains rapides.',
    ],
    effort: ['Rapide : quelques jours', 'Moyen : 1 à 2 semaines', 'Projet : 3 semaines et +'], effortH: 'Effort pour automatiser',
    hours: 'Heures / sem.', p2: 'Les 25 processus', scoreT: 'Vos 3 gains rapides',
    scoreCols: ['Processus', 'Heures / sem.', 'Effort'],
    math: 'Estimation rapide : heures par semaine × coût horaire × 48 semaines = ce que la version manuelle vous coûte par an.',
    nextT: 'Prochaine étape', next: 'Apportez vos 3 gains rapides à un appel découverte gratuit de 30 minutes. Nous vous dirons par lequel commencer, ce qu\'il faut prévoir, et un prix fixe. Sans engagement.',
    book: 'Réservez votre appel', fine: 'Les niveaux d\'effort sont des fourchettes habituelles, pas des devis. Chaque entreprise est différente.',
    foot: 'Des solutions concrètes pour les entreprises · Lome · Nairobi · Le Caire · Abuja',
  },
};

const dots = n => [1, 2, 3].map(i => `<span class="dot${i <= n ? ' on' : ''}"></span>`).join('');

function page(L) {
  const t = TXT[L];
  let n = 0;
  const groups = GROUPS.map(g => `<div class="grp"><h3>${esc(g[L])}</h3>${g.items.map(it => { n++; return `<div class="row"><span class="box"></span><span class="num">${String(n).padStart(2, '0')}</span><span class="txt">${esc(L === 'en' ? it[1] : it[2])}</span><span class="eff">${dots(it[0])}</span><span class="hrs"></span></div>`; }).join('')}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Serif;font-style:italic;src:url(data:font/woff2;base64,${b64(path.join(FONTS, 'instrument-serif-latin-400-italic.woff2'))})}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Lato,Arial,sans-serif;color:#17181C;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#F3EEE4;padding:18mm 16mm}
.cover{background:#141C33;color:#fff;padding:22mm 18mm}
.cover .k{display:inline-block;background:#C9A24A;color:#141C33;font-weight:800;font-size:11pt;letter-spacing:.12em;text-transform:uppercase;padding:2mm 4mm;border-radius:2mm;transform:rotate(-2deg)}
.cover h1{font-size:46pt;line-height:1.02;font-weight:800;margin:14mm 0 6mm;letter-spacing:-.02em}
.cover h1 em{font-family:Serif;font-weight:400;color:#C9A24A}
.cover p.s{font-size:16pt;color:#D7D9E0;max-width:150mm}
.how{position:absolute;left:18mm;right:18mm;bottom:40mm;background:#1E2846;border-radius:4mm;padding:8mm 9mm}
.how h2{font-size:14pt;color:#C9A24A;margin-bottom:4mm}.how ol{margin-left:5mm;font-size:12pt;line-height:1.6;color:#fff}
.cover .logo{position:absolute;left:18mm;bottom:16mm;height:10mm}.cover .f{position:absolute;right:18mm;bottom:18mm;font-size:9pt;color:#C9A24A}
h2.t{font-size:22pt;font-weight:800;margin-bottom:3mm}
.legend{display:flex;gap:6mm;font-size:8.5pt;color:#5F6370;margin-bottom:4mm;align-items:center}
.dot{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;border:.35mm solid #141C33;margin-right:.7mm}.dot.on{background:#C9A24A;border-color:#C9A24A}
.grp{margin-bottom:3.2mm}.grp h3{font-size:10.5pt;text-transform:uppercase;letter-spacing:.08em;color:#141C33;border-bottom:.5mm solid #C9A24A;padding-bottom:1mm;margin-bottom:1mm}
.row{display:flex;align-items:center;font-size:9.6pt;padding:1.25mm 0;border-bottom:.2mm solid #DDD6C8}
.box{width:4mm;height:4mm;border:.45mm solid #141C33;border-radius:.8mm;margin-right:3mm;flex:none}.num{width:7mm;color:#5F6370;font-weight:700;flex:none}
.txt{flex:1}.eff{width:14mm;flex:none}.hrs{width:18mm;border-bottom:.3mm dotted #5F6370;height:4mm;flex:none;margin-left:3mm}
.hdr{display:flex;justify-content:flex-end;font-size:8pt;color:#5F6370;margin-bottom:0}
table{width:100%;border-collapse:collapse;margin:5mm 0 8mm;background:#fff;border-radius:3mm;overflow:hidden}
th{background:#141C33;color:#fff;text-align:left;font-size:10pt;padding:3mm 4mm}td{height:13mm;border-bottom:.3mm solid #E5DFD3;padding:0 4mm}
.math{background:#fff;border-left:1.5mm solid #C9A24A;padding:5mm 6mm;font-size:11.5pt;line-height:1.5;margin-bottom:10mm}
.next{background:#141C33;color:#fff;border-radius:4mm;padding:10mm}.next h2{font-size:20pt;margin-bottom:3mm}.next h2 em{font-family:Serif;font-weight:400;color:#C9A24A}
.next p{font-size:12pt;line-height:1.55;color:#D7D9E0;margin-bottom:6mm}
.btn{display:inline-block;background:#C9A24A;color:#141C33;font-weight:800;font-size:13pt;padding:3.5mm 7mm;border-radius:20mm;text-decoration:none}
.contact{margin-top:6mm;font-size:10pt;color:#C9A24A}.fine{position:absolute;left:16mm;right:16mm;bottom:22mm;font-size:8pt;color:#5F6370}
.pf{position:absolute;left:16mm;right:16mm;bottom:10mm;display:flex;justify-content:space-between;align-items:center;font-size:8pt;color:#5F6370}.pf img{height:6mm}
</style></head><body>
<div class="pg cover"><span class="k">${esc(t.kicker)}</span>
<h1>${esc(t.title).replace(/(Automation|Automatisation)/, '<em>$1</em>')}</h1><p class="s">${esc(t.sub)}</p>
<div class="how"><h2>${esc(t.howTitle)}</h2><ol>${t.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol></div>
<img class="logo" src="${LOGO_W}"><span class="f">akouetepartners.com</span></div>
<div class="pg"><h2 class="t">${esc(t.p2)}</h2>
<div class="legend"><b>${esc(t.effortH)}:</b>${t.effort.map((e, i) => `<span>${dots(i + 1)} ${esc(e)}</span>`).join('')}</div>
<div class="hdr"><span style="width:18mm;text-align:center">${esc(t.hours)}</span></div>${groups}
<div class="pf"><img src="${LOGO}"><span>${esc(t.foot)}</span></div></div>
<div class="pg"><h2 class="t">${esc(t.scoreT)}</h2>
<table><tr>${t.scoreCols.map((c, i) => `<th style="${i ? 'width:32mm' : ''}">${esc(c)}</th>`).join('')}</tr>${[1, 2, 3].map(i => `<tr><td><b>${i}.</b></td><td></td><td></td></tr>`).join('')}</table>
<div class="math">${esc(t.math)}</div>
<div class="next"><h2>${esc(t.nextT).replace(/(step|étape)/, '<em>$1</em>')}</h2><p>${esc(t.next)}</p>
<a class="btn" href="https://www.akouetepartners.com/book.html">${esc(t.book)} → akouetepartners.com/book.html</a>
<p class="contact">clients@akouetepartners.com · Phone: +201551145805</p></div>
<p class="fine">${esc(t.fine)}</p>
<div class="pf"><img src="${LOGO}"><span>${esc(t.foot)}</span></div></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const L of ['en', 'fr']) {
    await p.setContent(page(L), { waitUntil: 'load' });
    const name = L === 'en' ? 'Quick-Win-Automation-Checklist-EN.pdf' : 'Checklist-Automatisation-FR.pdf';
    await p.pdf({ path: path.join(OUT, name), format: 'A4', printBackground: true });
  }
  await b.close();
  console.log('done', OUT);
})();
