// Renders the social posts: PNG images (1080x1350), carousel PDFs for LinkedIn,
// and short MP4 videos (1080x1920). Usage: node social/src/render.js <outDir>
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { BOOK, carousels, posts, videos } = require('./content');

const OUT = path.resolve(process.argv[2] || 'social/out');
const SRC = __dirname;
const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(SRC, f)).toString('base64');
const LOGO = img('logo-horizontal.png');
const LOGO_W = img('logo-horizontal-white.png');
const C = { navy: '#141C33', gold: '#C9A24A', cream: '#F7F5F0', red: '#CF4436', mint: '#E4F5EA', green: '#2E9E6B', ink: '#1B2235', grey: '#5B6275' };
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const ICONS = {
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01M2 13v2M22 13v2"/>',
  flow: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.3A8 8 0 1 1 21 12z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  users: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6"/>',
  truck: '<path d="M1 4h14v12H1zM15 8h4l3 4v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
};
const icon = (n, size = 64, stroke = '#fff') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ICONS.bot}</svg>`;

const BASE_CSS = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,'Inter Display',sans-serif;-webkit-font-smoothing:antialiased}
.f{position:relative;overflow:hidden}.logo{height:58px;display:block}.lp{display:inline-block;background:#fff;border-radius:14px;padding:12px 18px}.lp img{height:46px;display:block}.title{font-weight:800;letter-spacing:-0.02em;line-height:1.05}
.foot{position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:26px;font-weight:600}
.pill{display:inline-block;border-radius:999px;padding:22px 44px;font-weight:700;font-size:34px}
.circuit{position:absolute;right:-40px;top:-30px;width:520px;opacity:.22}`;

function page(w, h, body, css = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${css}</style></head><body style="width:${w}px;height:${h}px">${body}</body></html>`;
}

// Decorative circuit lines (same idea as the business cards)
function circuit(color = C.gold, color2 = '#ffffff') {
  return `<svg class="circuit" viewBox="0 0 300 300" fill="none" stroke-linecap="round">
  <g stroke="${color}" stroke-width="3"><path d="M300 40H200l-30 30H90"/><path d="M300 110H230l-20 20h-70"/><path d="M300 200H180l-40-40H60"/></g>
  <g stroke="${color2}" stroke-width="2" opacity=".7"><path d="M300 75H215l-25 25h-50"/><path d="M300 165H210l-25-25"/><path d="M300 250H200l-30-30H110"/></g>
  <g fill="${color}"><circle cx="90" cy="70" r="7"/><circle cx="140" cy="130" r="7"/><circle cx="60" cy="160" r="7"/><circle cx="110" cy="220" r="6"/></g>
  <rect x="150" y="150" width="40" height="40" rx="6" stroke="${color}" stroke-width="3"/></svg>`;
}
const footer = (dark, extra = '') => `<div class="foot" style="color:${dark ? 'rgba(255,255,255,.8)' : C.grey}"><span>akouetepartners.com</span><span>${extra}</span></div>`;
const fr = x => x.lang === 'fr';
const T = (x, en, frs) => (fr(x) ? frs : en);

// ---------- Carousel slides ----------
function carouselSlides(c) {
  const n = c.points.length + 2;
  const dots = i => `<div style="display:flex;gap:10px">${Array.from({ length: n }, (_, k) => `<span style="width:${k === i ? 34 : 12}px;height:12px;border-radius:6px;background:${k === i ? C.gold : 'rgba(128,128,128,.35)'}"></span>`).join('')}</div>`;
  const slides = [];
  slides.push(`<div class="f" style="width:1080px;height:1350px;background:${C.navy};color:#fff;padding:80px">${circuit()}
    <img class="logo" src="${LOGO_W}"><div style="position:absolute;left:80px;right:80px;top:380px">
    <p style="color:${C.gold};font-weight:700;font-size:30px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:28px">${e(c.service)}</p>
    <h1 class="title" style="font-size:96px;text-transform:uppercase">${e(c.title)}</h1>
    <div style="width:140px;height:10px;background:${C.gold};margin:44px 0 36px;border-radius:5px"></div>
    <p style="font-size:40px;color:rgba(255,255,255,.85);font-style:italic">${e(c.sub)}</p></div>
    <div class="foot" style="color:rgba(255,255,255,.85)">${dots(0)}<span class="pill" style="background:${C.gold};color:${C.navy};font-size:30px;padding:18px 36px">${T(c, 'Swipe', 'Glissez')} →</span></div></div>`);
  c.points.forEach(([h, b], i) => {
    const alt = i % 2 === 1;
    slides.push(`<div class="f" style="width:1080px;height:1350px;background:${alt ? '#fff' : C.cream};color:${C.ink};padding:80px">
      <img class="logo" src="${LOGO}"><div style="position:absolute;left:80px;right:80px;top:250px">
      <p style="font-size:260px;font-weight:800;color:${C.gold};line-height:1">${String(i + 1).padStart(2, '0')}</p>
      <h2 class="title" style="font-size:92px;margin:50px 0 44px;color:${C.navy}">${e(h)}</h2>
      <div style="border-left:10px solid ${C.gold};padding:10px 0 10px 36px;font-size:50px;line-height:1.4;color:${C.grey}">${e(b)}</div></div>
      <p style="position:absolute;left:80px;bottom:130px;font-size:28px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${C.gold}">${e(c.service)}</p>
      <div class="foot" style="color:${C.grey}">${dots(i + 1)}<span>${T(c, 'Swipe', 'Glissez')} →</span></div></div>`);
  });
  slides.push(ctaSlide(c, dots(n - 1)));
  return slides;
}
function ctaSlide(c, dots = '') {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.navy};color:#fff;padding:80px">${circuit()}
    <img class="logo" src="${LOGO_W}"><div style="position:absolute;left:80px;right:80px;top:330px">
    <h2 class="title" style="font-size:88px">${T(c, 'Want this in your business?', 'Vous voulez ça dans votre entreprise ?')}</h2>
    <p style="font-size:40px;margin:40px 0 70px;color:rgba(255,255,255,.85);line-height:1.4">${T(c, 'Book a 30-minute discovery call. Free, online, in French or English.', 'Réservez un appel découverte de 30 minutes. Gratuit, en ligne, en français ou en anglais.')}</p>
    <span class="pill" style="background:${C.gold};color:${C.navy};font-size:40px;padding:28px 56px">${T(c, 'Book a discovery call', 'Réserver un appel')} →</span>
    <p style="font-size:34px;margin-top:40px;color:${C.gold};font-weight:700">${BOOK}</p></div>
    <div class="foot" style="color:rgba(255,255,255,.8)">${dots}<span>Practical Solutions for Businesses</span></div></div>`;
}

// ---------- Single posts ----------
function compare(p) {
  const col = (side, good) => `<div style="flex:1;padding:120px 56px 0;background:${good ? C.mint : C.red};color:${good ? C.ink : '#fff'}">
    <div style="width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;background:${good ? C.green : '#fff'};color:${good ? '#fff' : C.red}">${good ? '✓' : '✕'}</div>
    <p class="title" style="font-size:96px;margin:36px 0 10px">${e(side.big)}</p><p style="font-size:34px;font-weight:700;margin-bottom:44px">${e(side.label)}</p>
    ${side.items.map(t => `<p style="display:flex;gap:18px;font-size:32px;line-height:1.3;margin-bottom:28px"><b style="color:${good ? C.green : '#fff'}">${good ? '✓' : '✕'}</b><span>${e(t)}</span></p>`).join('')}</div>`;
  return `<div class="f" style="width:1080px;height:1350px;display:flex">${col(p.left, false)}${col(p.right, true)}
    <div style="position:absolute;left:0;right:0;top:0;height:96px;display:flex;justify-content:space-between;align-items:center;padding:0 56px;background:rgba(255,255,255,.96)"><img class="logo" src="${LOGO}" style="height:40px"><span style="font-size:24px;color:${C.grey};font-weight:600">akouetepartners.com</span></div>
    <div style="position:absolute;left:0;right:0;bottom:120px;text-align:center"><span class="pill" style="background:${C.navy};color:#fff;font-size:38px;padding:28px 64px;box-shadow:0 12px 30px rgba(0,0,0,.25)">${e(p.cta)}</span></div>
    <div style="position:absolute;right:56px;bottom:44px;background:#fff;color:${C.navy};font-weight:800;font-size:26px;padding:14px 24px;border-radius:14px;transform:rotate(-6deg);box-shadow:0 8px 20px rgba(0,0,0,.15)">${T(p, '30-MIN CALL · FREE', 'APPEL 30 MIN · GRATUIT')}</div></div>`;
}
function grid(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:linear-gradient(160deg,#fff,${C.cream});padding:90px 80px;color:${C.ink}">
    <svg style="position:absolute;right:0;bottom:0" width="700" height="260" viewBox="0 0 700 260"><path d="M700 40C520 170 260 230 0 260h700z" fill="${C.navy}"/><path d="M700 120C560 200 380 240 180 260h520z" fill="${C.gold}" opacity=".9"/></svg>
    <img class="logo" src="${LOGO}"><h1 class="title" style="font-size:78px;margin:110px 0 90px">${e(p.title)}<br><span style="color:${C.gold}">${e(p.accent)}</span></h1>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:56px 40px">${p.items.map(it => `<div style="display:flex;align-items:center;gap:26px">
      <div style="width:116px;height:116px;border-radius:30px;background:${it.color};display:flex;align-items:center;justify-content:center;box-shadow:0 14px 28px ${it.color}55;flex:none">${icon(it.icon, 58)}</div>
      <div style="border-left:3px solid ${C.gold};padding-left:22px"><p style="font-size:34px;font-weight:800;line-height:1.1">${e(it.name)}</p><p style="font-size:26px;color:${C.grey};margin-top:6px">${e(it.desc)}</p></div></div>`).join('')}</div>
    <div style="position:absolute;left:80px;bottom:150px;border:2px solid #E3E1DA;background:#fff;border-radius:22px;padding:22px 30px;font-size:28px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.06)">${T(p, 'Book a discovery call', 'Réserver un appel')} <span style="color:${C.gold}">|</span> <span style="font-weight:500">${BOOK}</span></div></div>`;
}
function statement(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.navy};color:#fff;padding:80px">${circuit()}
    <img class="logo" src="${LOGO_W}"><div style="position:absolute;left:80px;right:80px;top:380px">
    <h1 class="title" style="font-size:100px">${e(p.title)}</h1><div style="width:140px;height:10px;background:${C.gold};margin:48px 0 40px;border-radius:5px"></div>
    <p style="font-size:44px;color:${C.gold};font-weight:700">${e(p.sub)}</p></div>${footer(true, T(p, 'Book a discovery call →', 'Réserver un appel →'))}</div>`;
}
function boxes(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.navy};color:#fff;padding:80px">
    <img class="logo" src="${LOGO_W}"><div style="position:absolute;left:80px;right:80px;top:300px">
    <h1 class="title" style="font-size:88px;text-transform:uppercase">${e(p.title)}</h1><p style="font-size:34px;font-style:italic;color:rgba(255,255,255,.7);margin:20px 0 60px">${e(p.sub)}</p>
    ${p.items.map(t => `<div style="background:rgba(255,255,255,.07);border-left:8px solid ${C.gold};border-radius:12px;padding:30px 34px;font-size:38px;font-weight:700;margin-bottom:24px">${e(t)}</div>`).join('')}</div>
    <div style="position:absolute;left:80px;right:80px;bottom:130px;background:#2A3249;border-radius:18px;padding:28px 34px;font-size:30px;text-align:center;line-height:1.4">${e(p.caption)}</div>${footer(true, T(p, 'Book a discovery call →', 'Réserver un appel →'))}</div>`;
}
function check(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.cream};color:${C.ink};padding:80px">
    <img class="logo" src="${LOGO}"><h1 class="title" style="font-size:82px;margin:120px 0 70px;color:${C.navy}">${e(p.title)}</h1>
    ${p.items.map(t => `<p style="display:flex;align-items:center;gap:28px;font-size:40px;font-weight:600;margin-bottom:38px"><span style="flex:none;width:58px;height:58px;border-radius:50%;background:${C.gold};color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:800">✓</span>${e(t)}</p>`).join('')}
    <div style="position:absolute;left:80px;right:80px;bottom:130px;background:${C.navy};color:#fff;border-radius:20px;padding:30px;font-size:34px;font-weight:700;text-align:center">${e(p.foot)}</div>${footer(false)}</div>`;
}
function question(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.gold};color:${C.navy};padding:80px">
    <span class="lp"><img src="${LOGO}"></span><h1 class="title" style="font-size:84px;margin:120px 0 70px">${e(p.title)}</h1>
    ${p.items.map(t => `<div style="background:#fff;border-radius:20px;padding:32px 40px;font-size:42px;font-weight:700;margin-bottom:26px;box-shadow:0 8px 20px rgba(0,0,0,.08)">${e(t)}</div>`).join('')}
    <p style="position:absolute;left:80px;bottom:130px;font-size:36px;font-weight:700">${T(p, 'Reply in the comments 👇', 'Répondez en commentaire 👇')}</p>${footer(false)}</div>`;
}
function price(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:${C.cream};padding:80px;color:${C.ink}">
    <img class="logo" src="${LOGO}"><div style="margin-top:90px;background:${C.navy};color:#fff;border-radius:36px;padding:70px;position:relative;overflow:hidden">${circuit()}
    <p style="font-size:32px;letter-spacing:.14em;text-transform:uppercase;color:${C.gold};font-weight:700">${e(p.title)}</p>
    <p class="title" style="font-size:140px;margin:24px 0 50px">${e(p.price)}</p>
    ${p.items.map(t => `<p style="font-size:38px;margin-bottom:24px"><b style="color:${C.gold}">✓</b>&nbsp; ${e(t)}</p>`).join('')}
    <span class="pill" style="background:${C.gold};color:${C.navy};margin-top:30px">Book a discovery call →</span></div>${footer(false, 'All prices in USD')}</div>`;
}
function tip(p) {
  return `<div class="f" style="width:1080px;height:1350px;background:#fff;padding:80px;color:${C.navy}">
    <img class="logo" src="${LOGO}"><span style="position:absolute;left:80px;top:300px;background:${C.gold};color:#fff;font-weight:800;font-size:34px;padding:12px 30px;border-radius:10px;letter-spacing:.1em">${T(p, 'TIP', 'ASTUCE')}</span>
    <h1 class="title" style="position:absolute;left:80px;right:80px;top:400px;font-size:92px">${e(p.title)}</h1>
    <p style="position:absolute;left:80px;right:80px;top:880px;font-size:42px;line-height:1.4;color:${C.grey};border-left:8px solid ${C.gold};padding-left:32px">${e(p.sub)}</p>${footer(false, 'Book a discovery call →')}</div>`;
}
const POST = { compare, grid, statement, boxes, check, question, price, tip };

// ---------- Video scenes (1080x1920) ----------
const BG = { navy: [C.navy, '#fff'], gold: [C.gold, C.navy], white: ['#F5F6F8', C.ink], red: [C.red, '#fff'], mint: [C.mint, C.ink] };
function scene(v, s, i, n, stage) {
  const bars = `<div style="position:absolute;left:40px;right:40px;top:40px;display:flex;gap:10px">${Array.from({ length: n }, (_, k) => `<span style="flex:1;height:8px;border-radius:4px;background:${k <= i ? (s.bg === 'white' || s.bg === 'mint' || s.bg === 'gold' ? C.navy : '#fff') : 'rgba(128,128,128,.35)'}"></span>`).join('')}</div>`;
  if (s.bg === 'cta') {
    return `<div class="f" style="width:1080px;height:1920px;background:${C.navy};color:#fff;padding:90px">${bars}${circuit()}
      <img src="${LOGO_W}" style="height:72px;margin-top:120px"><div style="position:absolute;left:90px;right:90px;top:640px">
      <h1 class="title" style="font-size:110px;text-transform:uppercase">${T(v, 'Book a discovery call', 'Réservez un appel découverte')}</h1>
      <p style="font-size:46px;margin:50px 0 80px;color:rgba(255,255,255,.85)">${T(v, '30 minutes · free · French or English', '30 minutes · gratuit · français ou anglais')}</p>
      <span class="pill" style="background:${C.gold};color:${C.navy};font-size:46px;padding:32px 64px">${BOOK}</span></div>
      <p style="position:absolute;left:90px;bottom:110px;font-size:36px;color:${C.gold};font-weight:700">Practical Solutions for Businesses</p></div>`;
  }
  const [bg, fg] = BG[s.bg];
  const dark = fg === '#fff';
  const show = stage > 0 ? 1 : 0;
  return `<div class="f" style="width:1080px;height:1920px;background:${bg};color:${fg};padding:90px">${bars}
    ${s.bg === 'gold' ? `<span class="lp" style="margin-top:70px"><img src="${LOGO}" style="height:56px"></span>` : `<img src="${dark ? LOGO_W : LOGO}" style="height:68px;margin-top:70px;display:block">`}<div style="position:absolute;left:90px;right:90px;top:560px">
    <h1 class="title" style="font-size:104px;text-transform:uppercase">${e(s.title)}</h1>
    ${s.sub ? `<p style="font-size:42px;font-style:italic;opacity:.8;margin-top:24px">${e(s.sub)}</p>` : ''}
    <div style="margin-top:60px;opacity:${show}">${(s.items || []).map(t => s.bg === 'white' || s.bg === 'mint'
      ? `<p style="display:flex;gap:24px;align-items:center;font-size:48px;font-weight:700;margin-bottom:30px"><span style="flex:none;width:60px;height:60px;border-radius:50%;background:${s.bg === 'mint' ? C.green : C.gold};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px">✓</span>${e(t)}</p>`
      : `<div style="background:${s.bg === 'gold' ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.18)'};border-left:8px solid ${s.bg === 'navy' ? C.gold : s.bg === 'gold' ? C.navy : '#fff'};border-radius:12px;padding:30px 36px;font-size:46px;font-weight:700;margin-bottom:24px">${e(t)}</div>`).join('')}</div></div>
    ${s.caption ? `<div style="position:absolute;left:90px;right:90px;bottom:180px;background:#2A3249;color:#fff;border-radius:20px;padding:34px 40px;font-size:38px;line-height:1.4;text-align:center;opacity:${show}">${e(s.caption)}</div>` : ''}
    <p style="position:absolute;left:90px;bottom:90px;font-size:32px;font-weight:600;opacity:.75">akouetepartners.com</p></div>`;
}

async function shot(pg, html, w, h, file) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: h } });
}

function makeVideo(frames, file) {
  // frames: [{png, dur}] ; crossfade 0.35s between frames
  const X = 0.35;
  const args = ['-v', 'error', '-y'];
  frames.forEach(f => args.push('-loop', '1', '-t', String(f.dur + X), '-i', f.png));
  let chain = '', last = '[0:v]', offset = 0;
  for (let i = 1; i < frames.length; i++) {
    offset += frames[i - 1].dur;
    const out = i === frames.length - 1 ? '[v]' : `[x${i}]`;
    chain += `${last}[${i}:v]xfade=transition=fade:duration=${X}:offset=${offset.toFixed(2)}${out};`;
    last = out;
  }
  chain = chain.replace(/;$/, '');
  args.push('-filter_complex', `${chain};[v]format=yuv420p,fps=30[o]`.replace('[v]format', '[v]format'), '-map', '[o]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-movflags', '+faststart', file);
  execFileSync('ffmpeg', args);
}

(async () => {
  for (const d of ['Carousels', 'Posts', 'Videos', '_frames']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  for (const c of carousels) {
    const dir = path.join(OUT, 'Carousels', `${c.id}`);
    fs.mkdirSync(dir, { recursive: true });
    const slides = carouselSlides(c);
    for (let i = 0; i < slides.length; i++) await shot(pg, page(1080, 1350, slides[i]), 1080, 1350, path.join(dir, `${c.id}-slide-${i + 1}.png`));
    // LinkedIn document carousel (PDF)
    await pg.setViewportSize({ width: 1080, height: 1350 });
    await pg.setContent(page(1080, 1350 * slides.length, slides.join(''), '@page{size:1080px 1350px;margin:0}.f{page-break-after:always}'), { waitUntil: 'load' });
    await pg.pdf({ path: path.join(dir, `${c.id}-LinkedIn.pdf`), width: '1080px', height: '1350px', printBackground: true });
  }
  for (const p of posts) await shot(pg, page(1080, 1350, POST[p.type](p)), 1080, 1350, path.join(OUT, 'Posts', `${p.id}.png`));
  for (const v of videos) {
    const frames = [];
    const n = v.scenes.length;
    for (let i = 0; i < n; i++) {
      const s = v.scenes[i];
      const base = path.join(OUT, '_frames', `${v.id}-${i}`);
      if (s.bg === 'cta' || !(s.items || s.caption)) {
        await shot(pg, page(1080, 1920, scene(v, s, i, n, 1)), 1080, 1920, base + 'b.png');
        frames.push({ png: base + 'b.png', dur: s.bg === 'cta' ? 3.5 : 2.6 });
      } else {
        await shot(pg, page(1080, 1920, scene(v, s, i, n, 0)), 1080, 1920, base + 'a.png');
        await shot(pg, page(1080, 1920, scene(v, s, i, n, 1)), 1080, 1920, base + 'b.png');
        frames.push({ png: base + 'a.png', dur: 0.9 }, { png: base + 'b.png', dur: 3.4 });
      }
    }
    makeVideo(frames, path.join(OUT, 'Videos', `${v.id}.mp4`));
    fs.copyFileSync(frames[1] ? frames[1].png : frames[0].png, path.join(OUT, 'Videos', `${v.id}-cover.png`));
  }
  await browser.close();
  fs.rmSync(path.join(OUT, '_frames'), { recursive: true, force: true });
  console.log('done', OUT);
})();
