'use strict';
// Small document language on top of docx-js, so every Word file shares one letterhead and one style.
const fs = require('fs'); const path = require('path');
const D = require('docx');
const { FIRM, C } = require('./brand');
const LOGO = fs.readFileSync(path.join(__dirname, '..', 'out', '01-Brand', 'Logos', 'logo-horizontal-white.png'));
const PAGE_W = 11906; const MARGIN = 1134;
const W = 9638; // A4 content width in DXA with 2 cm margins
const FONT = 'Arial';

// "**bold**", "[fill in]" (highlighted) and "_italic_" inline markup.
function runs(text, base = {}) {
  return String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]|_[^_]+_)/).filter(Boolean).map((t) => {
    if (t.startsWith('**')) return new D.TextRun({ ...base, text: t.slice(2, -2), bold: true });
    if (t.startsWith('[')) return new D.TextRun({ ...base, text: t, highlight: 'yellow' });
    if (t.startsWith('_') && t.length > 2) return new D.TextRun({ ...base, text: t.slice(1, -1), italics: true });
    return new D.TextRun({ ...base, text: t });
  });
}
const P = (text, o = {}) => new D.Paragraph({ children: runs(text, o.run || {}), spacing: { after: 120, ...(o.spacing || {}) }, ...o.para });
const none = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
const thin = { style: D.BorderStyle.SINGLE, size: 4, color: C.line };

function cell(content, width, o = {}) {
  const paras = (Array.isArray(content) ? content : typeof content === 'string' ? content.split('\n').filter((x) => x !== '') : [content]).map((c) => (c instanceof D.Paragraph ? c :
    P(c, { run: { bold: o.bold, color: o.color, size: o.size }, spacing: { after: 40 } })));
  return new D.TableCell({ children: paras, width: { size: width, type: D.WidthType.DXA },
    shading: o.fill ? { type: D.ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
    margins: { top: 80, bottom: 80, left: 110, right: 110 }, borders: o.borders, columnSpan: o.span });
}

function table({ cols, header, rows, zebra = false }) {
  const widths = cols.map((f) => Math.round(W * f)); widths[widths.length - 1] = W - widths.slice(0, -1).reduce((a, b) => a + b, 0);
  const b = { top: thin, bottom: thin, left: thin, right: thin };
  const trs = [];
  if (header) trs.push(new D.TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, widths[i], { bold: true, color: C.white, fill: C.navy, borders: b, size: 19 })) }));
  rows.forEach((r, ri) => trs.push(new D.TableRow({ cantSplit: true, children: r.map((v, i) => cell(v, widths[i], { borders: b, fill: zebra && ri % 2 ? C.paper : undefined, size: 19 })) })));
  return new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: widths, rows: trs });
}

// Two-column label / value form (empty value = a line to fill in).
function fields(pairs, labelFrac = 0.34) {
  return table({ cols: [labelFrac, 1 - labelFrac], rows: pairs.map(([k, v]) => [`**${k}**`, v === undefined ? '' : v]) });
}

function signatures(left = `For ${FIRM.legal}`, right = 'For [Client legal name]') {
  const half = W / 2;
  const col = (who) => [P(`**${who}**`, { spacing: { after: 360 } }), P('Name: ______________________________'),
    P('Title: ______________________________'), P('Signature: __________________________', { spacing: { after: 120, before: 200 } }), P('Date: _______________________________')];
  return new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: [half, half], borders: noBorders,
    rows: [new D.TableRow({ cantSplit: true, children: [cell(col(left), half, { borders: noBorders }), cell(col(right), half, { borders: noBorders })] })] });
}

function note(text, fill = 'F3EEDF') {
  return new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: [W],
    rows: [new D.TableRow({ children: [cell((Array.isArray(text) ? text : [text]).map((t) => P(t, { run: { size: 19 }, spacing: { after: 60 } })), W,
      { fill, borders: { top: none, bottom: none, right: none, left: { style: D.BorderStyle.SINGLE, size: 18, color: C.brass } } })] })] });
}

const H = (level, text, extra = {}) => new D.Paragraph({ heading: level, children: runs(text), ...extra });

// Build the body from a block list.
function blocks(list) {
  const out = []; let clauseNo = 0;
  for (const b of list) {
    const [kind, a, c] = b;
    if (kind === 'h1') out.push(H(D.HeadingLevel.HEADING_1, a));
    else if (kind === 'h2') out.push(H(D.HeadingLevel.HEADING_2, a));
    else if (kind === 'h3') out.push(H(D.HeadingLevel.HEADING_3, a));
    else if (kind === 'p') out.push(P(a));
    else if (kind === 'small') out.push(P(a, { run: { size: 17, color: C.muted } }));
    else if (kind === 'bullets') a.forEach((t) => out.push(new D.Paragraph({ numbering: { reference: 'bul', level: 0 }, children: runs(t), spacing: { after: 60 } })));
    else if (kind === 'numbers') { const ref = 'num' + (++numSeq); numRefs.push(ref); a.forEach((t) => out.push(new D.Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { after: 60 } }))); }
    else if (kind === 'check') a.forEach((t) => out.push(new D.Paragraph({ children: [new D.TextRun({ text: '☐  ', color: C.indigo }), ...runs(t)], indent: { left: 360, hanging: 360 }, spacing: { after: 70 } })));
    else if (kind === 'table') { out.push(table(a)); out.push(P('', { spacing: { after: 60 } })); }
    else if (kind === 'fields') { out.push(fields(a, c)); out.push(P('', { spacing: { after: 60 } })); }
    else if (kind === 'note') { out.push(note(a)); out.push(P('', { spacing: { after: 60 } })); }
    else if (kind === 'sign') { out.push(P('', { spacing: { after: 200 } })); out.push(signatures(a, c)); }
    else if (kind === 'lines') { const lb = { top: none, left: none, right: none, bottom: thin };
      out.push(new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: [W], borders: noBorders,
        rows: Array.from({ length: a }, () => new D.TableRow({ height: { value: 440, rule: D.HeightRule.ATLEAST }, children: [new D.TableCell({ width: { size: W, type: D.WidthType.DXA }, borders: lb, children: [new D.Paragraph({ children: [] })] })] })) }));
      out.push(P('', { spacing: { after: 60 } })); }
    else if (kind === 'pb') out.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    else if (kind === 'clauses') a.forEach((cl) => {
      clauseNo += 1;
      out.push(H(D.HeadingLevel.HEADING_2, `${clauseNo}. ${cl.t}`));
      const ps = cl.p || [];
      ps.forEach((t, i) => out.push(ps.length > 1 ? new D.Paragraph({ children: [new D.TextRun({ text: `${clauseNo}.${i + 1}  `, bold: true }), ...runs(t)], indent: { left: 567, hanging: 567 }, spacing: { after: 100 } }) : P(t)));
      if (cl.bullets) cl.bullets.forEach((t) => out.push(new D.Paragraph({ numbering: { reference: 'bul', level: 1 }, children: runs(t), spacing: { after: 60 } })));
    });
    else throw new Error('unknown block ' + kind);
  }
  return out;
}
let numSeq = 0; let numRefs = [];

// Navy letterhead band across the full page width, with the white logo.
function header(title) {
  const lw = Math.round(PAGE_W * 0.5); const rw = PAGE_W - lw;
  const ln = { line: 240, lineRule: D.LineRuleType.AUTO };
  const logo = new D.Paragraph({ spacing: { ...ln, after: 0 }, children: [new D.ImageRun({ type: 'png', data: LOGO, transformation: { width: 168, height: 36 }, altText: { title: 'Akouete & Partners', description: 'Akouete & Partners logo', name: 'logo' } })] });
  const right = new D.Paragraph({ alignment: D.AlignmentType.RIGHT, spacing: { ...ln, after: 0 }, children: [new D.TextRun({ text: title || '', size: 16, color: 'C3CAE0' })] });
  const shade = { type: D.ShadingType.CLEAR, color: 'auto', fill: C.navy };
  const b = { top: none, left: none, right: none, bottom: { style: D.BorderStyle.SINGLE, size: 18, color: C.brass } };
  const mk = (kid, w, left, rightM) => new D.TableCell({ children: [kid], width: { size: w, type: D.WidthType.DXA }, shading: shade, borders: b, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 0, bottom: 0, left, right: rightM } });
  return new D.Header({ children: [new D.Table({ width: { size: PAGE_W, type: D.WidthType.DXA }, columnWidths: [lw, rw], borders: noBorders, indent: { size: -MARGIN, type: D.WidthType.DXA },
    rows: [new D.TableRow({ height: { value: 1080, rule: D.HeightRule.EXACT }, children: [mk(logo, lw, MARGIN, 0), mk(right, rw, 0, MARGIN)] })] }), new D.Paragraph({ spacing: { after: 0 }, children: [] })] });
}
function footer(letterhead) {
  const line1 = `${FIRM.legal} · ${FIRM.address} · ${FIRM.phone} · ${FIRM.email} · ${FIRM.web}`;
  const kids = [new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 40 }, children: [new D.TextRun({ text: FIRM.tagline, size: 15, italics: true, bold: true, color: C.brass })] }),
    new D.Paragraph({ alignment: D.AlignmentType.CENTER, border: { top: { style: D.BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } }, children: runs(line1, { size: 14, color: C.muted }), spacing: { after: 0 } })];
  if (letterhead) kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: runs(`${FIRM.rccm} · ${FIRM.nif}`, { size: 14, color: C.muted }) }));
  else kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ size: 14, color: C.muted, children: ['Page ', D.PageNumber.CURRENT, ' of ', D.PageNumber.TOTAL_PAGES] })] }));
  return new D.Footer({ children: kids });
}

function titleBlock(title, subtitle, meta) {
  const out = [new D.Paragraph({ children: [new D.TextRun({ text: title, bold: true, size: 40, color: C.navy, font: FONT })], spacing: { before: 120, after: 80 } })];
  if (subtitle) out.push(P(subtitle, { run: { size: 22, color: C.muted }, spacing: { after: 160 } }));
  if (meta) out.push(P(meta, { run: { size: 16, color: C.brassText }, spacing: { after: 240 } }));
  return out;
}

async function build({ file, title, subtitle, meta, body, letterhead = false, headerTitle }) {
  numSeq = 0; numRefs = [];
  const children = [...(title ? titleBlock(title, subtitle, meta) : []), ...blocks(body)];
  const doc = new D.Document({
    creator: FIRM.name, title: title || 'Letterhead', description: subtitle || '',
    styles: {
      default: { document: { run: { font: FONT, size: 21, color: C.text }, paragraph: { spacing: { line: 276 } } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true, color: C.navy }, paragraph: { spacing: { before: 320, after: 120 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 23, bold: true, color: C.indigo }, paragraph: { spacing: { before: 220, after: 90 }, keepNext: true, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 21, bold: true, color: C.brassText }, paragraph: { spacing: { before: 160, after: 60 }, keepNext: true, outlineLevel: 2 } },
      ],
    },
    numbering: { config: [
      { reference: 'bul', levels: [
        { level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } },
        { level: 1, format: D.LevelFormat.BULLET, text: '–', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 283 } } } }] },
      ...Array.from({ length: 30 }, (_, i) => ({ reference: 'num' + (i + 1), levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] })),
    ] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1700, bottom: 1300, left: MARGIN, right: MARGIN, header: 0, footer: 500 } } },
      headers: { default: header(headerTitle !== undefined ? headerTitle : title) }, footers: { default: footer(letterhead) }, children }],
  });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, await D.Packer.toBuffer(doc));
}

module.exports = { build };
