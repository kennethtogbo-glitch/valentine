// Use-case demo videos: 1080x1920 reels where each workflow is shown running on screen.
// Usage: node social/src/demos.js <outDir> [id,id,...]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const DEMOS = require('./demo_content');

const OUT = path.resolve(process.argv[2] || 'social/out-demos');
const ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const FPS = 25, W = 1080, H = 1920;
const FONTS = path.join(__dirname, '../../public/fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO_W = 'data:image/png;base64,' + b64(path.join(__dirname, 'logo-horizontal-white.png'));
const C = { navy: '#141C33', navy2: '#1E2846', gold: '#C9A24A', paper: '#F3EEE4', ink: '#17181C', grey: '#5F6370', line: '#E4E1DA', red: '#D64545', green: '#2F8F5B', amber: '#D9902F', blue: '#2F6FD6', bg: '#ECEEF2' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const acc = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const ff = (w, wt) => `@font-face{font-family:Sans;font-weight:${wt};src:url(data:font/woff2;base64,${b64(path.join(FONTS, `instrument-sans-${w}-${wt}-normal.woff2`))})}`;
const FONTCSS = [400, 500, 600, 700].map(x => ff('latin', x) + ff('latin-ext', x).replace('}', ';unicode-range:U+0100-024F}')).join('') +
  `@font-face{font-family:Serif;font-style:italic;src:url(data:font/woff2;base64,${b64(path.join(FONTS, 'instrument-serif-latin-400-italic.woff2'))})}`;

const ICON = {
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  crm: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11h5M19.5 8.5v5"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6"/>',
  truck: '<path d="M1 4h14v12H1zM15 8h4l3 4v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9-9M17 6l3 3"/>',
  laptop: '<rect x="4" y="4" width="16" height="11" rx="1"/><path d="M2 19h20"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  people: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
};
const svg = (n, s = 40, c = '#fff', w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

// Timed element: a = appear, b = disappear, fx = effect, d = effect duration
const at = (a, opt = {}) => ` data-a="${(+a).toFixed(2)}"${opt.b != null ? ` data-b="${(+opt.b).toFixed(2)}"` : ''}${opt.fx ? ` data-fx="${opt.fx}"` : ''}${opt.d ? ` data-d="${opt.d}"` : ''}`;
const typed = (a, text, d, tag = 'span', style = '', b) => `<${tag} style="${style}"${at(a, { fx: 'type', d: d || Math.max(0.4, text.length * 0.028), b })} data-text="${esc(text)}"></${tag}>`;

const CSS = `${FONTCSS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Sans,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased;background:${C.navy}}
[data-a]{visibility:hidden}
.sc{position:absolute;inset:0;overflow:hidden}
em{font-family:Serif;font-style:italic;font-weight:400;color:${C.gold};letter-spacing:-.01em;font-size:1.1em}
.kick{display:inline-flex;align-items:center;gap:14px;font-size:28px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.win{position:absolute;left:70px;right:70px;top:380px;height:1000px;background:#fff;border-radius:30px;box-shadow:0 30px 80px rgba(20,28,51,.18);overflow:hidden}
.bar{height:84px;display:flex;align-items:center;gap:18px;padding:0 30px;border-bottom:2px solid ${C.line};font-size:28px;font-weight:600}
.dots i{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:8px}
.pill{display:inline-block;padding:6px 16px;border-radius:30px;font-size:22px;font-weight:700;white-space:nowrap}
.r{background:#FBE3E3;color:${C.red}}.g{background:#DDF1E5;color:${C.green}}.y{background:#FBEBD3;color:#A36614}.bl{background:#DFE9FB;color:${C.blue}}.n{background:#EEF0F4;color:${C.grey}}
`;

// ---------- scene builders (each returns {html, end}) ----------
function hook(v, t0) {
  const words = v.hook.split(' ');
  let w = '', em = false;
  words.forEach((x, i) => {
    const open = x.startsWith('*'), close = x.replace(/[.,!?]$/, '').endsWith('*');
    if (open) em = true;
    const txt = esc(x.replace(/\*/g, ''));
    w += `<span style="display:inline-block;margin-right:.24em"${at(t0 + 0.15 + i * 0.09, { fx: 'up', d: 0.4 })}>${em ? `<em>${txt}</em>` : txt}</span>`;
    if (close) em = false;
  });
  const end = t0 + 3.2;
  return { end, html: `<div class="sc" style="background:${C.navy}"${at(t0, { b: end, d: 0.01 })}>
  <div style="position:absolute;inset:0;background:radial-gradient(circle at 80% 20%,rgba(201,162,74,.22),transparent 55%)"></div>
  <div style="position:absolute;left:80px;right:80px;top:520px">
   <div class="kick" style="color:${C.gold}"${at(t0, { fx: 'fade' })}><span style="width:18px;height:18px;border-radius:50%;background:${C.red}"></span>Live demo · ${esc(v.cat)}</div>
   <div style="margin-top:46px;font-size:104px;line-height:1.02;font-weight:700;letter-spacing:-.035em;color:#fff">${w}</div>
   <div style="margin-top:50px;font-size:38px;color:rgba(255,255,255,.7)"${at(t0 + 1.4, { fx: 'up' })}>${esc(v.sub)}</div>
  </div></div>` };
}
function problem(v, t0) {
  const end = t0 + 3.6;
  const items = v.problem.map((p, i) => `<div style="display:flex;gap:26px;align-items:flex-start;margin-top:40px"${at(t0 + 0.5 + i * 0.7, { fx: 'left' })}>
    <span style="flex:none;width:64px;height:64px;border-radius:18px;background:#FBE3E3;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700;color:${C.red}">✕</span>
    <span style="font-size:48px;line-height:1.2;font-weight:600">${esc(p)}</span></div>`).join('');
  return { end, html: `<div class="sc" style="background:${C.paper}"${at(t0, { b: end })}>
   <div style="position:absolute;left:90px;right:90px;top:520px">
    <div class="kick" style="color:${C.grey}"${at(t0 + 0.1)}>Without automation</div>${items}</div></div>` };
}
function result(v, t0) {
  const end = t0 + 4;
  const rows = v.result.map(([b, a], i) => `<div style="display:flex;gap:20px;margin-top:28px"${at(t0 + 0.5 + i * 0.6, { fx: 'up' })}>
   <div style="flex:1;background:#fff;border-radius:24px;padding:28px 30px;font-size:34px;line-height:1.25;color:${C.grey}"><div style="font-size:22px;font-weight:700;letter-spacing:.1em;color:${C.red};margin-bottom:10px">BEFORE</div>${esc(b)}</div>
   <div style="flex:1;background:${C.navy};border-radius:24px;padding:28px 30px;font-size:34px;line-height:1.25;color:#fff;font-weight:600"><div style="font-size:22px;font-weight:700;letter-spacing:.1em;color:${C.gold};margin-bottom:10px">AFTER</div>${esc(a)}</div></div>`).join('');
  return { end, html: `<div class="sc" style="background:${C.paper}"${at(t0, { b: end })}>
   <div style="position:absolute;left:70px;right:70px;top:400px">
    <div style="font-size:76px;font-weight:700;letter-spacing:-.03em"${at(t0 + 0.1, { fx: 'up' })}>What <em>changes</em></div>${rows}</div></div>` };
}
function cta(v, t0) {
  const end = t0 + 4.6;
  return { end, html: `<div class="sc" style="background:${C.navy}"${at(t0, { b: end + 1 })}>
   <div style="position:absolute;inset:0;background:radial-gradient(circle at 20% 80%,rgba(201,162,74,.2),transparent 55%)"></div>
   <div style="position:absolute;left:80px;right:80px;top:430px;color:#fff">
    <img src="${LOGO_W}" style="height:110px"${at(t0, { fx: 'fade' })}>
    <div style="margin-top:80px;font-size:92px;line-height:1.03;font-weight:700;letter-spacing:-.035em"${at(t0 + 0.2, { fx: 'up' })}>Want this in <em>your</em> business?</div>
    <div style="margin-top:60px;display:inline-block;background:${C.gold};color:${C.navy};font-size:44px;font-weight:700;padding:30px 46px;border-radius:20px"${at(t0 + 0.8, { fx: 'pop' })}>Book a free 30-minute call →</div>
    <div style="margin-top:30px;font-size:40px;font-weight:600"${at(t0 + 1.1, { fx: 'up' })}>akouetepartners.com</div>
    <div style="margin-top:70px;padding-top:40px;border-top:2px solid rgba(255,255,255,.2);font-size:36px;line-height:1.35;color:rgba(255,255,255,.8)"${at(t0 + 1.6, { fx: 'up' })}>Comment <b style="color:${C.gold}">GUIDE</b> and get our free checklist:<br>25 tasks to automate first</div>
    <div style="margin-top:44px;font-family:Serif;font-style:italic;font-size:38px;color:${C.gold}"${at(t0 + 2, { fx: 'fade' })}>Practical Solutions for Businesses</div>
   </div></div>` };
}

// Demo frame: step captions on top, the app in the middle, the tool chain at the bottom
function demoFrame(v, t0, inner) {
  const steps = inner.steps.map((s, i) => {
    const b = i < inner.steps.length - 1 ? inner.steps[i + 1].t - 0.35 : null;
    return `<div style="position:absolute;left:0;right:0;top:0"${at(s.t, { fx: 'up', b, d: 0.35 })}><div style="font-size:26px;font-weight:700;letter-spacing:.12em;color:${C.gold}">STEP ${i + 1} OF ${inner.steps.length}</div><div style="margin-top:12px;font-size:52px;line-height:1.1;font-weight:700;letter-spacing:-.02em">${esc(s.x)}</div></div>`;
  }).join('');
  const tools = v.tools.map((x, i) => `${i ? `<span style="color:${C.grey};font-size:30px">→</span>` : ''}<span style="padding:14px 22px;border-radius:16px;background:#fff;font-size:26px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.06)">${esc(x)}</span>`).join('');
  return { end: inner.end, html: `<div class="sc" style="background:${C.bg}"${at(t0, { b: inner.end })}>
   <div style="position:absolute;left:80px;right:80px;top:150px;height:220px">${steps}</div>
   ${inner.html}
   <div style="position:absolute;left:70px;right:70px;top:1408px;display:flex;align-items:center;gap:14px;flex-wrap:wrap"${at(t0 + 0.5)}>${tools}</div>
   <div style="position:absolute;right:70px;top:96px;font-size:22px;font-weight:600;color:${C.grey}">Illustrative demo · sample data</div>
   <div style="position:absolute;left:80px;top:90px;display:flex;align-items:center;gap:12px;font-size:24px;font-weight:700;letter-spacing:.12em;color:${C.red}"><span style="width:16px;height:16px;border-radius:50%;background:${C.red}"${at(t0, { fx: 'blink' })}></span>LIVE</div>
  </div>` };
}
const winBar = (title, ico) => `<div class="bar"><span class="dots"><i style="background:#F26B5E"></i><i style="background:#F5BE4F"></i><i style="background:#61C454"></i></span>${ico ? svg(ico, 30, C.grey) : ''}<span>${esc(title)}</span></div>`;

function chat(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = []; let body = '';
  for (const m of d.msgs) {
    if (m.step) steps.push({ t: m.f === 'a' ? t + 0.6 : t, x: m.step });
    if (m.f === 'n') { body += `<div style="align-self:center;max-width:90%;text-align:center;background:#FFF3D6;color:#7A5A12;font-size:24px;font-weight:600;padding:12px 22px;border-radius:14px"${at(t, { fx: 'pop' })}>${esc(m.x)}</div>`; t += 1.4; continue; }
    const me = m.f === 'a';
    const card = m.card ? `<div style="margin-top:14px;background:#fff;border-radius:14px;padding:16px 20px;border:2px solid ${C.line}">${m.card.title ? `<div style="font-weight:700;margin-bottom:8px">${esc(m.card.title)}</div>` : ''}${(m.card.rows || []).map(([k, x]) => `<div style="display:flex;justify-content:space-between;gap:20px;font-size:25px;padding:4px 0"><span style="color:${C.grey}">${esc(k)}</span><b>${esc(x)}</b></div>`).join('')}${(m.card.btns || []).map((x, i) => `<div style="margin-top:10px;text-align:center;padding:12px;border-radius:12px;font-weight:700;font-size:25px;${i === m.card.pick ? `background:${C.green};color:#fff` : `border:2px solid ${C.green};color:${C.green}`}">${esc(x)}</div>`).join('')}</div>` : '';
    if (me) {
      body += `<div style="position:relative;align-self:flex-end;max-width:78%">
        <div style="position:absolute;right:0;top:0;background:#D9FDD3;padding:20px 26px;border-radius:22px 22px 6px 22px"${at(t, { b: t + 0.9, fx: 'dots' })} class="typing"><i></i><i></i><i></i></div>
        <div style="background:#D9FDD3;padding:18px 24px;border-radius:22px 22px 6px 22px;font-size:29px;line-height:1.32"${at(t + 0.9, { fx: 'up', d: 0.3 })}>${esc(m.x)}${card}<div style="text-align:right;font-size:19px;color:${C.grey};margin-top:6px">${esc(m.time || '')} ✓✓ · AI</div></div></div>`;
      t += 0.9 + Math.min(3, 1.3 + m.x.length * 0.018) + (m.card ? 1 : 0);
    } else {
      body += `<div style="align-self:flex-start;max-width:78%;background:#fff;padding:18px 24px;border-radius:22px 22px 22px 6px;font-size:29px;line-height:1.32"${at(t, { fx: 'up', d: 0.3 })}>${esc(m.x)}<div style="text-align:right;font-size:19px;color:${C.grey};margin-top:6px">${esc(m.time || '')}</div></div>`;
      t += Math.min(2.4, 1 + m.x.length * 0.02);
    }
  }
  const end = t + 1.2;
  const html = `<div class="win" style="background:#EFE7DE"${at(t0 + 0.1, { fx: 'up' })}>
    <div style="height:110px;background:#0F5C4F;display:flex;align-items:center;gap:20px;padding:0 30px;color:#fff">
     <div style="width:66px;height:66px;border-radius:50%;background:#fff;color:#0F5C4F;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:28px">${esc(d.initials)}</div>
     <div><div style="font-size:31px;font-weight:700">${esc(d.name)}</div><div style="font-size:22px;opacity:.85">${esc(d.sub)}</div></div>
     <div style="margin-left:auto">${svg(d.icon || 'chat', 36)}</div></div>
    <div style="display:flex;flex-direction:column;gap:18px;padding:26px 28px">${body}</div></div>`;
  return { end, steps, html };
}

function flow(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = []; let nodes = '';
  const gap = Math.min(2.9, 13.5 / d.nodes.length);
  d.nodes.forEach((n, i) => {
    steps.push({ t, x: n.step || n.title });
    nodes += `<div style="position:relative;display:flex;gap:26px;align-items:flex-start;background:#fff;border-radius:26px;padding:26px 28px;box-shadow:0 10px 30px rgba(20,28,51,.08)"${at(t, { fx: 'up' })}>
      <div style="flex:none;width:84px;height:84px;border-radius:22px;background:${C.navy};display:flex;align-items:center;justify-content:center">${svg(n.icon, 44)}</div>
      <div style="flex:1;min-width:0"><div style="font-size:24px;font-weight:700;color:${C.grey};letter-spacing:.08em">${esc(n.app.toUpperCase())}</div>
       <div style="font-size:34px;font-weight:700;margin-top:4px">${esc(n.title)}</div>
       <div style="font-size:27px;line-height:1.3;color:${C.grey};margin-top:8px;min-height:36px">${typed(t + 0.5, n.detail, 1)}</div></div>
      <span class="pill g" style="position:absolute;right:26px;top:24px"${at(t + 1.6, { fx: 'pop' })}>✓ Done</span></div>`;
    if (i < d.nodes.length - 1) nodes += `<div style="height:34px;margin-left:70px;width:4px;background:${C.line};position:relative"><div style="position:absolute;inset:0;background:${C.gold};transform-origin:top"${at(t + 1.8, { fx: 'growY', d: 0.6 })}></div></div>`;
    t += gap;
  });
  const end = t + 1.4;
  return { end, steps, html: `<div style="position:absolute;left:70px;right:70px;top:390px">${d.trigger ? `<div style="display:inline-flex;align-items:center;gap:12px;background:${C.gold};color:${C.navy};font-size:26px;font-weight:700;padding:12px 22px;border-radius:14px;margin-bottom:22px"${at(t0 + 0.3, { fx: 'pop' })}>${svg('bell', 28, C.navy)} ${esc(d.trigger)}</div>` : ''}${nodes}</div>` };
}

function cell(c, a) {
  if (c && typeof c === 'object') {
    if (c.pill) return `<span class="pill ${c.c || 'n'}"${at(a, { fx: 'pop' })}>${esc(c.pill)}</span>`;
    if (c.bar != null) return `<div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:16px;background:#EEF0F4;border-radius:8px;overflow:hidden"><div style="height:100%;background:${c.bar >= 75 ? C.green : c.bar >= 55 ? C.amber : C.red};border-radius:8px" data-w="${c.bar}"${at(a, { fx: 'grow', d: 0.8 })}></div></div><b style="font-size:24px;width:44px"${at(a + 0.3)}>${c.bar}</b></div>`;
  }
  return typed(a, String(c), 0.5);
}
function sheet(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = [];
  const cols = d.cols; const wts = d.w || cols.map(() => 1);
  const grid = wts.map(x => x + 'fr').join(' ');
  let docs = '';
  if (d.docs) {
    docs = `<div style="display:flex;gap:16px;padding:22px 26px;border-bottom:2px solid ${C.line};background:#FAFAFB">` + d.docs.map((x, i) => `<div style="position:relative;flex:1;height:150px;background:#fff;border:2px solid ${C.line};border-radius:12px;padding:14px;overflow:hidden"${at(t0 + 0.4 + i * 0.25, { fx: 'up' })}>
      <div style="display:flex;align-items:center;gap:8px;font-size:19px;font-weight:700">${svg(d.docIcon || 'file', 24, C.red)}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x)}</span></div>
      ${[80, 60, 90, 50, 70].map(w => `<div style="height:9px;width:${w}%;background:#EEF0F4;border-radius:5px;margin-top:11px"></div>`).join('')}
      <div style="position:absolute;left:0;right:0;height:5px;background:${C.gold};box-shadow:0 0 18px ${C.gold}" data-y0="10" data-y1="140"${at(t + 0.2 + i * 1.5, { fx: 'scan', d: 1.1, b: t + 1.4 + i * 1.5 })}></div>
      <div style="position:absolute;inset:0;background:rgba(47,143,91,.12);display:flex;align-items:flex-end;justify-content:flex-end;padding:10px"${at(t + 1.3 + i * 1.5, { fx: 'fade' })}>${svg('check', 30, C.green, 3)}</div></div>`).join('') + `</div>`;
  }
  const head = `<div style="display:grid;grid-template-columns:${grid};gap:14px;padding:16px 26px;background:#F4F6F9;font-size:21px;font-weight:700;color:${C.grey};letter-spacing:.04em;text-transform:uppercase">${cols.map(c => `<div>${esc(c)}</div>`).join('')}</div>`;
  const rowAt = i => d.preset ? t0 + 0.5 : (d.docs ? t + 1.3 + i * 1.5 : t + 0.4 + i * (d.rowGap || 1.2));
  const last = rowAt(d.rows.length - 1);
  let tc = last + 1.2; const sched = {};
  (d.changes || []).forEach(ch => { (sched[ch.row + ':' + ch.col] = sched[ch.row + ':' + ch.col] || []).push([tc, ch.val]); tc += 1.1; });
  let rows = '';
  d.rows.forEach((r, i) => {
    const a = rowAt(i);
    rows += `<div style="display:grid;grid-template-columns:${grid};gap:14px;padding:18px 26px;border-bottom:2px solid ${C.line};font-size:25px;align-items:center;position:relative"${at(a, { fx: 'left' })}>${r.map((c, j) => {
      const seq = [[a + 0.15, c], ...(sched[i + ':' + j] || [])];
      const inner = seq.map(([ta, val], k) => { const tb = k < seq.length - 1 ? seq[k + 1][0] - 0.35 : null; const el = cell(val, ta); return k === 0 && !tb ? el : `<span style="${k ? 'position:absolute;left:0;top:0' : ''}"${k ? at(ta, { b: tb, fx: 'pop' }) : (tb ? at(0, { b: tb, d: 0.01 }) : '')}>${el}</span>`; }).join('');
      return `<div style="position:relative;min-width:0;white-space:nowrap;overflow:visible">${inner}</div>`; }).join('')}</div>`;
  });
  let toast = '';
  (d.toasts || []).forEach(x => {
    const a = (x.t != null ? t0 + x.t : tc + 0.2);
    toast += `<div style="position:absolute;left:100px;right:100px;top:${x.top || 1180}px;background:${C.navy};color:#fff;border-radius:20px;padding:22px 28px;font-size:28px;font-weight:600;display:flex;gap:16px;align-items:center;box-shadow:0 20px 40px rgba(0,0,0,.25)"${at(a, { fx: 'up' })}>${svg(x.icon || 'bell', 34, C.gold)}${esc(x.x)}</div>`;
    if (x.t == null) tc += 1.6;
  });
  (d.steps || []).forEach(s => steps.push({ t: t0 + s.t, x: s.x }));
  const end = Math.max(tc, last) + 1.8;
  return { end, steps, html: `<div class="win"${at(t0 + 0.1, { fx: 'up' })}>${winBar(d.file, d.ico || 'sheet')}${docs}${head}${rows}</div>${toast}` };
}

function inbox(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = [];
  let list = '';
  d.mails.forEach((m, i) => {
    const a = t + i * 0.5, lab = t + d.mails.length * 0.5 + 0.6 + i * 0.55;
    list += `<div style="display:flex;gap:18px;align-items:center;padding:20px 26px;border-bottom:2px solid ${C.line}"${at(a, { fx: 'left' })}>
      <div style="flex:none;width:58px;height:58px;border-radius:50%;background:${m.c || C.navy};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:24px">${esc(m.from[0])}</div>
      <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;font-size:26px;font-weight:700"><span>${esc(m.from)}</span><span style="font-size:21px;color:${C.grey};font-weight:500">${esc(m.time)}</span></div>
      <div style="font-size:24px;color:${C.grey};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px">${esc(m.subj)}</div>
      <div style="margin-top:8px"><span class="pill ${m.lc}"${at(lab, { fx: 'pop' })}>${esc(m.label)}</span></div></div></div>`;
  });
  steps.push({ t, x: d.steps[0] });
  const tl = t + d.mails.length * 0.5 + 0.6; steps.push({ t: tl, x: d.steps[1] });
  const tr = tl + d.mails.length * 0.55 + 0.8; steps.push({ t: tr, x: d.steps[2] });
  const draft = `<div style="position:absolute;left:0;right:0;bottom:0;height:360px;background:#FAFAFB;border-top:3px solid ${C.gold};padding:26px 30px"${at(tr, { fx: 'up' })}>
    <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:26px">Draft reply · ${esc(d.draftTo)}</b><span class="pill y">AI draft · review</span></div>
    <div style="margin-top:16px;font-size:26px;line-height:1.42;white-space:pre-wrap">${typed(tr + 0.5, d.draft, 4.2)}</div>
    <div style="position:absolute;right:30px;bottom:24px;background:${C.blue};color:#fff;font-size:26px;font-weight:700;padding:14px 30px;border-radius:12px"${at(tr + 5, { fx: 'pop' })}>Send ✓</div></div>`;
  const end = tr + 6.6;
  return { end, steps, html: `<div class="win"${at(t0 + 0.1, { fx: 'up' })}>${winBar(d.app, 'mail')}${list}${draft}</div>` };
}

function dashboard(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = [];
  const notif = `<div style="position:absolute;left:110px;right:110px;top:390px;background:#fff;border-radius:24px;padding:22px 26px;display:flex;gap:18px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.15);z-index:3"${at(t, { fx: 'down', b: t + 2.2 })}>
     <div style="width:66px;height:66px;border-radius:16px;background:${C.navy};display:flex;align-items:center;justify-content:center">${svg('bell', 34, C.gold)}</div>
     <div><div style="font-size:22px;color:${C.grey};font-weight:600">${esc(d.notifApp)} · now</div><div style="font-size:28px;font-weight:700">${esc(d.notif)}</div></div></div>`;
  steps.push({ t, x: d.steps[0] });
  const tk = t + 2.2; steps.push({ t: tk, x: d.steps[1] });
  const tiles = d.tiles.map((k, i) => `<div style="background:#F6F7FA;border-radius:20px;padding:22px 24px"${at(tk + i * 0.3, { fx: 'up' })}>
     <div style="font-size:22px;color:${C.grey};font-weight:600">${esc(k.l)}</div>
     <div style="font-size:52px;font-weight:700;letter-spacing:-.02em;margin-top:6px"><span data-to="${k.v}" data-pre="${esc(k.pre || '')}" data-suf="${esc(k.suf || '')}" data-dec="${k.dec || 0}"${at(tk + i * 0.3, { fx: 'count', d: 1.3 })}></span></div>
     ${k.delta ? `<div style="font-size:22px;font-weight:700;color:${k.delta[0] === '-' ? C.red : C.green}"${at(tk + 1.4 + i * 0.3)}>${esc(k.delta)}</div>` : ''}</div>`).join('');
  const tb = tk + 2.2; steps.push({ t: tb, x: d.steps[2] });
  const max = Math.max(...d.bars.map(x => x.v));
  const bars = d.bars.map((x, i) => `<div style="display:flex;align-items:center;gap:16px;margin-top:14px"${at(tb + i * 0.25)}>
     <div style="width:230px;font-size:24px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.l)}</div>
     <div style="flex:1;height:30px;background:#F1F2F5;border-radius:8px;overflow:hidden"><div style="height:100%;background:${x.c || C.navy};border-radius:8px" data-w="${(x.v / max * 100).toFixed(1)}"${at(tb + i * 0.25, { fx: 'grow', d: 0.9 })}></div></div>
     <div style="width:110px;text-align:right;font-size:24px;font-weight:700">${esc(x.lab || x.v)}</div></div>`).join('');
  const ti = tb + 0.25 * d.bars.length + 1.2;
  const insight = `<div style="margin-top:24px;background:#FFF7E6;border-left:6px solid ${C.gold};border-radius:12px;padding:20px 24px;font-size:26px;line-height:1.38"${at(ti, { fx: 'up' })}><b style="color:#8A6514">AI summary · </b>${typed(ti + 0.3, d.insight, 3)}</div>`;
  const end = ti + 4.6;
  return { end, steps, html: `${notif}<div class="win"${at(t0 + 0.1, { fx: 'up' })}>${winBar(d.title, 'sheet')}
    <div style="padding:26px 28px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${tiles}</div>
    <div style="margin-top:24px;font-size:24px;font-weight:700;color:${C.grey};letter-spacing:.06em">${esc(d.barsTitle.toUpperCase())}</div>${bars}${insight}</div></div>` };
}

function doc(v, t0) {
  const d = v.demo; const t = t0 + 0.8; const steps = [{ t, x: d.steps[0] }];
  let n = 0; const hlTimes = [];
  const paras = d.paras.map(p => `<p style="margin-bottom:16px">${esc(p).replace(/\[\[(.+?)\]\]/g, (_, s) => { const a = t + 1.2 + n * 1.25; hlTimes.push(a); const c = d.hl[n++].c; return `<span style="border-radius:5px;padding:0 3px" data-hc="${c}"${at(a, { fx: 'hl', d: 0.4 })}>${s}</span>`; })}</p>`).join('');
  const tf = t + 1.2; steps.push({ t: tf, x: d.steps[1] });
  const finds = d.hl.map((h, i) => `<div style="display:flex;gap:16px;align-items:flex-start;padding:14px 0;border-bottom:2px solid ${C.line}"${at(hlTimes[i] + 0.2, { fx: 'left' })}>
     <span class="pill ${h.c === 'r' ? 'r' : h.c === 'y' ? 'y' : 'g'}" style="flex:none">${h.c === 'r' ? '⚠ Risk' : h.c === 'y' ? '! Check' : '✓ OK'}</span><span style="font-size:26px;line-height:1.3">${esc(h.x)}</span></div>`).join('');
  const ts = hlTimes[hlTimes.length - 1] + 1.6; steps.push({ t: ts, x: d.steps[2] });
  const out = `<div style="position:absolute;left:100px;right:100px;top:1190px;background:${C.navy};color:#fff;border-radius:20px;padding:22px 28px;font-size:28px;font-weight:600;display:flex;gap:16px;align-items:center;box-shadow:0 20px 40px rgba(0,0,0,.25);z-index:3"${at(ts, { fx: 'up' })}>${svg(d.outIcon || 'mail', 34, C.gold)}${esc(d.out)}</div>`;
  const end = ts + 3;
  return { end, steps, html: `<div class="win"${at(t0 + 0.1, { fx: 'up' })}>${winBar(d.file, 'file')}
   <div style="position:relative;padding:26px 34px;height:470px;overflow:hidden;font-family:Georgia,serif;font-size:24px;line-height:1.5;color:#2A2C33;border-bottom:2px solid ${C.line}">
    <div style="font-family:Sans;font-weight:700;font-size:28px;margin-bottom:14px">${esc(d.title)}</div>${paras}
    <div style="position:absolute;left:0;right:0;height:5px;background:${C.gold};box-shadow:0 0 20px ${C.gold}" data-y0="60" data-y1="460"${at(t + 0.6, { fx: 'scan', d: hlTimes[hlTimes.length - 1] - t, b: hlTimes[hlTimes.length - 1] + 0.6 })}></div></div>
   <div style="padding:18px 34px"><div style="font-size:22px;font-weight:700;color:${C.grey};letter-spacing:.08em"${at(tf)}>AI FINDINGS</div>${finds}</div></div>${out}` };
}

function form(v, t0) {
  const d = v.demo; let t = t0 + 0.8; const steps = [{ t, x: d.steps[0] }];
  const fields = d.fields.map(([k, x], i) => { const a = t + 0.3 + i * 0.6; return `<div style="display:flex;justify-content:space-between;gap:18px;padding:14px 0;border-bottom:2px solid ${C.line};font-size:25px"><span style="color:${C.grey}">${esc(k)}</span><b style="text-align:right">${typed(a, x, 0.45)}</b></div>`; }).join('');
  const tc = t + 0.3 + d.fields.length * 0.6 + 0.6; steps.push({ t: tc, x: d.steps[1] });
  const checks = d.checks.map(([c, x], i) => `<div style="display:flex;gap:14px;align-items:center;padding:10px 0;font-size:25px"${at(tc + 0.3 + i * 0.55, { fx: 'left' })}><span class="pill ${c}" style="flex:none;min-width:58px;text-align:center">${c === 'g' ? '✓' : c === 'r' ? '✕' : '!'}</span>${esc(x)}</div>`).join('');
  const to = tc + 0.3 + d.checks.length * 0.55 + 0.7; steps.push({ t: to, x: d.steps[2] });
  const o = d.out;
  const lines = (o.lines || []).map(([k, x], i) => `<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:25px"${at(to + 0.4 + i * 0.35)}><span>${esc(k)}</span><b>${esc(x)}</b></div>`).join('');
  const outCard = `<div style="position:absolute;left:0;right:0;bottom:0;background:#FAFAFB;border-top:3px solid ${C.gold};padding:24px 30px"${at(to, { fx: 'up' })}>
    <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:28px">${esc(o.title)}</b>${o.badge ? `<span class="pill ${o.bc || 'g'}"${at(to + 1.6, { fx: 'pop' })}>${esc(o.badge)}</span>` : ''}</div>
    ${o.score != null ? `<div style="display:flex;align-items:center;gap:20px;margin-top:18px"><div style="font-size:72px;font-weight:700"><span data-to="${o.score}"${at(to + 0.3, { fx: 'count', d: 1.2 })}></span><span style="font-size:32px;color:${C.grey}">/100</span></div><div style="flex:1;height:26px;background:#EEF0F4;border-radius:13px;overflow:hidden"><div style="height:100%;background:${C.green}" data-w="${o.score}"${at(to + 0.3, { fx: 'grow', d: 1.2 })}></div></div></div>` : ''}
    ${lines}${o.total ? `<div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:12px;border-top:2px solid ${C.ink};font-size:30px;font-weight:700"${at(to + 0.5 + (o.lines || []).length * 0.35)}><span>${esc(o.total[0])}</span><span>${esc(o.total[1])}</span></div>` : ''}
    ${o.note ? `<div style="margin-top:12px;font-size:23px;color:${C.grey}"${at(to + 1.8)}>${esc(o.note)}</div>` : ''}</div>`;
  const end = to + 4;
  return { end, steps, html: `<div class="win"${at(t0 + 0.1, { fx: 'up' })}>${winBar(d.file, d.ico || 'form')}
    <div style="padding:16px 30px">${fields}</div><div style="padding:6px 30px"><div style="font-size:22px;font-weight:700;color:${C.grey};letter-spacing:.08em"${at(tc)}>AI CHECKS</div>${checks}</div>${outCard}</div>` };
}

const BUILD = { chat, flow, sheet, inbox, dashboard, doc, form };

function page(v) {
  let s = hook(v, 0); let html = s.html;
  s = problem(v, s.end); html += s.html;
  const inner = BUILD[v.demo.type](v, s.end);
  s = demoFrame(v, s.end, inner); html += s.html;
  s = result(v, s.end); html += s.html;
  s = cta(v, s.end); html += s.html;
  const T = s.end;
  const prog = `<div style="position:absolute;left:0;top:0;height:8px;background:${C.gold};z-index:9" id="prog"></div>`;
  return { T, html: `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}
  .typing i{display:inline-block;width:13px;height:13px;border-radius:50%;background:#6F8A78;margin:0 4px}</style></head><body>${html}${prog}
  <script>(()=>{
  const T=${T.toFixed(2)};
  const E=[...document.querySelectorAll('[data-a]')].map(el=>({el,a:+el.dataset.a,b:el.dataset.b?+el.dataset.b:1e9,fx:el.dataset.fx||'fade',d:+(el.dataset.d||0.45),text:el.dataset.text||'',to:+(el.dataset.to||0)}));
  const cl=x=>Math.max(0,Math.min(1,x)), ez=x=>1-Math.pow(1-cl(x),3);
  window.seek=t=>{
   for(const e of E){const s=e.el.style;
    if(e.fx==='hl'){s.visibility='visible';const c={r:'rgba(214,69,69,',y:'rgba(217,144,47,',g:'rgba(47,143,91,'}[e.el.dataset.hc];s.background=c+(0.28*ez((t-e.a)/e.d))+')';continue}
    if(t<e.a||t>e.b+0.35){s.visibility='hidden';s.opacity=0;continue}
    s.visibility='visible';const p=ez((t-e.a)/e.d), q=e.b<1e8?cl((e.b+0.35-t)/0.35):1, o=Math.min(p,q);
    switch(e.fx){
     case 'up':s.opacity=o;s.transform='translateY('+((1-p)*40)+'px)';break;
     case 'down':s.opacity=o;s.transform='translateY('+((1-p)*-60)+'px)';break;
     case 'left':s.opacity=o;s.transform='translateX('+((1-p)*-50)+'px)';break;
     case 'pop':s.opacity=o;s.transform='scale('+(0.7+0.3*p+0.08*Math.sin(p*Math.PI))+')';break;
     case 'type':{s.opacity=q;const n=Math.round(e.text.length*cl((t-e.a)/e.d));e.el.textContent=e.text.slice(0,n);break}
     case 'count':{s.opacity=q;const dec=+(e.el.dataset.dec||0);const x=e.to*p;e.el.textContent=(e.el.dataset.pre||'')+x.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+(e.el.dataset.suf||'');break}
     case 'grow':s.opacity=q;s.width=(+e.el.dataset.w*p)+'%';break;
     case 'growY':s.transform='scaleY('+p+')';break;
     case 'scan':{s.opacity=q;const y0=+e.el.dataset.y0,y1=+e.el.dataset.y1;const k=cl((t-e.a)/e.d);s.top=(y0+(y1-y0)*(k<1?k:1))+'px';break}
     case 'hl':{const c={r:'rgba(214,69,69,',y:'rgba(217,144,47,',g:'rgba(47,143,91,'}[e.el.dataset.hc];s.background=c+(0.28*p)+')';break}
     case 'blink':s.opacity=0.35+0.65*Math.abs(Math.sin(t*3));break;
     case 'dots':{s.opacity=q;[...e.el.children].forEach((d,i)=>d.style.opacity=0.3+0.7*Math.abs(Math.sin(t*5-i*0.8)));break}
     default:s.opacity=o;
    }}
   document.getElementById('prog').style.width=(100*t/T)+'%';
  };
  window.seek(0);})();
  </script></body></html>` };
}

async function renderOne(browser, v) {
  const { T, html } = page(v);
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const file = path.join(OUT, `${v.id}-${v.slug}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  const N = Math.round(T * FPS);
  for (let f = 0; f < N; f++) {
    await pg.evaluate(x => window.seek(x), f / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 88 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done;
  // poster frame from the middle of the demo
  await pg.evaluate(x => window.seek(x), 13);
  await pg.screenshot({ path: path.join(OUT, 'posters', `${v.id}.jpg`), type: 'jpeg', quality: 80 });
  await pg.close();
  console.log(v.id, T.toFixed(1) + 's');
}

async function preview() {
  const browser = await chromium.launch(); const pg = await browser.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('PAGE ERROR', e.message));
  const list = DEMOS.filter(v => !ONLY.length || ONLY.includes(v.id));
  fs.mkdirSync(OUT, { recursive: true });
  for (const v of list) {
    const { T, html } = page(v); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
    const ts = (process.env.TIMES || '1.5,5,9,13,17,21,25').split(',').map(Number).filter(x => x < T).concat([T - 2.5]);
    for (const t of ts) { await pg.evaluate(x => window.seek(x), t); await pg.screenshot({ path: path.join(OUT, `${v.id}-${t.toFixed(1)}.jpg`), type: 'jpeg', quality: 70 }); }
    console.log(v.id, 'T=' + T.toFixed(1), ts.join(' '));
  }
  await browser.close();
}
if (process.env.PREVIEW) { preview(); } else (async () => {
  fs.mkdirSync(path.join(OUT, 'posters'), { recursive: true });
  const list = DEMOS.filter(v => !ONLY.length || ONLY.includes(v.id));
  const browser = await chromium.launch();
  const queue = [...list]; const workers = [];
  for (let w = 0; w < 3; w++) workers.push((async () => { while (queue.length) await renderOne(browser, queue.shift()); })());
  await Promise.all(workers);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
