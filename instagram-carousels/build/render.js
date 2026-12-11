// Renders every carousel in data.js to 1080x1350 PNGs, and writes captions.md and a preview page.
// Usage: node render.js            (all carousels)
//        node render.js 03         (only carousels whose slug starts with 03)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const carousels = require('./data.js');

const OUT = path.resolve(__dirname, '..');
const only = process.argv[2];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const pad = n => String(n).padStart(2, '0');

const pulse = (cls = '') => `<svg class="pulse ${cls}" viewBox="0 0 1080 120" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,60 380,60 420,60 445,18 470,104 495,40 515,60 560,60 1080,60"/></svg>`;

function body(s, i, total, c) {
  switch (s.t) {
    case 'cover': return `
      <div class="kicker">${md(s.kicker)}</div>
      <h1>${md(s.title)}</h1>
      ${pulse()}
      <p class="sub">${md(s.sub)}</p>`;
    case 'point': return `
      ${s.n ? `<div class="num">${pad(s.n)}</div>` : '<div class="kicker">Start here</div>'}
      <h2>${md(s.title)}</h2>
      <p class="lead">${md(s.body)}</p>`;
    case 'myth': return `
      <div class="tag">Myth ${pad(s.n)}</div>
      <p class="myth">${md(s.myth)}</p>
      <div class="rule"></div>
      <div class="tag red">Reality</div>
      <p class="lead">${md(s.reality)}</p>`;
    case 'mistake': return `
      <div class="num">${pad(s.n)}</div>
      <div class="tag">Why they say no</div>
      <p class="myth">${md(s.no)}</p>
      <div class="rule"></div>
      <div class="tag red">Bring this instead</div>
      <p class="lead">${md(s.fix)}</p>`;
    case 'statement': return `
      <div class="qmark">“</div>
      <p class="big">${md(s.text)}</p>
      ${s.by ? `<div class="by">${md(s.by)}</div>` : ''}`;
    case 'list': return `
      <h2>${md(s.title)}</h2>
      <ol class="items">${s.items.map(([a, b], k) => `<li><span class="i">${pad(k + 1)}</span><div><b>${md(a)}</b><p>${md(b)}</p></div></li>`).join('')}</ol>`;
    case 'check': return `
      <div class="kicker">Checklist · ${s.from}–${s.from + s.items.length - 1} of 8</div>
      <ol class="items checks">${s.items.map(([a, b]) => `<li><span class="box"></span><div><b>${md(a)}</b><p>${md(b)}</p></div></li>`).join('')}</ol>`;
    case 'compare': return `
      <h2>${md(s.title)}</h2>
      <div class="cmp">
        ${[s.left, s.right].map((side, k) => `<div class="col ${k ? 'alt' : ''}"><div class="clab">${md(side.label)}</div><ul>${side.items.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}
      </div>`;
    case 'stat': return `
      <div class="value">${md(s.value)}</div>
      <h2 class="slabel">${md(s.label)}</h2>
      <p class="lead">${md(s.body)}</p>`;
    case 'step': return `
      <div class="bar">${Array.from({ length: 6 }, (_, k) => `<i class="${k < s.n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="kicker">Step ${s.n} of 6</div>
      <div class="num">${pad(s.n)}</div>
      <h2>${md(s.title)}</h2>
      <p class="lead">${md(s.body)}</p>`;
    case 'quiz': return `
      <div class="kicker">Case ${s.n} of 3</div>
      <p class="q">${md(s.q)}</p>
      <div class="opts"><span>Yes</span><span>No</span><span>It depends</span></div>
      <p class="hint">Lock in your answer, then keep swiping.</p>`;
    case 'answer': return `
      <div class="kicker">Case ${s.n} · Answer</div>
      <div class="verdict">${md(s.verdict)}</div>
      <p class="lead">${md(s.body)}</p>`;
    case 'term': {
      const idx = c.slides.filter(x => x.t === 'term').indexOf(s) + 1;
      return `
      <div class="kicker">Term ${idx} of 8</div>
      <h1 class="term">${md(s.term)}</h1>
      <div class="rule"></div>
      <p class="lead">${md(s.plain)}</p>`;
    }
    case 'sources': return `
      <div class="kicker">Sources</div>
      <ul class="src">${s.items.map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
    case 'cta': return `
      <h1 class="ctat">${md(s.title)}</h1>
      <div class="kw"><span>Comment</span><b>${esc(s.keyword)}</b></div>
      <p class="sub">${md(s.body)}</p>
      <div class="acts"><span>♡ Like</span><span>↪ Share</span><span>⚐ Save</span><span>+ Follow</span></div>`;
  }
  throw new Error('Unknown slide type ' + s.t);
}

const theme = s => ({ cover: 'dark', cta: 'dark', statement: 'red', stat: 'paper', answer: 'paper' }[s.t] || 'paper');

function page(c) {
  const total = c.slides.length;
  const slides = c.slides.map((s, i) => `
  <section class="slide ${theme(s)} t-${s.t}" data-i="${i + 1}">
    <header><div class="brand"><span class="dot"></span>TRADE PULSE</div><div class="meta">Daily Insights · ${pad(i + 1)}/${pad(total)}</div></header>
    <main>${body(s, i, total, c)}</main>
    <footer><div><b>Kenneth Togbo</b> · @kennethtogbo</div><div class="swipe">${i + 1 < total ? 'Swipe →' : 'Save for later'}</div></footer>
  </section>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600;700&display=block" rel="stylesheet">
<link rel="stylesheet" href="style.css"></head><body>${slides}</body></html>`;
}

function captionsMd() {
  let out = `# Trade Pulse: 10 Instagram carousels\n\nEach folder holds the slides in posting order (1080 × 1350, 4:5). Upload them as one carousel post and paste the caption below.\n\n`;
  carousels.forEach((c, k) => {
    const first = c.slides[0];
    out += `---\n\n## ${k + 1}. ${first.title.replace(/\*/g, '')}\n\n- **Folder:** \`${c.slug}/\` (${c.slides.length} slides)\n- **Topic:** ${c.topic}\n- **Framework:** ${c.framework}\n- **Comment keyword:** ${c.slides[c.slides.length - 1].keyword}\n- **Alt text (slide 1):** Trade Pulse cover slide by Kenneth Togbo: “${first.title.replace(/\*/g, '')}”\n\n**Caption**\n\n\`\`\`\n${c.caption}\n\`\`\`\n\n`;
  });
  return out;
}

function previewHtml() {
  const rows = carousels.map((c, k) => `<section><h2>${k + 1}. ${esc(c.slides[0].title.replace(/\*/g, ''))}</h2><p class="m">${esc(c.framework)} · ${c.slides.length} slides</p><div class="strip">${c.slides.map((_, i) => `<img src="${c.slug}/slide-${pad(i + 1)}.png" loading="lazy" alt="Slide ${i + 1}">`).join('')}</div><details><summary>Caption</summary><pre>${esc(c.caption)}</pre></details></section>`).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Trade Pulse carousels</title>
<style>body{margin:0;background:#F4EEE6;color:#121110;font:16px/1.5 Inter,system-ui,sans-serif;padding:24px max(4vw,16px)}h1{font:600 36px Georgia,serif;margin:0 0 8px}h2{font:600 22px Georgia,serif;margin:28px 0 2px}.m{color:#6B6259;margin:0 0 10px}.strip{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x mandatory}.strip img{width:min(300px,70vw);aspect-ratio:4/5;border-radius:10px;scroll-snap-align:start;box-shadow:0 2px 10px rgba(0,0,0,.12)}pre{white-space:pre-wrap;background:#fff;border-radius:10px;padding:14px;font-size:14px}summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}</style></head>
<body><h1>Trade Pulse · 10 Instagram carousels</h1><p class="m">Swipe each row. Open “Caption” to copy the post text.</p>${rows}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const pageObj = await ctx.newPage();
  let problems = 0;
  for (const c of carousels) {
    if (only && !c.slug.startsWith(only)) continue;
    const html = path.join(__dirname, `_${c.slug}.html`);
    fs.writeFileSync(html, page(c));
    await pageObj.goto('file://' + html);
    await pageObj.evaluate(() => document.fonts.ready);
    const dir = path.join(OUT, c.slug);
    fs.mkdirSync(dir, { recursive: true });
    const slides = await pageObj.$$('section.slide');
    for (let i = 0; i < slides.length; i++) {
      const over = await slides[i].evaluate(el => { const m = el.querySelector('main'); return m.scrollHeight - m.clientHeight; });
      if (over > 1) { problems++; console.log(`OVERFLOW ${c.slug} slide ${i + 1}: ${over}px`); }
      await slides[i].screenshot({ path: path.join(dir, `slide-${pad(i + 1)}.png`) });
    }
    fs.unlinkSync(html);
    console.log(`ok ${c.slug} (${slides.length})`);
  }
  await browser.close();
  if (!only) {
    fs.writeFileSync(path.join(OUT, 'captions.md'), captionsMd());
    fs.writeFileSync(path.join(OUT, 'index.html'), previewHtml());
  }
  console.log(problems ? `${problems} slide(s) overflow` : 'no overflow');
})();
