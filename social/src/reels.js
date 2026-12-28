// Voice-over use-case reels (1080x1920): phone demo, floating stickers, step titles,
// karaoke captions synced to a text-to-speech voice-over, strong "Comment KEYWORD" CTA.
// Usage: node social/src/reels.js <outDir> <voicesDir> [id,id,...]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const OUT = path.resolve(process.argv[2] || 'social/out-reels');
const VOICES = path.resolve(process.argv[3] || 'voices');
const ONLY = (process.argv[4] || '').split(',').filter(Boolean);
const FPS = 25, W = 1080, H = 1920;
const VOICE = { f: 'af_heart', m: 'am_michael' };
const FONTS = path.join(__dirname, '../../public/fonts');
const b64 = f => fs.readFileSync(f).toString('base64');
const LOGO = 'data:image/png;base64,' + b64(path.join(__dirname, 'logo-horizontal.png'));
const LOGO_W = 'data:image/png;base64,' + b64(path.join(__dirname, 'logo-horizontal-white.png'));
const C = { navy: '#141C33', gold: '#C9A24A', mark: '#F3DE9E', ink: '#15171C', grey: '#6B7080', wa: '#075E54', waBg: '#ECE5DD', out: '#DCF8C6', line: '#E6E8EC', red: '#D64545', green: '#25A35A', blue: '#2F6FD6' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const mark = s => esc(s).replace(/\*(.+?)\*/g, '<span class="mk">$1</span>');
const ff = (w, wt) => `@font-face{font-family:Sans;font-weight:${wt};src:url(data:font/woff2;base64,${b64(path.join(FONTS, `instrument-sans-${w}-${wt}-normal.woff2`))})}`;
const FONTCSS = [400, 500, 600, 700].map(x => ff('latin', x)).join('');
const at = (a, o = {}) => ` data-a="${(+a).toFixed(3)}"${o.b != null ? ` data-b="${(+o.b).toFixed(3)}"` : ''}${o.fx ? ` data-fx="${o.fx}"` : ''}${o.d ? ` data-d="${o.d}"` : ''}`;
const typed = (a, text, d) => `<span${at(a, { fx: 'type', d: d || Math.max(0.35, text.length * 0.03) })} data-text="${esc(text)}"></span>`;

// ---------- voice-over ----------
function ttsBatch(list) {
  const jobs = [];
  list.forEach(v => v.beats.forEach((b, i) => jobs.push({ text: b.say, voice: VOICE[v.voice], speed: 1.04, file: path.join(OUT, 'work', v.id, `b${i}-${v.voice}.wav`) })));
  jobs.forEach(j => fs.mkdirSync(path.dirname(j.file), { recursive: true }));
  execFileSync('python3', ['-I', path.join(__dirname, 'tts_kokoro.py'), VOICES], { input: JSON.stringify(jobs), stdio: ['pipe', 'inherit', 'inherit'] });
}
function tts(text, voice, file) {
  return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString();
}
function wordTimes(say, start, dur) {
  const words = say.split(/\s+/).filter(Boolean);
  const wt = words.map(w => w.replace(/[^\w']/g, '').length + 2 + (/[,;:]$/.test(w) ? 4 : 0) + (/[.?!]$/.test(w) ? 7 : 0));
  const tot = wt.reduce((a, b) => a + b, 0), s0 = start + 0.08, span = dur - 0.25;
  let acc = 0;
  return words.map((w, i) => { const a = s0 + span * acc / tot; acc += wt[i]; return { w, a, b: s0 + span * acc / tot }; });
}

// ---------- page ----------
const CSS = `${FONTCSS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Sans,'Noto Color Emoji',sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased;background:#fff}
[data-a]{visibility:hidden}
.mk{background:linear-gradient(transparent 12%,${C.mark} 12%,${C.mark} 92%,transparent 92%);padding:0 .12em;border-radius:8px}
.phone{position:absolute;left:255px;top:420px;width:570px;height:1100px;border-radius:78px;background:#111;padding:16px;box-shadow:0 40px 90px rgba(20,28,51,.28),inset 0 0 0 3px #333}
.screen{position:relative;width:100%;height:100%;border-radius:64px;overflow:hidden;background:#fff}
.notch{position:absolute;left:50%;top:14px;width:150px;height:40px;margin-left:-75px;border-radius:22px;background:#111;z-index:20}
.status{height:62px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 44px 6px;font-size:21px;font-weight:700}
.feedin{position:relative}
.layer{position:absolute;left:0;right:0;top:0;bottom:0;background:#fff}
.stk{position:absolute;background:#fff;border-radius:26px;padding:16px 20px;box-shadow:0 14px 34px rgba(20,28,51,.16);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:30;min-width:130px}
.stk .e{font-size:54px;line-height:1}
.stk .l{font-size:22px;font-weight:700;text-align:center;line-height:1.15;max-width:170px}
.bub{max-width:82%;padding:12px 16px;border-radius:16px;font-size:20px;line-height:1.32;box-shadow:0 1px 1px rgba(0,0,0,.08)}
.bub .tm{font-size:13px;color:#7A8088;text-align:right;margin-top:3px}
.btn{margin-top:8px;text-align:center;padding:9px;border-radius:10px;font-weight:700;font-size:18px;color:${C.blue};background:#fff;border:1.5px solid #D8DEE6}
.pill{display:inline-block;padding:4px 10px;border-radius:20px;font-size:15px;font-weight:700}
.cap{position:absolute;left:0;right:0;top:1580px;display:flex;justify-content:center;z-index:40}
.cap>div{background:#fff;border:3px solid ${C.ink};border-radius:16px;padding:12px 22px;font-size:44px;font-weight:700;box-shadow:0 8px 0 ${C.ink};white-space:nowrap}
.cap span{padding:0 6px;border-radius:8px}
`;

function buildPage(v, beats, T) {
  const R = (bi, anchor) => { // resolve a time inside beat bi
    if (typeof anchor === 'string' && anchor.includes('|')) { const [k, rest] = anchor.split('|'); return R(+k, rest); }
    const b = beats[bi];
    if (anchor == null) return b.start + 0.1;
    if (typeof anchor === 'number') return b.start + anchor * (b.end - b.start);
    const [w, n] = anchor.slice(1).toLowerCase().split('#');
    let k = +(n || 1);
    for (const x of b.words) if (x.w.toLowerCase().replace(/[^\w']/g, '') === w && --k === 0) return x.a;
    console.log(`WARN ${v.id}: anchor ${anchor} not found in beat ${bi}`); return b.start + 0.5 * (b.end - b.start);
  };
  let titles = '', stickers = '', caps = '', layers = {}, over = '';
  beats.forEach((b, i) => {
    const bEnd = i < beats.length - 1 ? beats[i + 1].start - 0.25 : T + 1;
    if (b.title) titles += `<div style="position:absolute;left:70px;right:70px;top:120px;text-align:center"${at(b.start, { b: bEnd, fx: 'up', d: 0.35 })}>
      ${b.step ? `<div style="display:inline-block;background:${C.navy};color:${C.gold};font-size:24px;font-weight:700;letter-spacing:.14em;padding:8px 20px;border-radius:30px;margin-bottom:18px">${esc(b.step)}</div>` : ''}
      <div style="font-size:${b.big ? 84 : 66}px;line-height:1.08;font-weight:700;letter-spacing:-.03em">${mark(b.title)}</div></div>`;
    (b.stick || []).forEach((s, k) => {
      const a = R(i, s.at || (0.15 + k * 0.18));
      stickers += `<div class="stk" style="left:${s.x}px;top:${s.y}px" data-r="${s.r || (k % 2 ? 6 : -6)}"${at(a, { b: s.keep ? T + 1 : bEnd, fx: 'stk', d: 0.45 })}><div class="e">${s.e}</div><div class="l">${esc(s.l)}</div></div>`;
    });
    // captions: chunks of up to 3 words
    let chunk = [];
    const flush = () => { if (!chunk.length) return; const a = chunk[0].a, e = chunk[chunk.length - 1].b + 0.05;
      caps += `<div class="cap"${at(a, { b: e, fx: 'cut' })}><div>${chunk.map(x => `<span data-hl="1" data-a="${x.a.toFixed(3)}" data-b="${x.b.toFixed(3)}">${esc(x.w.replace(/[.,!?;:]+$/, ''))}</span>`).join(' ')}</div></div>`; chunk = []; };
    b.words.forEach(x => { chunk.push(x); if (chunk.length === 3 || /[.,!?;:]$/.test(x.w)) flush(); });
    flush();
    // phone actions
    (b.do || []).forEach(act => {
      const a = R(i, act.at);
      const L = act.L || 'main';
      layers[L] = layers[L] || { html: '', a: null, b: null, kind: act.kind };
      if (act.show) { layers[L].a = a; layers[L].b = act.hide != null ? R(i, act.hide) : null; layers[L].head = act.head; layers[L].kind = act.show; }
      if (act.html) layers[L].html += act.html(a, (x) => R(i, x));
      if (act.over) over += act.over(a, (x) => R(i, x));
    });
  });
  // phone layers
  let phoneLayers = '';
  for (const [k, Ly] of Object.entries(layers)) {
    phoneLayers += `<div class="layer"${at(Ly.a || 0, { b: Ly.b, fx: k === 'main' ? 'fade' : 'slide', d: 0.4 })}><div class="status"><span>9:41</span><span>●●● 5G ▮</span></div>${Ly.head || ''}<div class="feed" style="position:absolute;left:0;right:0;top:${Ly.head ? 172 : 62}px;bottom:0;overflow:hidden"><div class="feedin" style="padding:18px 18px 30px">${Ly.html}</div></div></div>`;
  }
  const phoneOn = v.phoneFrom || 0, phoneOff = beats[beats.length - 1].start - 0.2;
  const ctaB = beats[beats.length - 1];
  const cta = `<div style="position:absolute;left:0;right:0;top:0;bottom:0;z-index:35"${at(ctaB.start, { fx: 'fade', d: 0.3 })}>
     <div style="position:absolute;left:140px;right:140px;top:560px;background:${C.navy};border-radius:44px;padding:60px 40px 54px;text-align:center;color:#fff;box-shadow:0 40px 80px rgba(20,28,51,.35)" data-r="0"${at(ctaB.start + 0.2, { fx: 'stk', d: 0.5 })}>
       <div style="font-size:44px;font-weight:600;opacity:.85">Comment</div>
       <div style="margin:14px auto 18px;display:inline-block;background:${C.gold};color:${C.navy};font-size:120px;font-weight:700;letter-spacing:.02em;padding:6px 44px;border-radius:26px">${esc(v.keyword)}</div>
       <div style="font-size:32px;line-height:1.35;opacity:.9">${esc(v.ctaSub)}</div></div>
     <div style="position:absolute;left:0;right:0;top:1200px;text-align:center"${at(R(beats.length - 1, v.bookAt || 0.6), { fx: 'up' })}>
       <div style="font-size:34px;color:${C.grey};font-weight:600">or book a free 30-minute call</div>
       <div style="margin-top:14px;display:inline-block;background:${C.gold};color:${C.navy};font-size:46px;font-weight:700;padding:20px 40px;border-radius:20px">akouetepartners.com →</div></div>
     <img src="${LOGO}" style="position:absolute;left:50%;top:1440px;height:80px;transform:translateX(-50%)"${at(ctaB.start + 0.5)}>
   </div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
   <div style="position:absolute;inset:0;background:radial-gradient(900px 700px at 50% 108%,rgba(201,162,74,.38),transparent 70%),radial-gradient(700px 500px at 100% 0%,rgba(201,162,74,.18),transparent 70%)"></div>
   ${titles}
   <div class="phone"${at(phoneOn, { b: phoneOff, fx: 'phone', d: 0.6 })}><div class="notch"></div><div class="screen">${phoneLayers}${over}</div></div>
   ${stickers}${cta}${caps}
   <div style="position:absolute;left:0;top:0;height:8px;background:${C.gold};z-index:50" id="prog"></div>
   <script>(()=>{
   const T=${T.toFixed(3)};
   const E=[...document.querySelectorAll('[data-a]')].map(el=>({el,a:+el.dataset.a,b:el.dataset.b?+el.dataset.b:1e9,fx:el.dataset.fx||'fade',d:+(el.dataset.d||0.4),text:el.dataset.text||'',r:+(el.dataset.r||0),hl:!!el.dataset.hl,to:+(el.dataset.to||0)}));
   const feeds=[...document.querySelectorAll('.feed')];
   const cl=x=>Math.max(0,Math.min(1,x)),ez=x=>1-Math.pow(1-cl(x),3),back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
   window.seek=t=>{
    for(const e of E){const s=e.el.style;
     if(e.fx==='mark'){s.visibility='visible';s.opacity=1;const k=ez((t-e.a)/0.3);s.background=t>=e.a?e.el.dataset.c:'transparent';s.boxShadow=t>=e.a?'0 0 0 3px '+e.el.dataset.c:'none';s.borderRadius='4px';continue}
     if(e.hl){s.visibility='visible';const on=t>=e.a&&t<e.b;s.background=on?'${C.gold}':'transparent';s.color=on?'${C.navy}':'${C.ink}';continue}
     if(t<e.a||t>e.b+0.3){s.visibility='hidden';s.opacity=0;continue}
     s.visibility='visible';const p=ez((t-e.a)/e.d),q=e.b<1e8?cl((e.b+0.3-t)/0.3):1,o=Math.min(p,q);
     switch(e.fx){
      case 'up':s.opacity=o;s.transform='translateY('+((1-p)*36)+'px)';break;
      case 'cut':s.opacity=t<=e.b?1:0;s.transform='scale('+(0.92+0.08*ez((t-e.a)/0.12))+')';break;
      case 'stk':{const k=back((t-e.a)/e.d);s.opacity=Math.min(cl((t-e.a)/0.15),q);s.transform='rotate('+e.r+'deg) scale('+(0.4+0.6*k)+') translateY('+(Math.sin((t-e.a)*2.2)*6)+'px)';break}
      case 'phone':s.opacity=o;s.transform='translateY('+((1-p)*120)+'px) scale('+(0.96+0.04*p)+')';break;
      case 'slide':s.opacity=1;s.transform='translateX('+((1-p)*100)+'%)';if(t>e.b){s.transform='translateX('+(-100*cl((t-e.b)/0.3))+'%)'}break;
      case 'msg':s.opacity=o;s.transform='translateY('+((1-p)*20)+'px) scale('+(0.94+0.06*p)+')';break;
      case 'pop':{const k=back((t-e.a)/e.d);s.opacity=o;s.transform='scale('+(0.5+0.5*k)+')';break}
      case 'type':{s.opacity=q;const n=Math.round(e.text.length*cl((t-e.a)/e.d));e.el.textContent=e.text.slice(0,n);break}
      case 'dots':{s.opacity=q;[...e.el.children].forEach((d,i)=>d.style.opacity=0.3+0.7*Math.abs(Math.sin(t*5-i*0.8)));break}
      case 'scan':{s.opacity=q;s.top=(+e.el.dataset.y0+(+e.el.dataset.y1-+e.el.dataset.y0)*cl((t-e.a)/e.d))+'px';break}
      case 'press':{const k=cl((t-e.a)/0.25);s.opacity=1;s.transform='scale('+(1-0.08*Math.sin(k*Math.PI))+')';s.background=e.el.dataset.bg;s.color='#fff';break}
      case 'grow':s.opacity=q;s.width=(+e.el.dataset.w*p)+'%';break;
      case 'count':{s.opacity=q;e.el.textContent=Math.round(e.to*p).toLocaleString('en-US');break}
      default:s.opacity=o;
     }}
    for(const f of feeds){const inner=f.firstElementChild;const kids=[...inner.children].filter(k=>k.dataset.a!=null);
     const H=f.clientHeight;let prev=0,cur=0,ta=0;
     for(const k of kids){const a=+k.dataset.a;if(a>t)break;const tg=Math.max(0,k.offsetTop+k.offsetHeight+30-H);prev=cur;cur=tg;ta=a}
     const y=prev+(cur-prev)*ez((t-ta)/0.45);inner.style.transform='translateY('+(-y)+'px)'}
    document.getElementById('prog').style.width=(100*t/T)+'%';
   };window.seek(0);})();</script></body></html>`;
  return html;
}

// ---------- phone building blocks (used by reels_content) ----------
const B = {
  chatHead: (name, sub, ini, color = C.wa) => `<div style="height:110px;background:${color};color:#fff;display:flex;align-items:center;gap:14px;padding:0 22px"><span style="font-size:30px">‹</span><div style="width:58px;height:58px;border-radius:50%;background:#fff;color:${color};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:22px">${esc(ini)}</div><div><div style="font-size:24px;font-weight:700">${esc(name)}</div><div style="font-size:17px;opacity:.85">${esc(sub)}</div></div></div>`,
  igHead: (name) => `<div style="height:110px;display:flex;align-items:center;gap:14px;padding:0 22px;border-bottom:1px solid ${C.line}"><span style="font-size:30px">‹</span><div style="width:54px;height:54px;border-radius:50%;background:linear-gradient(45deg,#F7B733,#E1306C,#833AB4);padding:3px"><div style="width:100%;height:100%;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:26px">🎂</div></div><div style="font-size:22px;font-weight:700">${esc(name)}</div></div>`,
  appHead: (title, color = C.navy, icon = '') => `<div style="height:110px;background:${color};color:#fff;display:flex;align-items:center;gap:14px;padding:0 24px;font-size:25px;font-weight:700"><span style="font-size:30px">${icon}</span>${esc(title)}</div>`,
  msg: (f, text, o = {}) => (a) => {
    const me = f === 'a';
    const card = o.card ? `<div style="margin-top:8px;background:#fff;border-radius:10px;padding:10px 12px">${o.card.title ? `<div style="font-weight:700;font-size:18px;margin-bottom:4px">${esc(o.card.title)}</div>` : ''}${(o.card.rows || []).map(([k, x]) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:17px;padding:2px 0"><span style="color:${C.grey}">${esc(k)}</span><b>${esc(x)}</b></div>`).join('')}</div>` : '';
    const btns = (o.btns || []).map((x, i) => `<div class="btn"${i === o.pick && o.pickAt ? ` data-bg="${C.green}"${at(o.pickAt, { fx: 'press' })}` : ''}>${esc(x)}</div>`).join('');
    return `<div style="display:flex;justify-content:${me ? 'flex-end' : 'flex-start'};margin-bottom:12px"${at(a, { fx: 'msg', d: 0.3 })}><div class="bub" style="background:${me ? (o.bg || C.out) : '#fff'}">${esc(text)}${card}${btns}<div class="tm">${esc(o.time || '')}${me ? ' ✓✓' : ''}</div></div></div>`;
  },
  typing: (bgc = C.out) => (a, R) => `<div style="position:absolute;right:18px;bottom:24px;background:${bgc};padding:14px 18px;border-radius:16px" class="dt"${at(a, { b: a + 0.9, fx: 'dots' })}><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#7A8C80;margin:0 3px"></i><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#7A8C80;margin:0 3px"></i><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#7A8C80;margin:0 3px"></i></div>`,
  note: (text) => (a) => `<div style="display:flex;justify-content:center;margin:6px 0 14px"${at(a, { fx: 'msg' })}><div style="background:#FFF3C4;color:#6E5A12;font-size:17px;font-weight:600;padding:8px 14px;border-radius:10px;text-align:center;max-width:90%">${esc(text)}</div></div>`,
  banner: (icon, title, sub, top = 70) => (a) => `<div style="position:absolute;left:14px;right:14px;top:${top}px;background:rgba(255,255,255,.97);border-radius:24px;padding:16px 18px;display:flex;gap:14px;align-items:center;box-shadow:0 12px 30px rgba(0,0,0,.22);z-index:15"${at(a, { b: a + 2.6, fx: 'up', d: 0.3 })}><div style="width:54px;height:54px;border-radius:14px;background:${C.navy};display:flex;align-items:center;justify-content:center;font-size:28px">${icon}</div><div style="min-width:0"><div style="font-size:16px;color:${C.grey};font-weight:600">${esc(sub)}</div><div style="font-size:20px;font-weight:700">${esc(title)}</div></div></div>`,
  block: (html, fx = 'msg') => (a) => `<div${at(a, { fx })}>${html}</div>`,
  esc, C, at, typed,
};
module.exports = { B };

async function renderOne(browser, v) {
  const dir = path.join(OUT, 'work', v.id); fs.mkdirSync(dir, { recursive: true });
  // 1) voice-over per beat
  let t = 0.35; const beats = [];
  v.beats.forEach((b, i) => {
    const wav = path.join(dir, `b${i}-${v.voice}.wav`);
    const dur = tts(b.say, v.voice, wav);
    beats.push({ ...b, wav, start: t, dur, end: t + dur, words: wordTimes(b.say, t, dur) });
    t += dur + (b.pause != null ? b.pause : 0.3);
  });
  const T = t + 1.2;
  // 2) audio track: voice + soft pops on stickers
  const pop = path.join(OUT, 'work', 'pop.wav');
  if (!fs.existsSync(pop)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=1320:duration=0.07', '-af', 'afade=t=out:st=0.01:d=0.06,volume=0.25', pop]);
  const html = buildPage(v, beats, T);
  const popTimes = [...html.matchAll(/class="stk"[^>]*data-a="([\d.]+)"/g)].map(m => +m[1]);
  const inputs = [], filt = []; let n = 0;
  beats.forEach(b => { inputs.push('-i', b.wav); filt.push(`[${n}:a]adelay=${Math.round(b.start * 1000)}|${Math.round(b.start * 1000)}[a${n}]`); n++; });
  popTimes.forEach(p => { inputs.push('-i', pop); filt.push(`[${n}:a]adelay=${Math.round(p * 1000)}|${Math.round(p * 1000)}[a${n}]`); n++; });
  const audio = path.join(dir, 'audio.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filt.join(';') + ';' + Array.from({ length: n }, (_, i) => `[a${i}]`).join('') + `amix=inputs=${n}:normalize=0,apad,atrim=0:${T.toFixed(2)},loudnorm=I=-16:TP=-1.5[out]`, '-map', '[out]', '-ar', '44100', '-ac', '2', audio]);
  // 3) frames
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const silent = path.join(dir, 'video.mp4');
  const ffv = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', silent]);
  const done = new Promise((res, rej) => ffv.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  for (let f = 0, N = Math.round(T * FPS); f < N; f++) {
    await pg.evaluate(x => window.seek(x), f / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 88 });
    if (!ffv.stdin.write(buf)) await new Promise(r => ffv.stdin.once('drain', r));
  }
  ffv.stdin.end(); await done; await pg.close();
  const file = path.join(OUT, `${v.id}-${v.slug}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', audio, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', file]);
  console.log(v.id, T.toFixed(1) + 's', v.voice);
}

async function preview(times) {
  const browser = await chromium.launch(); const pg = await browser.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => console.log('PAGE ERROR', e.message));
  const LIST = require('./reels_content').filter(x => !ONLY.length || ONLY.includes(x.id));
  ttsBatch(LIST);
  for (const v of LIST) {
    const dir = path.join(OUT, 'work', v.id); fs.mkdirSync(dir, { recursive: true });
    let t = 0.35; const beats = [];
    v.beats.forEach((b, i) => { const wav = path.join(dir, `b${i}-${v.voice}.wav`); const dur = tts(b.say, v.voice, wav); beats.push({ ...b, start: t, dur, end: t + dur, words: wordTimes(b.say, t, dur) }); t += dur + (b.pause != null ? b.pause : 0.3); });
    const T = t + 1.2;
    await pg.setContent(buildPage(v, beats, T)); await pg.evaluate(() => document.fonts.ready);
    const ts = beats.map(b => b.end - 0.3);
    for (const [k, x] of ts.entries()) { await pg.evaluate(y => window.seek(y), x); await pg.screenshot({ path: path.join(OUT, `${v.id}-p${String(k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 70 }); }
    console.log(v.id, 'T=' + T.toFixed(1), 'beats', beats.map(b => b.start.toFixed(1)).join(' '));
  }
  await browser.close();
}

if (require.main === module) {
  if (process.env.PREVIEW) preview().catch(e => { console.error(e); process.exit(1); });
  else (async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch();
    const queue = require('./reels_content').filter(x => !ONLY.length || ONLY.includes(x.id));
    ttsBatch(queue);
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) await renderOne(browser, queue.shift()); }));
    await browser.close();
  })().catch(e => { console.error(e); process.exit(1); });
}
