// Seasonal posts (Christmas 2026, New Year 2027): 2 proposals each, EN + FR, 1080x1350 (Instagram + LinkedIn),
// plus 1200x600 email headers. Usage: node social/src/seasonal.js <outDir>
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || 'social/seasonal');
const SRC = __dirname, FONTS = path.join(SRC, '../../public/fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal.png'));
const LOGO_W = 'data:image/png;base64,' + b64(path.join(SRC, 'logo-horizontal-white.png'));
const C = { navy: '#141C33', navy2: '#1E2846', gold: '#C9A24A', gold2: '#E3C77E', paper: '#F3EEE4', ink: '#17181C', grey: '#5F6370' };
const ff = (fam, file, style = 'normal', w = 400) => `@font-face{font-family:${fam};font-style:${style};font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(FONTS, file))})}`;
const CSS = [ff('Serif', 'instrument-serif-latin-400-normal.woff2'), ff('Serif', 'instrument-serif-latin-400-italic.woff2', 'italic'),
  ff('Sans', 'instrument-sans-latin-400-normal.woff2'), ff('Sans', 'instrument-sans-latin-500-normal.woff2', 'normal', 500),
  ff('Sans', 'instrument-sans-latin-600-normal.woff2', 'normal', 600), ff('Sans', 'instrument-sans-latin-700-normal.woff2', 'normal', 700),
  ff('Sans', 'instrument-sans-latin-ext-400-normal.woff2'), ff('Sans', 'instrument-sans-latin-ext-700-normal.woff2', 'normal', 700)].join('') + `
*{box-sizing:border-box;margin:0;padding:0} body{font-family:Sans,sans-serif;-webkit-font-smoothing:antialiased}
.f{position:relative;overflow:hidden} .ab{position:absolute} .serif{font-family:Serif;font-weight:400;letter-spacing:-.01em}
.kick{font-size:24px;letter-spacing:.32em;text-transform:uppercase;font-weight:600}
.cities{font-size:23px;letter-spacing:.16em;text-transform:uppercase;font-weight:600}`;
const page = (w, h, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="width:${w}px;height:${h}px">${body}</body></html>`;
const T = {
  en: { cities: 'Lome · Nairobi · Cairo · Abuja', motto: 'Practical Solutions for Businesses', web: 'akouetepartners.com',
    x1k: 'Season’s greetings', x1h: 'This Christmas,<br>give your team<br>the gift of <i>time</i>.', x1s: 'Merry Christmas from all of us<br>at Akouete & Partners.',
    x2k: 'Merry Christmas', x2h: 'Thank you for<br>a <i>wonderful</i> year.', x2s: 'Wishing you, your team and your families<br>peace, joy and a well-earned rest.',
    n1k: 'Happy New Year', n1h: 'New year.<br><i>Less</i> manual work.', n1s: 'May 2027 bring you growth, health<br>and more time for what matters.',
    n2k: 'Happy New Year', n2t: 'Your business resolutions', n2items: ['Answer every customer in minutes', 'Send invoices the same day', 'Monday report ready by 9:00', 'More time for what matters'], n2s: 'Let’s make them happen together.' },
  fr: { cities: 'Lome · Nairobi · Le Caire · Abuja', motto: 'Des solutions concrètes pour les entreprises', web: 'akouetepartners.com',
    x1k: 'Joyeuses fêtes', x1h: 'Pour Noël,<br>offrez à votre équipe<br>du <i>temps</i>.', x1s: 'Joyeux Noël de toute l’équipe<br>d’Akouete & Partners.',
    x2k: 'Joyeux Noël', x2h: 'Merci pour<br>une <i>belle</i> année.', x2s: 'Nous vous souhaitons, à vous, à votre équipe et à vos proches,<br>paix, joie et un repos bien mérité.',
    n1k: 'Bonne année', n1h: 'Nouvelle année.<br><i>Moins</i> de tâches manuelles.', n1s: 'Que 2027 vous apporte croissance, santé<br>et plus de temps pour l’essentiel.',
    n2k: 'Bonne année', n2t: 'Vos bonnes résolutions business', n2items: ['Répondre à chaque client en quelques minutes', 'Envoyer les factures le jour même', 'Le rapport du lundi prêt à 9h', 'Plus de temps pour l’essentiel'], n2s: 'Réalisons-les ensemble.' },
};
// deterministic "random"
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function stars(n, w, h, col, maxR = 3, skip = [0, 0]) { seed = 11; let s = ''; for (let i = 0; i < n; i++) { const r = .6 + rnd() * maxR; const X = rnd() * w, Y = rnd() * h; if (Y > skip[0] && Y < skip[1]) continue; s += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" opacity="${(.25 + rnd() * .6).toFixed(2)}"/>`; } return s; }
function sparkle(x, y, s, col) { return `<path d="M${x} ${y - s} C ${x + s * .12} ${y - s * .12}, ${x + s * .12} ${y - s * .12}, ${x + s} ${y} C ${x + s * .12} ${y + s * .12}, ${x + s * .12} ${y + s * .12}, ${x} ${y + s} C ${x - s * .12} ${y + s * .12}, ${x - s * .12} ${y + s * .12}, ${x - s} ${y} C ${x - s * .12} ${y - s * .12}, ${x - s * .12} ${y - s * .12}, ${x} ${y - s} Z" fill="${col}"/>`; }
// Gift box in fine gold line, with a clock in the bow (the gift of time)
function gift(cx, cy, s) {
  const w = s, h = s * .78, x = cx - w / 2, y = cy - h / 2 + s * .12;
  return `<g fill="none" stroke="${C.gold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><rect x="${x - 16}" y="${y - s * .2}" width="${w + 32}" height="${s * .2}" rx="6"/>
    <path d="M${cx} ${y - s * .2} V ${y + h}"/><path d="M${cx - 10} ${y - s * .2} V ${y + h}" opacity=".5"/>
    <circle cx="${cx}" cy="${y - s * .42}" r="${s * .2}"/><path d="M${cx} ${y - s * .42} V ${y - s * .53} M${cx} ${y - s * .42} L ${cx + s * .08} ${y - s * .38}"/>
    <path d="M${cx - s * .2} ${y - s * .36} C ${cx - s * .5} ${y - s * .55}, ${cx - s * .5} ${y - s * .2}, ${cx - 4} ${y - s * .2}"/>
    <path d="M${cx + s * .2} ${y - s * .36} C ${cx + s * .5} ${y - s * .55}, ${cx + s * .5} ${y - s * .2}, ${cx + 4} ${y - s * .2}"/></g>`;
}
// Circuit Christmas tree: nodes + traces in tiers, gold star on top
function circuitTree(cx, top, H) {
  seed = 23; let lines = '', dots = ''; const tiers = 7;
  for (let t = 0; t < tiers; t++) {
    const y = top + 70 + t * (H - 120) / tiers, half = 30 + t * ((H * .42) / tiers), n = 2 + t;
    for (let i = 0; i <= n; i++) {
      const x = cx - half + (2 * half) * i / n, y2 = y + (H - 120) / tiers * .55;
      lines += `<path d="M${cx} ${y} L ${x} ${y2}"/>`;
      const big = (i + t) % 3 === 0;
      dots += `<circle cx="${x}" cy="${y2}" r="${big ? 9 : 6}" fill="${big ? C.gold : C.navy}" stroke="${C.paper}" stroke-width="3"/>`;
    }
    dots += `<circle cx="${cx}" cy="${y}" r="5" fill="${C.navy}"/>`;
  }
  const base = top + H - 40;
  lines += `<path d="M${cx} ${top + 70} V ${base}"/><path d="M${cx - 34} ${base} H ${cx + 34}"/><path d="M${cx - 22} ${base + 16} H ${cx + 22}"/>`;
  return `<g stroke="${C.navy}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".9">${lines}</g>${dots}<g>${sparkle(cx, top + 34, 34, C.gold)}</g>`;
}
const bottom = (L, dark) => `<div class="ab" style="left:80px;right:80px;bottom:70px;display:flex;justify-content:space-between;align-items:flex-end;color:${dark ? 'rgba(255,255,255,.75)' : C.grey}">
  <div><img src="${dark ? LOGO_W : LOGO}" style="height:62px;display:block;margin-bottom:18px"><p class="cities">${T[L].cities}</p></div>
  <p style="font-size:24px;font-weight:600;text-align:right;color:${dark ? C.gold : C.navy}">${T[L].web}</p></div>`;

const D = {
  // Christmas A: navy, gift of time
  X1: (L, w = 1080, h = 1350) => `<div class="f" style="width:${w}px;height:${h}px;background:radial-gradient(120% 80% at 50% 0%, ${C.navy2}, ${C.navy} 60%);color:#fff">
    <svg class="ab" style="inset:0" width="${w}" height="${h}">${stars(140, w, h, '#fff', 2.2, [680, 1120])}${sparkle(880, 210, 22, C.gold)}${sparkle(190, 520, 14, C.gold2)}${sparkle(930, 640, 10, '#fff')}${gift(w / 2, 470, 260)}</svg>
    <p class="ab kick" style="left:0;right:0;top:110px;text-align:center;color:${C.gold}">${T[L].x1k}</p>
    <h1 class="ab serif" style="left:60px;right:60px;top:700px;text-align:center;font-size:${L === 'fr' ? 78 : 86}px;line-height:1.04">${T[L].x1h.replace(/<i>/g, `<i style="color:${C.gold}">`)}</h1>
    <p class="ab" style="left:0;right:0;top:${L === 'fr' ? 1000 : 1010}px;text-align:center;font-size:30px;line-height:1.45;color:rgba(255,255,255,.82)">${T[L].x1s}</p>
    <div class="ab" style="left:80px;right:80px;bottom:200px;height:1px;background:rgba(201,162,74,.45)"></div>${bottom(L, true)}</div>`,
  // Christmas B: paper, circuit tree
  X2: (L, w = 1080, h = 1350) => `<div class="f" style="width:${w}px;height:${h}px;background:${C.paper};color:${C.navy}">
    <svg class="ab" style="inset:0" width="${w}" height="${h}">${stars(60, w, 700, C.gold, 2)}${circuitTree(w / 2, 90, 640)}</svg>
    <p class="ab kick" style="left:0;right:0;top:760px;text-align:center;color:${C.gold}">${T[L].x2k}</p>
    <h1 class="ab serif" style="left:60px;right:60px;top:810px;text-align:center;font-size:92px;line-height:1.02">${T[L].x2h.replace(/<i>/g, `<i style="color:${C.gold}">`)}</h1>
    <p class="ab" style="left:70px;right:70px;top:1028px;text-align:center;font-size:${L === 'fr' ? 25 : 28}px;line-height:1.45;color:${C.grey}">${T[L].x2s}</p>
    <div class="ab" style="left:80px;right:80px;bottom:200px;height:1px;background:rgba(20,28,51,.18)"></div>${bottom(L, false)}</div>`,
  // New Year A: navy, big 2027 with fireworks
  N1: (L, w = 1080, h = 1350) => { seed = 5; let fw = ''; for (const [x, y, r] of [[175, 235, 85], [905, 215, 95], [540, 205, 45]]) { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r1 = r * .35, r2 = r * (.8 + rnd() * .3); fw += `<path d="M${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L ${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}" stroke="${i % 3 ? C.gold : '#fff'}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`; } }
    return `<div class="f" style="width:${w}px;height:${h}px;background:linear-gradient(180deg, ${C.navy} 0%, ${C.navy2} 100%);color:#fff">
    <svg class="ab" style="inset:0" width="${w}" height="${h}">${stars(120, w, h, '#fff', 2, [330, 1110])}${fw}</svg>
    <p class="ab kick" style="left:0;right:0;top:110px;text-align:center;color:${C.gold}">${T[L].n1k}</p>
    <p class="ab serif" style="left:0;right:0;top:350px;text-align:center;font-size:360px;line-height:1;color:${C.gold};letter-spacing:-.02em">2027</p>
    <h1 class="ab" style="left:60px;right:60px;top:${L === 'fr' ? 760 : 770}px;text-align:center;font-size:${L === 'fr' ? 62 : 72}px;line-height:1.08;font-weight:700;letter-spacing:-.02em">${T[L].n1h.replace(/<i>/g, `<i class="serif" style="color:${C.gold};font-weight:400">`)}</h1>
    <p class="ab" style="left:0;right:0;top:${L === 'fr' ? 960 : 960}px;text-align:center;font-size:30px;line-height:1.45;color:rgba(255,255,255,.82)">${T[L].n1s}</p>
    <div class="ab" style="left:80px;right:80px;bottom:200px;height:1px;background:rgba(201,162,74,.45)"></div>${bottom(L, true)}</div>`; },
  // New Year B: paper, resolutions checklist
  N2: (L, w = 1080, h = 1350) => `<div class="f" style="width:${w}px;height:${h}px;background:${C.paper};color:${C.navy}">
    <svg class="ab" style="inset:0" width="${w}" height="${h}">${sparkle(900, 170, 26, C.gold)}${sparkle(960, 250, 12, C.gold)}${stars(30, w, 260, C.gold, 2)}</svg>
    <p class="ab kick" style="left:80px;top:110px;color:${C.gold}">${T[L].n2k} · 2027</p>
    <h1 class="ab serif" style="left:80px;right:80px;top:160px;font-size:${L === 'fr' ? 84 : 96}px;line-height:1.02">${T[L].n2t}</h1>
    <div class="ab" style="left:80px;right:80px;top:${L === 'fr' ? 430 : 400}px;background:#fff;border-radius:22px;padding:44px 48px;box-shadow:0 20px 50px rgba(20,28,51,.10)">
      ${T[L].n2items.map((t, i) => `<div style="display:flex;align-items:center;gap:28px;padding:22px 0;${i ? 'border-top:1px solid #EEE9DE' : ''}">
        <svg width="50" height="50" viewBox="0 0 50 50" fill="none"><rect x="3" y="3" width="44" height="44" rx="10" stroke="${C.navy}" stroke-width="3"/><path d="M13 26 L22 35 L39 14" stroke="${C.gold}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <p style="font-size:${L === 'fr' ? 30 : 34}px;font-weight:600">${t}</p></div>`).join('')}</div>
    <p class="ab serif" style="left:80px;right:80px;top:${L === 'fr' ? 1000 : 970}px;font-size:46px;font-style:italic;color:${C.gold}">${T[L].n2s}</p>
    <div class="ab" style="left:80px;right:80px;bottom:200px;height:1px;background:rgba(20,28,51,.18)"></div>${bottom(L, false)}</div>`,
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const [id, fn] of Object.entries(D)) for (const L of ['en', 'fr']) {
    await p.setViewportSize({ width: 1080, height: 1350 }); await p.setContent(page(1080, 1350, fn(L)), { waitUntil: 'load' }); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, `${id}-${L.toUpperCase()}.png`) });
  }
  // Email headers: crop the top of proposal A designs at 1200x600 rendered wider
  for (const id of ['X1', 'N1']) for (const L of ['en', 'fr']) {
    await p.setViewportSize({ width: 1080, height: 1350 }); await p.setContent(page(1080, 1350, D[id](L)), { waitUntil: 'load' });
    await p.screenshot({ path: path.join(OUT, `email-header-${id}-${L.toUpperCase()}.png`), clip: { x: 0, y: id === 'X1' ? 80 : 135, width: 1080, height: 600 } });
  }
  await b.close(); console.log('done', OUT);
})();
