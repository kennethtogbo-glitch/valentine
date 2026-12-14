// Social renderer v2: editorial, hand-finished look. Renders every creative in
// English and French: PNG (1080x1350), LinkedIn carousel PDFs, MP4 reels (1080x1920).
// Usage: node social/src/render.js <outDir> [onlyId]
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { LINKS, MAGNET, carousels, posts, videos } = require('./content');

const OUT = path.resolve(process.argv[2] || 'social/out');
const ONLY = process.argv[3] || '';
const SRC = __dirname;
const FONTS = path.join(SRC, '../../public/fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal.png'));
const LOGO_W = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal-white.png'));
const MONO = 'data:image/png;base64,' + b64(path.join(SRC, 'monogram-white.png'));
const C = { navy: '#141C33', navy2: '#1E2846', gold: '#C9A24A', paper: '#F3EEE4', ink: '#17181C', grey: '#5F6370', coral: '#E4572E', sage: '#E6F0E1', green: '#2F8F5B', wa: '#E9E2D8', waOut: '#D9FDD3' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const acc = s => esc(s).replace(/\*(.+?)\*/g, '<em class="s">$1</em>').replace(/\n/g, '<br>');
const plain = s => String(s).replace(/\*/g, '');

const T = {
  en: { swipe: 'Swipe', save: 'Save this', comment: 'Comment', toGet: 'to get the free checklist', orDl: 'or download it at', ready: 'Ready to start?', call: 'Book a free 30-minute call', callSub: '30 min · free · English or French', handle: 'akouete_partners', demo: 'Demo conversation', assistant: 'AI assistant', online: 'online', free: 'FREE', ctaStrip: ['Free checklist: comment GUIDE', 'Book a call: akouetepartners.com'], pilot: 'The 14-day pilot', pilotItems: ['One AI agent or automation', 'Built on tools you keep', 'Tested on real work', 'Results report on day 14'], usd: 'All prices in USD', inside: ['Customer service (5)', 'Sales and CRM (5)', 'Finance (5)', 'Operations (5)', 'HR and admin (5)'], effort: 'With effort level for each', kpi: ['Revenue this week', 'New leads', 'Invoices paid', 'Open tickets'], sent: 'Sent automatically · 09:00', before: 'Before', after: 'After', reply: 'Reply in the comments', week: 'Weekly sales report', invoice: 'INVOICE', you: 'Your business' },
  fr: { swipe: 'Glissez', save: 'À enregistrer', comment: 'Commentez', toGet: 'pour recevoir la checklist gratuite', orDl: 'ou téléchargez-la sur', ready: 'Prêt à commencer ?', call: 'Réservez un appel gratuit de 30 min', callSub: '30 min · gratuit · français ou anglais', handle: 'akouete_partners', demo: 'Conversation de démonstration', assistant: 'Assistant IA', online: 'en ligne', free: 'GRATUIT', ctaStrip: ['Checklist gratuite : commentez GUIDE', 'Appel : akouetepartners.com'], pilot: 'Le pilote de 14 jours', pilotItems: ['Un agent IA ou une automatisation', 'Sur des outils que vous gardez', 'Testé sur de vrais cas', 'Rapport de résultats au jour 14'], usd: 'Tous les prix en USD', inside: ['Service client (5)', 'Ventes et CRM (5)', 'Finance (5)', 'Opérations (5)', 'RH et administratif (5)'], effort: 'Avec le niveau d\'effort de chacun', kpi: ['Chiffre d\'affaires semaine', 'Nouveaux prospects', 'Factures payées', 'Tickets ouverts'], sent: 'Envoyé automatiquement · 09:00', before: 'Avant', after: 'Après', reply: 'Répondez en commentaire', week: 'Rapport de ventes hebdo', invoice: 'FACTURE', you: 'Votre entreprise' },
};

const ICONS = {
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01M2 13v2M22 13v2"/>',
  flow: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6"/>',
  truck: '<path d="M1 4h14v12H1zM15 8h4l3 4v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
};
const icon = (n, s = 56) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

// Hand-drawn bits
const SCRIBBLE = enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M4 16 C 60 6, 120 20, 180 10 S 270 8, 296 14" fill="none" stroke="#C9A24A" stroke-width="7" stroke-linecap="round"/></svg>`);
const GRAIN = enc(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>`);
function enc(svg) { return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'); }
const arrow = (c = C.ink) => `<svg width="150" height="70" viewBox="0 0 150 70" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 40 C 40 10, 90 60, 136 30"/><path d="M118 20 L138 29 L124 46"/></svg>`;
const tick = (c = C.green) => `<svg width="46" height="46" viewBox="0 0 46 46" fill="none"><rect x="3" y="3" width="40" height="40" rx="8" stroke="${C.ink}" stroke-width="3"/><path d="M10 24 L19 33 L38 9" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const CSS = `
@font-face{font-family:Serif;font-style:italic;src:url(data:font/woff2;base64,${b64(path.join(FONTS, 'instrument-serif-latin-400-italic.woff2'))})}
@font-face{font-family:Serif;font-style:italic;src:url(data:font/woff2;base64,${b64(path.join(FONTS, 'instrument-serif-latin-ext-400-italic.woff2'))});unicode-range:U+0100-024F}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;color:${C.ink}}
.f{position:relative;overflow:hidden}
.grain:after{content:"";position:absolute;inset:0;background:url(${GRAIN});pointer-events:none;mix-blend-mode:multiply}
.h{font-weight:800;letter-spacing:-.035em;line-height:.98}
em.s{font-family:Serif;font-style:italic;font-weight:400;letter-spacing:-.01em;font-size:1.12em;padding:0 .04em;background:url(${SCRIBBLE}) left 92%/100% .22em no-repeat}
.dark em.s{color:${C.gold};background:none}
.top{position:absolute;left:64px;right:64px;top:56px;display:flex;align-items:center;justify-content:space-between;font-size:26px;font-weight:600}
.av{width:58px;height:58px;border-radius:50%;background:${C.navy};display:flex;align-items:center;justify-content:center;margin-right:16px}
.av img{width:40px}
.who{display:flex;align-items:center}
.sticker{display:inline-block;font-weight:800;font-size:28px;letter-spacing:.06em;text-transform:uppercase;padding:14px 24px;border-radius:12px;transform:rotate(-4deg);box-shadow:0 6px 0 rgba(0,0,0,.18)}
.strip{position:absolute;left:0;right:0;bottom:0;height:92px;display:flex;align-items:center;justify-content:space-between;padding:0 64px;font-size:25px;font-weight:700}
.strip b{color:${C.gold}}
`;
const html = (w, h, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="width:${w}px;height:${h}px">${body}</body></html>`;

function topBar(L, dark, right = '') {
  return `<div class="top" style="color:${dark ? 'rgba(255,255,255,.85)' : C.grey}"><div class="who"><div class="av" style="${dark ? 'background:#fff' : ''}"><img src="${dark ? LOGO_MONO_DARK() : MONO}"></div><span style="color:${dark ? '#fff' : C.ink}">${T[L].handle}</span></div><span>${right}</span></div>`;
}
let _md;
function LOGO_MONO_DARK() { // navy monogram for light avatar
  if (!_md) _md = 'data:image/png;base64,' + b64(path.join(SRC, 'monogram.png'));
  return _md;
}
function strip(L, dark) {
  const [a, b] = T[L].ctaStrip;
  return `<div class="strip" style="background:${dark ? 'rgba(255,255,255,.06)' : C.navy};color:#fff"><span>🎁 ${esc(a).replace('GUIDE', '<b>GUIDE</b>')}</span><span>📅 ${esc(b)}</span></div>`;
}

// ---------- shared blocks ----------
function phone(L, msgs, opts = {}) {
  const n = opts.show == null ? msgs.length : opts.show;
  const bubbles = msgs.slice(0, n).map(([who, txt]) => {
    const t = typeof txt === 'string' ? txt : txt[L];
    const out = who === 'a';
    return `<div style="display:flex;justify-content:${out ? 'flex-end' : 'flex-start'};margin:12px 0"><div style="max-width:78%;background:${out ? C.waOut : '#fff'};border-radius:${out ? '22px 6px 22px 22px' : '6px 22px 22px 22px'};padding:18px 22px 26px;font-size:${opts.fs || 30}px;line-height:1.32;box-shadow:0 1px 1px rgba(0,0,0,.12);position:relative">${esc(t)}<span style="position:absolute;right:14px;bottom:6px;font-size:16px;color:#7A8288">${opts.time || '02:14'}${out ? ' ✓✓' : ''}</span></div></div>`;
  }).join('');
  const w = opts.w || 700, h = opts.h || 900;
  return `<div style="width:${w}px;height:${h}px;border-radius:64px;background:#0E1324;padding:18px;box-shadow:0 40px 80px rgba(20,28,51,.35);transform:rotate(${opts.rot || 0}deg)">
    <div style="width:100%;height:100%;border-radius:48px;overflow:hidden;background:${C.wa};display:flex;flex-direction:column">
    <div style="background:#0B5E54;color:#fff;padding:34px 28px 22px;display:flex;align-items:center;gap:18px"><div style="width:58px;height:58px;border-radius:50%;background:${C.gold};display:flex;align-items:center;justify-content:center;font-weight:800;color:${C.navy};font-size:24px">AI</div><div><div style="font-weight:700;font-size:28px">${T[L].you}</div><div style="font-size:20px;opacity:.85">${T[L].assistant} · ${T[L].online}</div></div></div>
    <div style="padding:16px 22px;flex:1">${bubbles}</div></div></div>`;
}
function book(L, rot = -6, scale = 1) {
  return `<div style="width:${430 * scale}px;height:${580 * scale}px;transform:rotate(${rot}deg);border-radius:10px 22px 22px 10px;background:${C.navy};box-shadow:24px 30px 60px rgba(20,28,51,.38), inset 14px 0 0 rgba(255,255,255,.07);padding:${46 * scale}px ${38 * scale}px;color:#fff;position:relative;overflow:hidden" class="dark">
    <img src="${LOGO_W}" style="height:${30 * scale}px">
    <p style="margin-top:${70 * scale}px;font-size:${20 * scale}px;font-weight:800;letter-spacing:.14em;color:${C.gold}">${T[L].free} · CHECKLIST</p>
    <p class="h" style="font-size:${50 * scale}px;margin-top:${16 * scale}px;line-height:1.02">${esc(MAGNET.title[L])}</p>
    <p style="font-size:${26 * scale}px;margin-top:${22 * scale}px;color:rgba(255,255,255,.8);line-height:1.3"><em class="s" style="font-size:1.25em">${esc(MAGNET.sub[L])}</em></p>
    <div style="position:absolute;right:-60px;bottom:-60px;width:${260 * scale}px;height:${260 * scale}px;border-radius:50%;border:${26 * scale}px solid ${C.gold};opacity:.9"></div></div>`;
}

// ---------- carousels ----------
function carouselSlides(k, L) {
  const total = k.slides.length + 3;
  const num = i => `${String(i).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
  const out = [];
  // cover
  out.push(`<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, num(1))}
    <div style="position:absolute;left:64px;right:64px;top:250px"><span class="sticker" style="background:${C.gold};color:${C.navy}">${esc(k.cover.kicker[L])}</span>
    <h1 class="h" style="font-size:116px;margin-top:56px">${acc(k.cover.title[L])}</h1>
    <p style="font-size:38px;color:${C.grey};margin-top:44px">${acc(k.cover.sub[L])}</p></div>
    <div style="position:absolute;right:70px;bottom:150px;display:flex;align-items:center;gap:14px;font-size:32px;font-weight:700">${T[L].swipe} ${arrow()}</div>
    <div style="position:absolute;left:64px;bottom:150px;font-size:24px;color:${C.grey}">akouetepartners.com</div></div>`);
  k.slides.forEach((s, i) => {
    const bg = i % 2 ? '#FBF8F2' : C.paper;
    const n = i + 2;
    let inner = '';
    if (s.kind === 'point') {
      const lines = s.b[L].split('\n').map(line => {
        const m = line.match(/^(Before|After|Avant|Après)\s?:\s?(.*)$/);
        if (!m) return `<p style="font-size:44px;line-height:1.38;color:#3A3D46;margin-bottom:18px">${acc(line)}</p>`;
        const good = /After|Après/.test(m[1]);
        return `<p style="font-size:42px;line-height:1.35;margin-bottom:26px;color:${good ? C.ink : '#8A8D96'}"><span style="display:inline-block;font-size:24px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:8px 16px;border-radius:8px;margin-right:14px;vertical-align:middle;background:${good ? C.green : C.coral};color:#fff">${esc(m[1])}</span>${good ? esc(m[2]) : `<s style="text-decoration-thickness:3px;text-decoration-color:${C.coral}">${esc(m[2])}</s>`}</p>`;
      }).join('');
      inner = `<div style="position:absolute;right:40px;top:110px;font-size:360px;font-weight:900;line-height:1;color:transparent;-webkit-text-stroke:3px rgba(201,162,74,.55)">${String(i + 1).padStart(2, '0')}</div>
        <div style="position:absolute;left:64px;right:64px;top:430px"><h2 class="h" style="font-size:86px;margin-bottom:54px">${acc(s.h[L])}</h2>${lines}</div>`;
    } else if (s.kind === 'chat') {
      inner = `<h2 class="h" style="position:absolute;left:64px;top:150px;font-size:70px">${acc(s.title[L])}</h2>
        <div style="position:absolute;left:190px;top:280px">${phone(L, s.msgs, { w: 700, h: 930, rot: 2, time: '23:07' })}</div>
        <span class="sticker" style="position:absolute;left:64px;bottom:110px;background:#fff;color:${C.grey};font-size:22px">${T[L].demo}</span>`;
    } else if (s.kind === 'math') {
      inner = `<div style="position:absolute;left:110px;right:110px;top:220px;background:#fff;border-radius:18px;padding:60px 56px;box-shadow:0 24px 60px rgba(0,0,0,.1);transform:rotate(-1.5deg);font-family:'DejaVu Sans Mono',monospace">
        ${s.rows.map(([a, v]) => `<div style="display:flex;align-items:flex-end;gap:12px;font-size:32px;margin-bottom:34px"><span style="font-family:Inter;font-weight:600">${esc(a[L])}</span><span style="flex:1;border-bottom:3px dotted #C8C2B6;margin-bottom:8px"></span><b style="font-size:44px">${esc(v)}</b></div>`).join('')}
        <div style="border-top:4px dashed ${C.ink};margin-top:20px;padding-top:36px;font-family:Inter;font-size:44px;font-weight:800;line-height:1.2">${acc(s.total[L])}</div></div>`;
    } else if (s.kind === 'list') {
      inner = `<div style="position:absolute;left:84px;right:84px;top:230px">${s.items[L].map(t => `<div style="display:flex;gap:30px;align-items:center;font-size:48px;font-weight:700;margin-bottom:54px;line-height:1.2">${tick()}<span>${acc(t)}</span></div>`).join('')}</div>`;
    }
    out.push(`<div class="f grain" style="width:1080px;height:1350px;background:${bg}">${topBar(L, false, num(n))}${inner}
      <div style="position:absolute;right:64px;bottom:60px;font-size:26px;font-weight:700;color:${C.grey}">${T[L].swipe} →</div></div>`);
  });
  out.push(magnetSlide(L, num(total - 1)));
  out.push(callSlide(L, num(total)));
  return out;
}
function magnetSlide(L, n) {
  return `<div class="f grain" style="width:1080px;height:1350px;background:${C.gold}">${topBar(L, false, n)}
    <div style="position:absolute;left:64px;top:200px;right:520px"><p style="font-size:34px;font-weight:700;color:${C.navy}">${L === 'en' ? 'Want the full list?' : 'Vous voulez la liste complète ?'}</p>
    <h2 class="h" style="font-size:104px;margin-top:24px;color:${C.navy}">${T[L].comment}<br><span style="background:${C.navy};color:#fff;padding:0 18px;border-radius:14px;display:inline-block;margin-top:10px">GUIDE</span></h2>
    <p style="font-size:36px;margin-top:40px;color:${C.navy};line-height:1.3">${T[L].toGet}</p>
    <p style="font-size:28px;margin-top:40px;color:${C.navy}">${T[L].orDl}<br><b>${LINKS.guide}</b></p></div>
    <div style="position:absolute;right:70px;top:330px">${book(L, 6, 1)}</div></div>`;
}
function callSlide(L, n) {
  return `<div class="f dark" style="width:1080px;height:1350px;background:${C.navy};color:#fff">${topBar(L, true, n)}
    <div style="position:absolute;left:64px;right:64px;top:280px"><h2 class="h" style="font-size:118px">${acc(L === 'en' ? 'Ready to *start*?' : 'Prêt à *commencer* ?')}</h2>
    <p style="font-size:40px;margin:46px 0 70px;color:rgba(255,255,255,.82);line-height:1.35">${esc(T[L].call)}.<br>${esc(T[L].callSub)}.</p>
    <span style="display:inline-block;background:${C.gold};color:${C.navy};font-weight:800;font-size:40px;padding:30px 54px;border-radius:999px">${LINKS.book} →</span></div>
    <img src="${LOGO_W}" style="position:absolute;left:64px;bottom:70px;height:50px">
    <p style="position:absolute;right:64px;bottom:80px;font-size:26px;color:${C.gold};font-weight:700">Lome · Nairobi · ${L === 'en' ? 'Cairo' : 'Le Caire'} · Abuja</p></div>`;
}

// ---------- single posts ----------
const P = {};
P.chat = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, '')}
  <h1 class="h" style="position:absolute;left:64px;right:64px;top:150px;font-size:74px">${acc(p.hook[L])}</h1>
  <div style="position:absolute;left:410px;top:390px">${phone(L, p.msgs, { w: 600, h: 780, rot: -2, time: p.time, fs: 27 })}</div>
  <div style="position:absolute;left:64px;bottom:330px;width:300px;font-size:34px;font-weight:700;line-height:1.25">${acc(p.foot[L])}<div style="margin-top:10px">${arrow()}</div></div>
  <span class="sticker" style="position:absolute;right:56px;bottom:170px;background:#fff;color:${C.grey};font-size:20px">${T[L].demo}</span>${strip(L)}</div>`;
P.tweet = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper};display:flex;align-items:center;justify-content:center">
  <div style="width:920px;background:#fff;border-radius:28px;padding:64px 64px 52px;box-shadow:0 30px 70px rgba(0,0,0,.09)">
  <div style="display:flex;align-items:center;gap:22px;margin-bottom:44px"><div style="width:96px;height:96px;border-radius:50%;background:${C.navy};color:${C.gold};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:38px">KT</div><div><div style="font-weight:800;font-size:36px">Kenneth Togbo</div><div style="font-size:26px;color:${C.grey}">Managing Partner · Akouete &amp; Partners</div></div></div>
  <div style="font-size:${p.text[L].length > 230 ? 40 : 46}px;line-height:1.36;font-weight:500">${acc(p.text[L])}</div>
  <div style="display:flex;gap:44px;margin-top:48px;color:${C.grey};font-size:26px;border-top:1px solid #EEE;padding-top:28px"><span>♡ Like</span><span>💬 Comment</span><span>↻ Repost</span><span>↗ Send</span></div></div>${strip(L)}</div>`;
P.split = (p, L) => {
  const col = (s, good) => `<div style="flex:1;padding:170px 50px 0;background:${good ? C.sage : C.coral};color:${good ? C.ink : '#fff'}">
    <div style="width:70px;height:70px;border-radius:50%;background:${good ? C.green : '#fff'};color:${good ? '#fff' : C.coral};display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:900">${good ? '✓' : '✕'}</div>
    <p class="h" style="font-size:96px;margin:34px 0 6px">${esc(s.big[L])}</p><p style="font-size:34px;font-weight:600;margin-bottom:46px;opacity:.9"><em class="s" style="background:none;${good ? '' : 'color:#fff'}">${esc(s.label[L])}</em></p>
    ${s.items[L].map(t => `<p style="display:flex;gap:16px;font-size:31px;line-height:1.3;margin-bottom:28px;font-weight:500"><b style="color:${good ? C.green : '#fff'}">${good ? '✓' : '✕'}</b><span>${esc(t)}</span></p>`).join('')}</div>`;
  return `<div class="f grain" style="width:1080px;height:1350px;display:flex">${col(p.left, false)}${col(p.right, true)}
    <div style="position:absolute;left:0;right:0;top:0;height:120px;background:#fff">${topBar(L, false, 'akouetepartners.com').replace('top:56px', 'top:30px')}</div>
    <div style="position:absolute;left:0;right:0;bottom:150px;text-align:center"><span style="display:inline-block;background:${C.navy};color:#fff;font-weight:800;font-size:36px;padding:26px 54px;border-radius:999px;box-shadow:0 14px 30px rgba(0,0,0,.25)">${T[L].comment} GUIDE 🎁</span></div>${strip(L)}</div>`;
};
P.poster = (p, L) => {
  const tone = { navy: [C.navy, '#fff', true], paper: [C.paper, C.ink, false], gold: [C.gold, C.navy, false] }[p.tone];
  return `<div class="f grain ${tone[2] ? 'dark' : ''}" style="width:1080px;height:1350px;background:${tone[0]};color:${tone[1]}">${topBar(L, tone[2], '')}
    <h1 class="h" style="position:absolute;left:64px;right:80px;top:300px;font-size:${plain(p.big[L]).length > 60 ? 98 : 116}px">${acc(p.big[L])}</h1>
    <p style="position:absolute;left:64px;bottom:200px;font-size:40px;font-weight:700">${acc(p.small[L])}</p>${strip(L, tone[2])}</div>`;
};
P.magnet = (p, L) => {
  const v = p.variant || 1;
  if (v === 3) return `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, '')}
    <h1 class="h" style="position:absolute;left:64px;top:160px;font-size:92px">${acc(p.big[L])}</h1>
    <div style="position:absolute;left:64px;top:330px;width:520px">${T[L].inside.map((t, i) => `<div style="display:flex;gap:22px;align-items:center;font-size:36px;font-weight:700;margin-bottom:34px">${tick()}<span>${esc(t)}</span></div>`).join('')}
    <p style="font-size:28px;color:${C.grey};margin-top:10px"><em class="s" style="font-size:1.3em">${T[L].effort}</em></p></div>
    <div style="position:absolute;right:56px;top:330px">${book(L, 5, .95)}</div>
    <div style="position:absolute;left:64px;bottom:150px;font-size:40px;font-weight:800">${T[L].comment} <span style="background:${C.navy};color:#fff;padding:4px 16px;border-radius:10px">GUIDE</span> ${L === 'en' ? 'for your free copy' : 'pour votre exemplaire'}</div>${strip(L)}</div>`;
  return `<div class="f grain" style="width:1080px;height:1350px;background:${v === 2 ? C.navy : C.gold}" class="${v === 2 ? 'dark' : ''}">${topBar(L, v === 2, '')}
    <div class="${v === 2 ? 'dark' : ''}" style="position:absolute;left:64px;top:170px;right:64px;color:${v === 2 ? '#fff' : C.navy}"><span class="sticker" style="background:${v === 2 ? C.gold : C.navy};color:${v === 2 ? C.navy : '#fff'}">${T[L].free}</span>
    <h1 class="h" style="font-size:112px;margin-top:40px">${acc(p.big[L])}</h1>
    <p style="font-size:38px;margin-top:26px;line-height:1.3;max-width:520px">${esc(MAGNET.title[L])}: ${esc(MAGNET.sub[L])}</p></div>
    <div style="position:absolute;right:80px;top:470px">${book(L, -7, 1)}</div>
    <p style="position:absolute;left:64px;bottom:170px;font-size:30px;color:${v === 2 ? '#fff' : C.navy};max-width:480px;line-height:1.35">${T[L].orDl}<br><b>${LINKS.guide}</b></p>${strip(L, v === 2)}</div>`;
};
P.checklist = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:#FBF8F2">${topBar(L, false, '')}
  <span class="sticker" style="position:absolute;right:64px;top:150px;background:${C.gold};color:${C.navy};transform:rotate(5deg)">${T[L].save} ↗</span>
  <h1 class="h" style="position:absolute;left:64px;right:64px;top:250px;font-size:84px">${acc(p.title[L])}</h1>
  <div style="position:absolute;left:84px;right:84px;top:560px">${p.items[L].map(t => `<div style="display:flex;gap:30px;align-items:center;font-size:44px;font-weight:600;padding:22px 0;border-bottom:2px dashed #D8D1C3">${tick()}<span>${esc(t)}</span></div>`).join('')}</div>${strip(L)}</div>`;
P.invoice = (p, L) => {
  const card = (good) => `<div style="width:440px;background:#fff;border-radius:14px;padding:40px 36px;box-shadow:0 20px 50px rgba(0,0,0,.1);transform:rotate(${good ? 2 : -3}deg);position:relative">
    <div style="display:flex;justify-content:space-between;font-weight:800;font-size:26px;letter-spacing:.1em"><span>${T[L].invoice}</span><span style="color:${C.grey}">#0421</span></div>
    <div style="height:14px;background:#EEE;border-radius:7px;margin:30px 0 14px;width:80%"></div><div style="height:14px;background:#EEE;border-radius:7px;width:60%"></div>
    <div style="margin-top:36px">${(good ? p.after : p.before)[L].map(t => `<p style="font-size:28px;margin-bottom:16px;font-weight:600;color:${good ? C.ink : '#8A8D96'}">${good ? '✓' : '✕'} ${esc(t)}</p>`).join('')}</div>
    <span class="sticker" style="position:absolute;right:-20px;top:-26px;background:${good ? C.green : C.coral};color:#fff;font-size:22px">${good ? T[L].after : T[L].before}</span></div>`;
  return `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, '')}
    <h1 class="h" style="position:absolute;left:64px;right:64px;top:170px;font-size:96px">${acc(p.title[L])}</h1>
    <div style="position:absolute;left:64px;top:520px">${card(false)}</div><div style="position:absolute;right:64px;top:560px">${card(true)}</div>${strip(L)}</div>`;
};
P.poll = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, '')}
  <h1 class="h" style="position:absolute;left:64px;right:64px;top:170px;font-size:${plain(p.title[L]).length > 60 ? 74 : 86}px">${acc(p.title[L])}</h1>
  <div style="position:absolute;left:64px;right:64px;top:560px">${p.items[L].map((t, i) => `<div style="background:#fff;border:3px solid ${C.ink};border-radius:20px;padding:28px 36px;font-size:40px;font-weight:700;margin-bottom:24px;box-shadow:6px 6px 0 ${[C.gold, C.coral, C.green, C.navy][i]}">${esc(t)}</div>`).join('')}</div>
  <p style="position:absolute;left:64px;bottom:130px;font-size:32px;font-weight:700">👇 ${T[L].reply}</p>${strip(L)}</div>`;
P.dashboard = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:${C.paper}">${topBar(L, false, '')}
  <h1 class="h" style="position:absolute;left:64px;right:64px;top:160px;font-size:84px">${acc(p.title[L])}</h1>
  <div style="position:absolute;left:90px;right:90px;top:520px;background:#fff;border-radius:22px;box-shadow:0 30px 70px rgba(0,0,0,.12);overflow:hidden;transform:rotate(-1deg)">
    <div style="background:${C.navy};color:#fff;padding:22px 30px;font-size:24px;display:flex;justify-content:space-between"><b>📊 ${T[L].week}</b><span style="color:${C.gold}">${T[L].sent}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:30px">${T[L].kpi.map((k, i) => `<div style="background:#F7F5F0;border-radius:14px;padding:24px"><div style="font-size:22px;color:${C.grey}">${esc(k)}</div><div style="height:14px;background:#E7E2D8;border-radius:8px;margin-top:22px;overflow:hidden"><div style="height:100%;width:${[78, 62, 88, 45][i]}%;background:${[C.gold, C.navy, C.green, C.coral][i]};border-radius:8px"></div></div><div style="font-size:20px;color:${C.green};font-weight:700;margin-top:10px">▲ ${L === 'en' ? 'up on last week' : 'en hausse'}</div></div>`).join('')}</div>
    <svg width="100%" height="120" viewBox="0 0 800 120" preserveAspectRatio="none" style="display:block"><path d="M0 100 C 100 90, 160 60, 260 70 S 420 30, 520 45 S 700 10, 800 20" fill="none" stroke="${C.gold}" stroke-width="6"/></svg></div>${strip(L)}</div>`;
P.price = (p, L) => `<div class="f grain dark" style="width:1080px;height:1350px;background:${C.navy};color:#fff">${topBar(L, true, '')}
  <p style="position:absolute;left:64px;top:200px;font-size:32px;letter-spacing:.12em;text-transform:uppercase;color:${C.gold};font-weight:800">${T[L].pilot}</p>
  <p class="h" style="position:absolute;left:64px;top:260px;font-size:200px">${L === 'en' ? 'USD 1,500' : '1 500 USD'}</p>
  <div style="position:absolute;left:64px;top:560px">${T[L].pilotItems.map(t => `<p style="font-size:40px;margin-bottom:28px"><b style="color:${C.gold}">✓</b>&nbsp; ${esc(t)}</p>`).join('')}</div>
  <span class="sticker" style="position:absolute;right:70px;top:230px;background:${C.gold};color:${C.navy};transform:rotate(8deg)">${L === 'en' ? 'Low risk' : 'Faible risque'}</span>
  <p style="position:absolute;left:64px;bottom:140px;font-size:26px;color:rgba(255,255,255,.7)">${T[L].usd}</p>${strip(L, true)}</div>`;
P.grid = (p, L) => `<div class="f grain" style="width:1080px;height:1350px;background:linear-gradient(170deg,#fff,${C.paper})">${topBar(L, false, '')}
  <h1 class="h" style="position:absolute;left:64px;right:64px;top:170px;font-size:80px">${acc(p.title[L])}</h1>
  <div style="position:absolute;left:64px;right:64px;top:460px;display:grid;grid-template-columns:1fr 1fr;gap:60px 40px">${p.items.map(it => `<div style="display:flex;align-items:center;gap:26px">
    <div style="width:120px;height:120px;border-radius:32px;background:linear-gradient(150deg,${it.c},${it.c}CC);display:flex;align-items:center;justify-content:center;box-shadow:0 16px 30px ${it.c}55, inset 0 2px 0 rgba(255,255,255,.35);flex:none">${icon(it.icon)}</div>
    <div style="border-left:3px solid ${C.gold};padding-left:22px"><p style="font-size:34px;font-weight:800;line-height:1.1">${esc(it.n[L])}</p><p style="font-size:26px;color:${C.grey};margin-top:6px">${esc(it.d[L])}</p></div></div>`).join('')}</div>
  <svg style="position:absolute;right:0;bottom:92px" width="620" height="200" viewBox="0 0 620 200"><path d="M620 20C470 130 250 180 0 200h620z" fill="${C.navy}"/><path d="M620 100C500 160 340 190 160 200h460z" fill="${C.gold}"/></svg>${strip(L)}</div>`;
P.note = (p, L) => `<div class="f" style="width:1080px;height:1350px;background:#F6F2E0">
  <div style="background:#EDE6C8;height:120px;display:flex;align-items:center;padding:0 64px;font-size:30px;color:#9A8A4A;font-weight:600">‹ Notes</div>
  <div style="padding:60px 64px"><p style="font-size:26px;color:#9A8A4A">${L === 'en' ? 'Today' : 'Aujourd\'hui'} · 08:41</p>
  <h1 class="h" style="font-size:72px;margin:24px 0 50px">${acc(p.title[L])}</h1>
  ${p.lines[L].map(t => `<p style="font-size:44px;line-height:1.5;margin-bottom:22px;font-weight:500">${esc(t)}</p>`).join('')}
  <p style="font-size:32px;color:${C.grey};margin-top:40px">— Kenneth, Akouete &amp; Partners</p></div>${strip(L)}</div>`;

// ---------- videos ----------
function vScene(v, s, L, i, n, step) {
  const bars = `<div style="position:absolute;left:40px;right:40px;top:40px;display:flex;gap:10px;z-index:5">${Array.from({ length: n }, (_, k) => `<span style="flex:1;height:8px;border-radius:4px;background:${k <= i ? C.gold : 'rgba(128,128,128,.35)'}"></span>`).join('')}</div>`;
  const W = 1080, H = 1920;
  if (s.kind === 'hook') return `<div class="f grain" style="width:${W}px;height:${H}px;background:${C.paper}">${bars}${topBar(L, false, '').replace('top:56px', 'top:90px')}
    <h1 class="h" style="position:absolute;left:70px;right:70px;top:640px;font-size:124px">${acc(s.text[L])}</h1>${s.sub ? `<p style="position:absolute;left:70px;top:1180px;font-size:50px;color:${C.grey}">${acc(s.sub[L])}</p>` : ''}</div>`;
  if (s.kind === 'big') return `<div class="f grain dark" style="width:${W}px;height:${H}px;background:${C.navy};color:#fff">${bars}${topBar(L, true, '').replace('top:56px', 'top:90px')}
    <h1 class="h" style="position:absolute;left:70px;right:70px;top:640px;font-size:${plain(s.text[L]).length > 50 ? 96 : 118}px">${acc(s.text[L])}</h1></div>`;
  if (s.kind === 'chat') return `<div class="f grain" style="width:${W}px;height:${H}px;background:${C.paper}">${bars}
    <div style="position:absolute;left:120px;top:220px">${phone(L, s.msgs, { w: 840, h: 1480, show: step, fs: 40, time: '02:14' })}</div>
    <span class="sticker" style="position:absolute;left:70px;bottom:90px;background:#fff;color:${C.grey};font-size:24px">${T[L].demo}</span></div>`;
  if (s.kind === 'list') {
    const tone = s.tone === 'bad' ? [C.coral, '#fff'] : s.tone === 'good' ? [C.sage, C.ink] : [C.navy, '#fff'];
    const dark = tone[1] === '#fff';
    return `<div class="f grain ${dark ? 'dark' : ''}" style="width:${W}px;height:${H}px;background:${tone[0]};color:${tone[1]}">${bars}
      <h1 class="h" style="position:absolute;left:70px;right:70px;top:480px;font-size:${s.title[L].length < 4 ? 260 : 120}px;${s.title[L].length < 4 ? `color:${C.gold}` : ''}">${acc(s.title[L])}</h1>
      <div style="position:absolute;left:70px;right:70px;top:${s.title[L].length < 4 ? 860 : 780}px">${s.items[L].slice(0, step).map(t => `<div style="font-size:${s.items[L].length === 1 ? 86 : 58}px;font-weight:800;line-height:1.15;margin-bottom:40px;padding-left:34px;border-left:12px solid ${C.gold}">${esc(t)}</div>`).join('')}</div></div>`;
  }
  if (s.kind === 'magnet') return `<div class="f grain" style="width:${W}px;height:${H}px;background:${C.gold}">${bars}
    <h1 class="h" style="position:absolute;left:70px;right:70px;top:260px;font-size:120px;color:${C.navy}">${T[L].comment}<br><span style="background:${C.navy};color:#fff;padding:0 22px;border-radius:16px">GUIDE</span></h1>
    <p style="position:absolute;left:70px;right:70px;top:620px;font-size:50px;color:${C.navy};line-height:1.3">${T[L].toGet}</p>
    <div style="position:absolute;left:300px;top:860px">${book(L, -5, 1.1)}</div></div>`;
  return `<div class="f dark" style="width:${W}px;height:${H}px;background:${C.navy};color:#fff">${bars}
    <h1 class="h" style="position:absolute;left:70px;right:70px;top:560px;font-size:130px">${acc(L === 'en' ? 'Ready to *start*?' : 'Prêt à *commencer* ?')}</h1>
    <p style="position:absolute;left:70px;right:70px;top:960px;font-size:50px;color:rgba(255,255,255,.85);line-height:1.35">${T[L].call}<br>${T[L].callSub}</p>
    <span style="position:absolute;left:70px;top:1200px;background:${C.gold};color:${C.navy};font-weight:800;font-size:46px;padding:32px 56px;border-radius:999px">${LINKS.book}</span>
    <img src="${LOGO_W}" style="position:absolute;left:70px;bottom:110px;height:64px"></div>`;
}
function steps(s) {
  if (s.kind === 'chat') return s.msgs.map((_, k) => ({ step: k + 1, dur: k === s.msgs.length - 1 ? 2.2 : 1.15 }));
  if (s.kind === 'list') return s.items.en.map((_, k) => ({ step: k + 1, dur: k === s.items.en.length - 1 ? 2.2 : 1.0 }));
  return [{ step: 0, dur: { hook: 2.2, big: 2.6, magnet: 3.2, call: 3.4 }[s.kind] }];
}

async function shot(pg, body, w, h, file) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.setContent(html(w, h, body), { waitUntil: 'load' });
  await pg.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: h } });
}
function makeVideo(frames, file) {
  const X = 0.25;
  const args = ['-v', 'error', '-y'];
  frames.forEach(f => args.push('-loop', '1', '-t', String(f.dur + X), '-i', f.png));
  let chain = '', last = '[0:v]', off = 0;
  for (let i = 1; i < frames.length; i++) {
    off += frames[i - 1].dur;
    const o = i === frames.length - 1 ? '[v]' : `[x${i}]`;
    chain += `${last}[${i}:v]xfade=transition=${frames[i].cut ? 'slideleft' : 'fade'}:duration=${X}:offset=${off.toFixed(2)}${o};`;
    last = o;
  }
  args.push('-filter_complex', chain + '[v]format=yuv420p,fps=30[o]', '-map', '[o]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-movflags', '+faststart', file);
  execFileSync('ffmpeg', args);
}

(async () => {
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  for (const L of ['en', 'fr']) {
    const LL = L.toUpperCase();
    const base = path.join(OUT, LL);
    for (const d of ['Carousels', 'Posts', 'Videos', '_f']) fs.mkdirSync(path.join(base, d), { recursive: true });
    for (const k of carousels) {
      if (ONLY && k.id !== ONLY) continue;
      const dir = path.join(base, 'Carousels', k.id);
      fs.mkdirSync(dir, { recursive: true });
      const sl = carouselSlides(k, L);
      for (let i = 0; i < sl.length; i++) await shot(pg, sl[i], 1080, 1350, path.join(dir, `${k.id}-${LL}-${String(i + 1).padStart(2, '0')}.png`));
      await pg.setViewportSize({ width: 1080, height: 1350 });
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}@page{size:1080px 1350px;margin:0}.f{page-break-after:always}</style></head><body>${sl.join('')}</body></html>`, { waitUntil: 'load' });
      await pg.pdf({ path: path.join(dir, `${k.id}-${LL}-LinkedIn.pdf`), width: '1080px', height: '1350px', printBackground: true });
    }
    for (const p of posts) {
      if (ONLY && p.id !== ONLY) continue;
      await shot(pg, P[p.type](p, L), 1080, 1350, path.join(base, 'Posts', `${p.id}-${LL}.png`));
    }
    for (const v of videos) {
      if (ONLY && v.id !== ONLY) continue;
      const frames = [];
      const n = v.scenes.length;
      for (let i = 0; i < n; i++) {
        const st = steps(v.scenes[i]);
        for (let j = 0; j < st.length; j++) {
          const f = path.join(base, '_f', `${v.id}-${i}-${j}.png`);
          await shot(pg, vScene(v, v.scenes[i], L, i, n, st[j].step), 1080, 1920, f);
          frames.push({ png: f, dur: st[j].dur, cut: j === 0 && i > 0 });
        }
      }
      makeVideo(frames, path.join(base, 'Videos', `${v.id}-${LL}.mp4`));
      fs.copyFileSync(frames[0].png, path.join(base, 'Videos', `${v.id}-${LL}-cover.png`));
    }
    fs.rmSync(path.join(base, '_f'), { recursive: true, force: true });
  }
  await browser.close();
  console.log('done', OUT);
})();
