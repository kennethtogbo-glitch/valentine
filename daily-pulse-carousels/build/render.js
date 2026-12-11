// Renders The Daily Pulse carousels (Days 63-80) to 1080x1350 PNGs for Instagram and Facebook,
// plus captions.md and a contact sheet. Usage: node render.js [day]   e.g. node render.js 71
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const carousels = [...require('./data1.js'), ...require('./data2.js')];

const OUT = path.resolve(__dirname, '..');
const only = process.argv[2];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const pad = n => String(n).padStart(2, '0');

const ICONS = {
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5.5"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16l4-5 3 3 5-7"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.6-.6-3-1.6M12 6.5v11"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  cart: '<path d="M3 4h2l2.5 11h10.5l2-8H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  road: '<path d="M8 3L4 21M16 3l4 18M12 4v3M12 10v3M12 16v3"/>',
  wheat: '<path d="M12 21V8M12 8c-3 0-4-2-4-5 3 0 4 2 4 5zM12 8c3 0 4-2 4-5-3 0-4 2-4 5zM12 13c-3 0-4-2-4-4.5 3 0 4 2 4 4.5zM12 13c3 0 4-2 4-4.5-3 0-4 2-4 4.5z"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  scale: '<path d="M12 3v18M6 21h12M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
  ship: '<path d="M3 15l2 5h14l2-5zM6 15V9h12v6M12 9V4M9 6h6"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (k, cls = 'ic') => k ? `<svg class="${cls}" viewBox="0 0 24 24">${ICONS[k]}</svg>` : '';
const person = on => `<svg class="pp ${on ? 'on' : ''}" viewBox="0 0 24 40"><circle cx="12" cy="7" r="6"/><path d="M2 40V22a10 10 0 0 1 20 0v18z"/></svg>`;

function viz(v) {
  if (!v) return '';
  if (v.type === 'ring') {
    const r = 120, c = 2 * Math.PI * r, f = Math.max(v.pct, 1.5) / 100 * c;
    return `<svg class="ring" viewBox="0 0 300 300"><circle cx="150" cy="150" r="${r}" class="track"/><circle cx="150" cy="150" r="${r}" class="arc" stroke-dasharray="${f} ${c}" transform="rotate(-90 150 150)"/></svg>`;
  }
  if (v.type === 'people') return `<div class="people n${v.n}">${Array.from({ length: v.n }, (_, i) => person(i < v.k)).join('')}</div>`;
  if (v.type === 'grid') { const k = v.k ?? v.n; return `<div class="dots ${v.n > 30 ? 'small' : ''}">${Array.from({ length: v.n }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div>`; }
  if (v.type === 'icon') return `<div class="bigicon">${icon(v.icon)}</div>`;
  return '';
}
const src = s => s.src ? `<p class="src">Source: ${esc(s.src)}</p>` : '';

function body(s, c) {
  switch (s.t) {
    case 'cover': return `
      <div class="shapes" aria-hidden="true"><i class="a"></i><i class="b"></i><i class="c"></i></div>
      <div class="daypill">The Daily Pulse · Day ${c.day}</div>
      <h1>${md(s.title)}</h1>
      <p class="hook">${md(s.hook)}</p>
      <div class="swipe">Let’s swipe right →</div>`;
    case 'stat': {
      const side = s.viz && (s.viz.type === 'ring' || s.viz.type === 'icon');
      return `<div class="statwrap ${side ? 'side' : ''}">
        <div class="vizbox">${viz(s.viz)}${s.viz && s.viz.type === 'ring' ? `<div class="ringval">${esc(s.value)}</div>` : ''}</div>
        <div>${s.viz && s.viz.type === 'ring' ? '' : `<div class="value">${esc(s.value)}</div>`}
        <h2 class="slabel">${md(s.label)}</h2></div>
      </div>
      <p class="lead">${md(s.body)}</p>${src(s)}`;
    }
    case 'bars': {
      const max = Math.max(...s.items.map(x => x[1]));
      return `<h2>${md(s.title)}</h2><div class="bars">${s.items.map(([l, v, d], k) => `<div class="bar"><div class="bl"><span>${md(l)}</span><b>${esc(d)}</b></div><div class="bt"><i class="${k === 0 ? 'hi' : ''}" style="width:${Math.max(v / max * 100, 2.5)}%"></i></div></div>`).join('')}</div>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}${src(s)}`;
    }
    case 'versus': return `<h2>${md(s.title)}</h2><div class="vs">${[s.left, s.right].map((x, k) => `<div class="col ${k ? 'r' : ''}"><div class="clab">${md(x.label)}</div><ul>${x.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>`).join('<div class="vsb">VS</div>')}</div>`;
    case 'icons': {
      const items = s.items.filter(x => x[1]);
      return `<h2>${md(s.title)}</h2><div class="igrid ${s.three ? 'three' : ''}">${items.map(([i, a, b]) => `<div class="icard">${icon(i)}<b>${md(a)}</b><p>${md(b)}</p></div>`).join('')}</div>`;
    }
    case 'timeline': return `<h2>${md(s.title)}</h2><ol class="tl">${s.items.map(([y, t]) => `<li><span class="y">${esc(y)}</span><span class="t">${md(t)}</span></li>`).join('')}</ol>`;
    case 'roadmap': {
      const lab = { done: 'Done', partial: 'In progress', not: 'Not yet' };
      return `<h2>${md(s.title)}</h2><ol class="rm ${s.plain ? 'plain' : ''}">${s.items.map(([n, t, st]) => `<li>${n ? `<span class="rn">${esc(n)}</span>` : ''}<span class="rt">${md(t)}</span>${st ? `<span class="st ${st}">${lab[st]}</span>` : ''}</li>`).join('')}</ol>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    }
    case 'list': return `<h2>${md(s.title)}</h2><ol class="items">${s.items.map(([a, b], k) => `<li><span class="i">${pad(k + 1)}</span><div><b>${md(a)}</b><p>${md(b)}</p></div></li>`).join('')}</ol>`;
    case 'table': return `<h2>${md(s.title)}</h2><table><thead><tr><th></th>${s.cols.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr>${r.map((x, k) => k ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
    case 'statement': return `<div class="qm">“</div><p class="big">${md(s.text)}</p><div class="sig">— Kenneth Togbo</div>`;
    case 'poll': return `<div class="kick">Your vote</div><h2 class="pq">${md(s.q)}</h2><div class="poll">${s.options.map((o, k) => `<div><span>${'ABC'[k]}</span>${esc(o)}</div>`).join('')}</div><p class="note">Comment A, B or C.</p>`;
    case 'receipt': return `<div class="receipt"><div class="rh">${md(s.title)}</div><div class="rd">Africa · Climate account</div>${s.items.map(([a, b]) => `<div class="rl"><span>${md(a)}</span><b>${esc(b)}</b></div>`).join('')}<div class="rtot"><span>${esc(s.total[0])}</span><b>${esc(s.total[1])}</b></div><div class="stamp">UNPAID</div></div>`;
    case 'cta': return `
      <div class="kick">Find this useful?</div>
      <h1 class="ctaq">${md(s.q)}</h1>
      <div class="kw"><span>Comment</span><b>${esc(s.keyword)}</b></div>
      <div class="acts"><span>♡ Like</span><span>↪ Share</span><span>⚑ Save</span><span>+ Follow</span></div>
      <p class="news">Subscribe to <b>Africa’s Talk</b> for deeper analysis.<br>Because Africa’s story deserves to be told clearly, boldly, and by Africans.</p>`;
  }
  throw new Error('Unknown slide type ' + s.t);
}

function page(c) {
  const total = c.slides.length;
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=block" rel="stylesheet">
<link rel="stylesheet" href="style.css"></head><body>${c.slides.map((s, i) => `
  <section class="slide t-${s.t}">
    <header><b>Africa’s Talk</b><span>The Daily Pulse · Day ${c.day}</span></header>
    <main>${body(s, c)}</main>
    <footer><span>@KennethTogbo</span><span class="pg">${pad(i + 1)} / ${pad(total)}${i + 1 < total ? ' <i>→</i>' : ''}</span></footer>
  </section>`).join('')}</body></html>`;
}

function captionsMd() {
  let out = `# The Daily Pulse · Days 63–80 · Instagram & Facebook carousels\n\nEach folder holds the slides in posting order, 1080 × 1350 (4:5), the right size for both Instagram and Facebook feeds. Upload the whole folder as one carousel (Instagram allows up to 20 slides; Facebook up to 10 in a multi-photo post) and paste the caption.\n\n`;
  for (const c of carousels) {
    const cover = c.slides[0];
    out += `---\n\n## Day ${c.day}: ${cover.title.replace(/\*/g, '')}\n\n- **Folder:** \`${c.slug}/\` (${c.slides.length} slides)\n- **Format:** ${c.framework}\n- **Comment keyword:** ${c.slides[c.slides.length - 1].keyword}\n- **Alt text:** The Daily Pulse, Day ${c.day}, by Kenneth Togbo: ${cover.title.replace(/\*/g, '')}\n\n**Caption**\n\n\`\`\`\n${c.caption}\n\nThe Daily Pulse · Day ${c.day} by Africa’s Talk. Views my own.\n\n${c.tags}\n\`\`\`\n\n`;
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  let problems = 0;
  for (const c of carousels) {
    if (only && String(c.day) !== only) continue;
    const html = path.join(__dirname, `_${c.slug}.html`);
    fs.writeFileSync(html, page(c));
    await pg.goto('file://' + html);
    await pg.evaluate(() => document.fonts.ready);
    const dir = path.join(OUT, c.slug);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const slides = await pg.$$('section.slide');
    for (let i = 0; i < slides.length; i++) {
      const over = await slides[i].evaluate(el => { const m = el.querySelector('main'); return m.scrollHeight - m.clientHeight; });
      if (over > 1) { problems++; console.log(`OVERFLOW day ${c.day} slide ${i + 1}: ${over}px`); }
      await slides[i].screenshot({ path: path.join(dir, `day${c.day}-slide-${pad(i + 1)}.png`) });
    }
    fs.unlinkSync(html);
    console.log(`ok day ${c.day} (${slides.length})`);
  }
  await browser.close();
  if (!only) fs.writeFileSync(path.join(OUT, 'captions.md'), captionsMd());
  console.log(problems ? `${problems} slide(s) overflow` : 'no overflow');
})();
