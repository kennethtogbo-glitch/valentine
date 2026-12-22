"""Builds one Word document with the on-image text and every caption for all 180 posts.
Usage: python3 social/src/captions_doc.py <out.docx>"""
import sys, os, runpy, tempfile
from docx import Document
from docx.shared import Pt, RGBColor, Cm, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
sys.argv = ['calendar.py', os.path.join(tempfile.mkdtemp(), 'cal.xlsx')]
cal = runpy.run_path(os.path.join(HERE, 'calendar.py'))
seq, days, caption, hook, CTA, FORMAT, TIME, files = (cal[k] for k in ('seq', 'days', 'caption', 'hook', 'CTA', 'FORMAT', 'TIME', 'files'))
GUIDE, BOOK = cal['GUIDE'], cal['BOOK']
NAVY, GOLD, GREY = RGBColor(0x14, 0x1C, 0x33), RGBColor(0xC9, 0xA2, 0x4A), RGBColor(0x5A, 0x60, 0x70)
plain = lambda t: (t or '').replace('*', '')

FIXED = {
    'magnet': ('Lead magnet slide', 'Comment GUIDE to get the free checklist: The Quick-Win Automation Checklist, 25 processes to automate first. Or download it at akouetepartners.com/guide.html',
               'Commentez GUIDE pour recevoir la checklist gratuite : La checklist Automatisation, 25 processus à automatiser en premier. Ou téléchargez-la sur akouetepartners.com/guide.html'),
    'call': ('Booking slide', 'Ready to start? Book a free 30-minute call. 30 min · free · English or French. akouetepartners.com/book.html',
             'Prêt à commencer ? Réservez un appel gratuit de 30 min. 30 min · gratuit · français ou anglais. akouetepartners.com/book.html'),
    'price': ('Offer card', 'The 14-day pilot · USD 1,500 · Low risk\n✓ One AI agent or automation\n✓ Built on tools you keep\n✓ Tested on real work\n✓ Results report on day 14\nAll prices in USD',
              'Le pilote de 14 jours · 1 500 USD · Faible risque\n✓ Un agent IA ou une automatisation\n✓ Sur des outils que vous gardez\n✓ Testé sur de vrais cas\n✓ Rapport de résultats au jour 14\nTous les prix en USD'),
}
LABEL = {'kicker': 'Kicker', 'title': 'Title', 'sub': 'Subtitle', 'h': 'Heading', 'b': 'Body', 'hook': 'Hook', 'foot': 'Footer line', 'text': 'Text',
         'big': 'Headline', 'small': 'Small text', 'label': 'Label', 'items': 'List', 'before': 'Before', 'after': 'After', 'lines': 'Lines',
         'rows': 'Rows', 'total': 'Total', 'q': 'Question', 'quote': 'Quote', 'left': 'Left side', 'right': 'Right side', 'n': 'Item', 'd': 'Detail'}
SKIP = {'id', 'fw', 'service', 'type', 'kind', 'caption', 'time', 'slides', 'scenes'}

def fmt(v):
    if isinstance(v, list):
        return '\n'.join('• ' + plain(' | '.join(i) if isinstance(i, list) else str(i)) for i in v)
    return plain(str(v))

def walk(o, label, out):
    if isinstance(o, dict):
        if 'en' in o and 'fr' in o:
            out.append((label, fmt(o['en']), fmt(o['fr']))); return
        for k, v in o.items():
            if k in SKIP: continue
            walk(v, (label + ' · ' if label and k in ('big', 'label', 'items', 'n', 'd') and label in ('Left side', 'Right side') else '') + LABEL.get(k, k.capitalize()), out)
    elif isinstance(o, list):
        if o and all(isinstance(m, list) and len(m) == 2 and m[0] in ('c', 'a') and isinstance(m[1], dict) for m in o):
            for role, t in o:
                out.append(('Customer' if role == 'c' else 'Assistant', fmt(t['en']), fmt(t['fr'])))
        else:
            for v in o: walk(v, label, out)

def creative_rows(k, x):
    rows = []
    if k == 'Carousel':
        r = []; walk(x['cover'], '', r); rows += [('Slide 1 (cover) · ' + a, b, c) for a, b, c in r]
        for i, s in enumerate(x['slides'], 2):
            r = []; walk(s, '', r); rows += [(f'Slide {i} · ' + a, b, c) for a, b, c in r]
        n = len(x['slides']) + 2
        rows += [(f'Slide {n} · ' + FIXED['magnet'][0], *FIXED['magnet'][1:]), (f'Slide {n + 1} · ' + FIXED['call'][0], *FIXED['call'][1:])]
    elif k == 'Video':
        for i, s in enumerate(x['scenes'], 1):
            if s['kind'] in FIXED: rows.append((f'Scene {i} · ' + FIXED[s['kind']][0], *FIXED[s['kind']][1:])); continue
            r = []; walk(s, '', r); rows += [(f'Scene {i} · ' + a, b, c) for a, b, c in r]
    else:
        if x.get('type') == 'price': rows.append(FIXED['price'])
        walk(x, '', rows)
        rows.append(('Bottom strip', 'Free checklist: comment GUIDE · Book a call: akouetepartners.com', 'Checklist gratuite : commentez GUIDE · Appel : akouetepartners.com'))
    return rows

# ---------- document helpers ----------
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Mm(210), Mm(297)
for m in ('left_margin', 'right_margin'): setattr(sec, m, Cm(2))
sec.top_margin, sec.bottom_margin = Cm(1.8), Cm(1.8)
st = doc.styles['Normal']; st.font.name = 'Lato'; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Lato')
for name, size in (('Heading 1', 18), ('Heading 2', 13), ('Heading 3', 11)):
    h = doc.styles[name]; h.font.name = 'Lato'; h.font.size = Pt(size); h.font.bold = True; h.font.color.rgb = NAVY

def shade(cell, hexfill):
    tcPr = cell._tc.get_or_add_tcPr(); s = OxmlElement('w:shd')
    s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), hexfill); tcPr.append(s)

def para(text='', bold=False, color=None, size=None, italic=False, align=None, after=4):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(after)
    if align: p.alignment = align
    if text:
        r = p.add_run(text); r.bold = bold; r.italic = italic
        if color: r.font.color.rgb = color
        if size: r.font.size = Pt(size)
    return p

def text_cell(cell, text, bold=False, color=None, size=9.5):
    cell.text = ''
    lines = text.split('\n')
    for i, line in enumerate(lines):
        p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
        p.paragraph_format.space_after = Pt(1)
        r = p.add_run(line); r.bold = bold; r.font.size = Pt(size)
        if color: r.font.color.rgb = color

def fix_widths(t, widths):
    t.autofit = False
    tblPr = t._tbl.tblPr; lay = OxmlElement('w:tblLayout'); lay.set(qn('w:type'), 'fixed'); tblPr.append(lay)
    for gc, w in zip(t._tbl.tblGrid.findall(qn('w:gridCol')), widths): gc.set(qn('w:w'), str(int(w * 567)))
    for row in t.rows:
        for i, w in enumerate(widths): row.cells[i].width = Cm(w)

def table(header, rows, widths, head_fill='141C33', zebra=True):
    t = doc.add_table(rows=1, cols=len(header)); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(header):
        c = t.rows[0].cells[i]; text_cell(c, h, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF)); shade(c, head_fill)
    for j, row in enumerate(rows):
        cells = t.add_row().cells
        for i, v in enumerate(row):
            text_cell(cells[i], str(v), bold=(i == 0 and len(header) == 3))
            if zebra and j % 2: shade(cells[i], 'F6F4EE')
    fix_widths(t, widths)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

def caption_box(title, text, fill):
    t = doc.add_table(rows=1, cols=1); t.style = 'Table Grid'
    c = t.rows[0].cells[0]; shade(c, fill)
    text_cell(c, title, bold=True, color=NAVY, size=9)
    for line in text.split('\n'):
        p = c.add_paragraph(); p.paragraph_format.space_after = Pt(1)
        r = p.add_run(line); r.font.size = Pt(10)
    trPr = t.rows[0]._tr.get_or_add_trPr(); cs = OxmlElement('w:cantSplit'); trPr.append(cs)
    fix_widths(t, [17])
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

# footer with motto
fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = fp.add_run('Practical Solutions for Businesses'); r.italic = True; r.bold = True; r.font.size = Pt(8); r.font.color.rgb = GOLD
fp2 = sec.footer.add_paragraph(); fp2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = fp2.add_run('Akouete & Partners · www.akouetepartners.com · clients@akouetepartners.com'); r.font.size = Pt(7.5); r.font.color.rgb = GREY

# ---------- cover ----------
logo = os.path.join(HERE, 'logo-horizontal.png')
p = para(align=WD_ALIGN_PARAGRAPH.LEFT, after=30)
if os.path.exists(logo): p.add_run().add_picture(logo, width=Cm(7))
para('SOCIAL MEDIA CONTENT', bold=True, color=GOLD, size=11, after=2)
para('Posts and captions: 180 posts', bold=True, color=NAVY, size=26, after=4)
para('LinkedIn · Facebook · Instagram · English and French', color=GREY, size=13, after=2)
para(f'{days[0].strftime("%A %d %B %Y")} to {days[-1].strftime("%A %d %B %Y")}', color=GREY, size=13, after=18)
table(['What', 'Detail'], [
    ['Posts', f'{len(seq)} designs × 3 platforms = {len(seq) * 3} posts (15 carousels, 30 single posts, 15 short videos)'],
    ['Languages', 'Each day is planned in one language (alternating English and French). Every post also has the full caption in the other language, so you can run both.'],
    ['Posting times (Cairo)', 'LinkedIn 09:00 · Facebook 13:00 · Instagram 18:00'],
    ['Caption structure', 'Hook (first line, stops the scroll) → value → save line → lead-magnet CTA → booking CTA → hashtags'],
    ['Lead magnet CTA', 'Comment GUIDE, or download the free checklist at ' + GUIDE],
    ['Conversion CTA', 'Book a free 30-minute discovery call at ' + BOOK],
    ['LinkedIn', 'Keep links out of the post. Paste the "first comment" text as the first comment straight after posting.'],
    ['Instagram', 'Links in captions are not clickable: put a link page with "Free checklist" and "Book a call" in the bio.'],
    ['Videos', 'Videos are silent: add a trending sound in the app before posting.'],
], [4, 13])

doc.add_heading('Replies for people who comment GUIDE', level=2)
table(['', 'English', 'Français'], [
    ['Public reply to the comment', 'Sent! Check your DMs 📩', "C'est envoyé ! Regardez vos messages 📩"],
    ['Direct message', f'Hi [first name], thanks for your comment! Here is the free Quick-Win Automation Checklist: {GUIDE}\n\nTick the processes that cost you the most time. If you want a second opinion on your top 3, book a free 30-minute call: {BOOK}',
     f'Bonjour [prénom], merci pour votre commentaire ! Voici la checklist Automatisation gratuite : {GUIDE}\n\nCochez les processus qui vous prennent le plus de temps. Pour un avis sur votre top 3, réservez un appel gratuit de 30 minutes : {BOOK}'],
    ['Follow-up after 3 days (no booking)', f'Hi [first name], did the checklist help? Most teams find 2–3 quick wins in it. Happy to look at yours in a free 30-minute call: {BOOK}',
     f'Bonjour [prénom], la checklist vous a-t-elle été utile ? La plupart des équipes y trouvent 2 ou 3 gains rapides. Regardons les vôtres lors d\'un appel gratuit de 30 minutes : {BOOK}'],
], [3.6, 6.7, 6.7])

doc.add_heading('Overview', level=2)
ov = []
for i, ((k, x), d) in enumerate(zip(seq, days)):
    L = 'en' if i % 2 == 0 else 'fr'
    ov.append([str(i + 1), d.strftime('%a %d %b %Y'), x['id'], k, 'EN' if L == 'en' else 'FR', hook(k, x, L)])
table(['Day', 'Date', 'ID', 'Type', 'Lang', 'Hook'], ov, [1.1, 2.7, 1.3, 1.9, 1.4, 8.6])

# ---------- per post ----------
PLAT_FILL = {'LinkedIn': 'F1F5FC', 'Facebook': 'F3F5FB', 'Instagram': 'FCF4F7'}
for i, ((k, x), d) in enumerate(zip(seq, days)):
    L = 'en' if i % 2 == 0 else 'fr'; O = 'fr' if L == 'en' else 'en'
    LN = {'en': 'English', 'fr': 'Français'}
    doc.add_page_break()
    para(f'DAY {i + 1} OF {len(seq)} · {d.strftime("%A %d %B %Y").upper()}', bold=True, color=GOLD, size=9, after=2)
    doc.add_heading(f'{x["id"]} · {k} · {hook(k, x, L)}', level=1)
    table(['Detail', ''], [
        ['Main language that day', LN[L]],
        ['Viral framework', x['fw']], ['Service', x['service']],
        ['Hook (EN)', hook(k, x, 'en')], ['Hook (FR)', hook(k, x, 'fr')],
        ['Format', ' · '.join(f'{p}: {FORMAT[k][p]}' for p in ('LinkedIn', 'Facebook', 'Instagram'))],
        ['Files', f'EN: {files(k, x, "en", "Instagram")}\nFR: {files(k, x, "fr", "Instagram")}\nLinkedIn carousel PDF: {files(k, x, L, "LinkedIn")}' if k == 'Carousel' else f'EN: {files(k, x, "en", "Instagram")}\nFR: {files(k, x, "fr", "Instagram")}'],
    ], [4, 13], zebra=False)
    doc.add_heading('Text on the design', level=3)
    table(['Element', 'English', 'Français'], creative_rows(k, x), [3.6, 6.7, 6.7])
    doc.add_heading('Captions', level=3)
    for plat in ('LinkedIn', 'Facebook', 'Instagram'):
        for lang in (L, O):
            caption_box(f'{plat} · {TIME[plat]} Cairo · {LN[lang]}' + (' (main)' if lang == L else ' (other language)'), caption(k, x, lang, plat), PLAT_FILL[plat])
        if plat == 'LinkedIn':
            caption_box('LinkedIn · first comment (post it straight after publishing)', CTA[L]['first'] + '\n\n' + CTA[O]['first'], 'F3EEDF')

doc.core_properties.title = 'Social Media Posts and Captions – Akouete & Partners'
doc.core_properties.author = 'Akouete & Partners'
doc.save(OUT)
print('saved', OUT, len(seq), 'designs')
