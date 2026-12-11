'use strict';
const fs = require('fs'); const path = require('path');
const { monogram, fontCss, render, C } = require('./brand');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const page = (inner, bg) => `<!doctype html><html><head><style>${fontCss()}html,body{margin:0;background:${bg};}body{font-family:Lato}
.h{display:flex;align-items:center;gap:22px;padding:0}.w b{display:block;font:700 54px/1 Lato;letter-spacing:.02em}.w span{display:block;font:400 21px/1 Lato;letter-spacing:.12em;margin-top:8px}</style></head><body>${inner}</body></html>`;
const horiz = (fg, sub, amp) => `<div class="h" style="width:560px;height:120px">${monogram({ fg, amp, w: 200 })}<div class="w"><b style="color:${fg}">Akouete</b><span style="color:${sub}">&amp; Partners</span></div></div>`;
(async () => {
  const jobs = [
    ['logo-horizontal.png', horiz('#141C33', '#555B70', '#C4A052'), 'transparent', 560, 120],
    ['logo-horizontal-white.png', horiz('#FFFFFF', '#C3CAE0', '#C4A052'), 'transparent', 560, 120],
    ['logo-horizontal-on-navy.png', `<div style="padding:40px;background:#141C33">${horiz('#FFFFFF', '#C3CAE0', '#C4A052')}</div>`, '#141C33', 640, 200],
    ['monogram.png', monogram({ w: 600 }), 'transparent', 600, 320],
    ['monogram-white.png', monogram({ w: 600, fg: '#FFFFFF' }), 'transparent', 600, 320],
    ['profile-picture.png', `<div style="width:800px;height:800px;background:#141C33;display:grid;place-items:center">${monogram({ fg: '#FFFFFF', w: 560 })}</div>`, '#141C33', 800, 800],
  ];
  for (const [name, inner, bg, w, h] of jobs) await render(page(inner, bg), { png: path.join(OUT, name), width: w, height: h, scale: name === 'profile-picture.png' ? 1 : 2, omitBackground: bg === 'transparent' });
  fs.writeFileSync(path.join(OUT, 'monogram.svg'), monogram({ w: 240 }));
  fs.writeFileSync(path.join(OUT, 'monogram-white.svg'), monogram({ w: 240, fg: '#FFFFFF' }));
  console.log('logos done');
})();
