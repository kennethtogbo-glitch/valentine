#!/usr/bin/env node
/*
 * Export the public website as static files, for static hosting such as Wix.
 *
 *   node scripts/export-static.js <base-url> <out-dir> [api]
 *
 * <base-url>  a running instance, e.g. http://localhost:3000
 * <out-dir>   where to write the files (emptied first)
 * [api]       what the forms do on static hosting:
 *             "mailto:clients@akouetepartners.com" (default) opens a pre-filled email;
 *             "https://app.akouetepartners.com" posts to that back office's API.
 *
 * Each page /x is written as x/index.html. The back office (/admin, /api) is not exported:
 * it needs the Node server.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const [base, outDir, api = 'mailto:clients@akouetepartners.com'] = process.argv.slice(2);
if (!base || !outDir) {
  console.error('usage: export-static.js <base-url> <out-dir> [api]');
  process.exit(1);
}
const root = path.resolve(outDir);
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });

const SKIP = /^\/(admin|api|unsubscribe)(\/|$)/;
const ASSETS = ['css', 'js', 'img', 'fonts'];

async function get(p) {
  const res = await fetch(base + p);
  if (!res.ok) throw new Error(`${p}: HTTP ${res.status}`);
  return res;
}

function write(rel, data) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

function fileFor(p) {
  return p === '/' ? 'index.html' : p.replace(/^\//, '').replace(/\/$/, '') + '/index.html';
}

(async () => {
  const sitemap = await (await get('/sitemap.xml')).text();
  const queue = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const seen = new Set();
  while (queue.length) {
    const p = queue.shift();
    if (seen.has(p) || SKIP.test(p)) continue;
    seen.add(p);
    let html = await (await get(p)).text();
    for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      const link = m[1];
      if (!/\.[a-z0-9]+$/i.test(link) && !SKIP.test(link) && !seen.has(link)) queue.push(link);
    }
    html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="ap-api" content="${api}">`);
    write(fileFor(p), html);
  }

  const pub = path.join(__dirname, '..', 'public');
  for (const dir of ASSETS) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    for (const f of fs.readdirSync(path.join(pub, dir))) {
      if (dir === 'fonts' && !/^lato-.*\.woff2$|^OFL-lato/.test(f)) continue;
      fs.copyFileSync(path.join(pub, dir, f), path.join(root, dir, f));
    }
  }
  fs.copyFileSync(path.join(pub, 'favicon.svg'), path.join(root, 'favicon.svg'));
  write('robots.txt', await (await get('/robots.txt')).text());
  write('sitemap.xml', sitemap);
  console.log(`${seen.size} pages exported to ${root}`);
})().catch((err) => { console.error(err.message); process.exit(1); });
