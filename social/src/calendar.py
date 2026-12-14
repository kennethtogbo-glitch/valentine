"""Builds the 3-month content calendar (180 posts) with captions per platform.
Usage: python3 social/src/calendar.py <content.json> <out.xlsx>"""
import json, sys, datetime as dt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

data = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
LINK = 'https://www.akouetepartners.com/book.html'
NAVY, GOLD = '141C33', 'C9A24A'

TAGS = {
    'AI agents': ['#AIAgents', '#WhatsAppBusiness', '#CustomerService'],
    'Workflow automation': ['#Automation', '#WorkflowAutomation', '#Productivity'],
    'Business operations': ['#BusinessOperations', '#Operations', '#SMEs'],
    'AI and systems project management': ['#ProjectManagement', '#CRM', '#DigitalTransformation'],
    'AI consulting and training': ['#AIStrategy', '#AITraining', '#FutureOfWork'],
}
BASE_EN = ['#AkouetePartners', '#PracticalSolutions', '#AfricaBusiness']
BASE_FR = ['#AkouetePartners', '#SolutionsConcretes', '#EntreprisesAfricaines', '#IA']
IG_EXTRA = ['#AI', '#ArtificialIntelligence', '#SmallBusiness', '#Entrepreneur', '#Lagos', '#Nairobi', '#Cairo', '#Lome', '#Abuja']

def tags(service, fr, n):
    t = [] if fr else next((v for k, v in TAGS.items() if k.lower() in service.lower() or service.lower() in k.lower()), ['#AI', '#Automation'])
    base = BASE_FR if fr else BASE_EN
    seen, out = set(), []
    for h in t + base + IG_EXTRA:
        if h.lower() not in seen:
            seen.add(h.lower()); out.append(h)
    return ' '.join(out[:n])

def bullets(x, kind):
    if kind == 'Carousel':
        return [p[0] for p in x['points']]
    if kind == 'Video':
        out = []
        for s in x['scenes']:
            if s['bg'] != 'cta':
                out.append(s['title'] + (': ' + ' · '.join(s['items']) if s.get('items') else ''))
        return out
    if x['type'] == 'compare':
        return [f"{x['left']['big']}: " + x['left']['items'][0].lower(), f"{x['right']['big']}: " + x['right']['items'][0].lower()]
    if x.get('items'):
        return [i['name'] + ' – ' + i['desc'] if isinstance(i, dict) else i for i in x['items']]
    return [x.get('sub', '')]

def caption(x, kind, platform):
    fr = x.get('lang') == 'fr'
    hook = x['hook']
    title = x.get('title') or ''
    bl = [b for b in bullets(x, kind) if b and b.strip().lower() != title.strip().lower()]
    if platform == 'LinkedIn':
        lines = [hook, '']
        if title and kind != 'Post' or x.get('type') in ('statement', 'tip'):
            lines.append(title + (' 👇' if kind == 'Carousel' else ''))
            lines.append('')
        lines += ['→ ' + b for b in bl[:6]]
        lines += ['', ("Envie de voir ce que cela donnerait chez vous ? Réservez un appel découverte de 30 minutes, gratuit : " if fr else "Want to see what this could look like in your business? Book a free 30-minute discovery call: ") + LINK,
                  '', tags(x['service'], fr, 5)]
        return '\n'.join(lines)
    if platform == 'Facebook':
        lines = [hook, '']
        lines += ['✅ ' + b for b in bl[:5]]
        lines += ['', ('👉 Réservez un appel découverte gratuit de 30 minutes : ' if fr else '👉 Book a free 30-minute discovery call: ') + LINK, '', tags(x['service'], fr, 3)]
        return '\n'.join(lines)
    # Instagram
    lines = [hook, '']
    lines += ['▪️ ' + b for b in bl[:5]]
    lines += ['', ('📅 Réservez votre appel découverte gratuit : lien dans la bio.' if fr else '📅 Book your free discovery call: link in bio.'),
              ('💾 Enregistrez ce post pour plus tard.' if fr else '💾 Save this post for later.'), '', tags(x['service'], fr, 12)]
    return '\n'.join(lines)

# Interleave: carousel, post, video, post, carousel, post ... (60 items)
car, pos, vid = list(data['carousels']), list(data['posts']), list(data['videos'])
pattern = ['Carousel', 'Post', 'Video', 'Post', 'Carousel', 'Post', 'Carousel', 'Video', 'Post', 'Carousel', 'Post', 'Video']
seq = []
i = 0
while car or pos or vid:
    k = pattern[i % len(pattern)]; i += 1
    src = {'Carousel': car, 'Post': pos, 'Video': vid}[k]
    if src:
        seq.append((k, src.pop(0)))
# brand intro first
intro = next(j for j, (k, x) in enumerate(seq) if x['id'] == 'P12')
seq.insert(0, seq.pop(intro))

# Weekdays from Mon 14 Dec 2026, skipping public holidays
skip = {dt.date(2026, 12, 25), dt.date(2027, 1, 1)}
days, d = [], dt.date(2026, 12, 14)
while len(days) < len(seq):
    if d.weekday() < 5 and d not in skip:
        days.append(d)
    d += dt.timedelta(days=1)

FORMAT = {
    'Carousel': {'LinkedIn': 'Document carousel (upload the PDF)', 'Facebook': 'Multi-image post (all slides)', 'Instagram': 'Carousel (all slides, 4:5)'},
    'Post': {'LinkedIn': 'Image post', 'Facebook': 'Image post', 'Instagram': 'Feed post (4:5)'},
    'Video': {'LinkedIn': 'Native video', 'Facebook': 'Reel', 'Instagram': 'Reel (use the cover image)'},
}
TIME = {'LinkedIn': '09:00', 'Facebook': '13:00', 'Instagram': '18:00'}

def files(k, x):
    if k == 'Carousel':
        n = len(x['points']) + 2
        return {'LinkedIn': f"Carousels/{x['id']}/{x['id']}-LinkedIn.pdf", 'other': f"Carousels/{x['id']}/{x['id']}-slide-1.png … slide-{n}.png"}
    if k == 'Video':
        return {'LinkedIn': f"Videos/{x['id']}.mp4", 'other': f"Videos/{x['id']}.mp4 (cover: Videos/{x['id']}-cover.png)"}
    return {'LinkedIn': f"Posts/{x['id']}.png", 'other': f"Posts/{x['id']}.png"}

wb = Workbook()
ws = wb.active; ws.title = 'Calendar'
hdr = ['#', 'Date', 'Day', 'Time (Cairo)', 'Platform', 'Type', 'Format', 'Creative ID', 'Title', 'Language', 'Service', 'File(s)', 'Caption', 'Status']
ws.append(hdr)
thin = Side(style='thin', color='DDDDDD')
n = 0
for (k, x), day in zip(seq, days):
    f = files(k, x)
    for plat in ('LinkedIn', 'Facebook', 'Instagram'):
        n += 1
        ws.append([n, day, day.strftime('%a'), TIME[plat], plat, k, FORMAT[k][plat], x['id'], x.get('title') or x.get('hook'),
                   'French' if x.get('lang') == 'fr' else 'English', x['service'], f['LinkedIn'] if plat == 'LinkedIn' else f['other'],
                   caption(x, k, plat), 'Planned'])
widths = [5, 12, 6, 10, 11, 10, 26, 10, 38, 10, 22, 40, 80, 10]
for i, w in enumerate(widths, 1):
    ws.column_dimensions[get_column_letter(i)].width = w
for c in ws[1]:
    c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=NAVY); c.alignment = Alignment(vertical='center', wrap_text=True)
PF = {'LinkedIn': 'E8F0FB', 'Facebook': 'EEF2FA', 'Instagram': 'FBEFF4'}
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(vertical='top', wrap_text=True); c.border = Border(bottom=thin)
    row[1].number_format = 'ddd d mmm yyyy'
    row[4].fill = PatternFill('solid', fgColor=PF[row[4].value])
ws.freeze_panes = 'C2'
ws.auto_filter.ref = ws.dimensions

# Summary
s = wb.create_sheet('Summary')
counts = {}
for k, x in seq:
    counts[k] = counts.get(k, 0) + 1
rows = [['Akouete & Partners – social media plan', ''], ['Period', f"{days[0]:%d %b %Y} – {days[-1]:%d %b %Y}"],
        ['Platforms', 'LinkedIn, Facebook, Instagram'], ['Creatives', len(seq)], ['Posts in total', n],
        ['Carousels', counts.get('Carousel', 0)], ['Single image posts', counts.get('Post', 0)], ['Short videos', counts.get('Video', 0)],
        ['Rhythm', 'One creative every weekday, posted on all three platforms'],
        ['Times (Cairo time)', 'LinkedIn 09:00 · Facebook 13:00 · Instagram 18:00'],
        ['Every post points to', LINK], ['Motto', 'Practical Solutions for Businesses'],
        ['Instagram link', 'Put the booking link in the Instagram bio (Instagram captions do not make links clickable)'],
        ['LinkedIn carousels', 'Use "Add a document" and upload the PDF so it shows as a swipeable carousel'],
        ['Reels and videos', 'Add a trending or royalty-free music track in the app before posting; the videos are silent'],
        ['Scheduling', 'Meta Business Suite (Facebook + Instagram, free) and LinkedIn\'s own scheduler, or HubSpot Social if you upgrade']]
for r in rows:
    s.append(r)
s.column_dimensions['A'].width = 24; s.column_dimensions['B'].width = 100
s['A1'].font = Font(bold=True, size=14, color=NAVY)
for r in s.iter_rows(min_row=2):
    r[0].font = Font(bold=True)
    r[1].alignment = Alignment(wrap_text=True)

# More ideas
m = wb.create_sheet('More content ideas')
m.append(['#', 'Format', 'Idea', 'Why it works'])
ideas = [
    ('Video', 'Screen recording: an AI agent answering a real WhatsApp question (use a demo account)', 'Shows the product working; builds trust'),
    ('Carousel', 'Client story: problem, what we built, results in numbers (with permission)', 'Case studies convert best'),
    ('Video', '"Day in the life" of a business before and after automation', 'Relatable, easy to share'),
    ('Post', 'Comparison: hiring an extra admin vs an automation (cost and time, honestly framed)', 'Clear value story like your reference post'),
    ('Carousel', '10 prompts every manager should save', 'Highly saveable; grows reach'),
    ('Post', 'Monthly "AI tool of the month" with one practical use', 'Positions you as a guide'),
    ('Video', 'Kenneth on camera: 3 mistakes companies make with AI (60 seconds)', 'Faces build trust faster than graphics'),
    ('Carousel', 'Glossary: AI agent, automation, CRM, API, workflow in plain words', 'Educates non-technical buyers'),
    ('Post', 'Poll: biggest operations headache this quarter', 'Engagement and market research'),
    ('Carousel', 'Checklist: preparing data for an AI project', 'Practical and saveable'),
    ('Video', 'Myth vs reality series (one myth per week)', 'Repeatable format'),
    ('Post', 'Event or webinar announcement: free 45-min "AI for SMEs" session', 'Builds a list of warm leads'),
    ('Carousel', 'Sector edition: AI for banks / retail / logistics / NGOs', 'Speaks directly to each target'),
    ('Post', 'Behind the scenes: our offices in Lome, Nairobi, Cairo and Abuja', 'Humanises the brand'),
    ('Video', 'Quick tutorial: automate one Google Sheet task in 60 seconds', 'Gives value away; earns follows'),
    ('Carousel', 'How we price: Starter, Pilot, Build, Run explained', 'Removes buying friction'),
    ('Post', 'Quote card from a client or partner', 'Social proof'),
    ('Carousel', 'WhatsApp Business: free vs API, what you need', 'Common question in Africa'),
    ('Video', 'Before/after of a messy spreadsheet becoming a dashboard', 'Very visual transformation'),
    ('Post', 'Milestone posts: 100 followers, first pilots delivered', 'Momentum and credibility'),
    ('Carousel', 'AI and data protection in Africa: 5 basics', 'Answers a key buyer worry'),
    ('Post', 'Holiday and seasonal greetings in French and English', 'Keeps the page alive'),
    ('Video', 'Founder Q&A: answer one comment question per week', 'Turns comments into content'),
    ('Carousel', 'The cost of doing nothing: hours lost per year to manual work', 'Creates urgency'),
    ('Post', 'Suite visual: your 5 services as app-style tiles (like the reference you shared)', 'Strong brand recall'),
]
for i, (f, idea, why) in enumerate(ideas, 1):
    m.append([i, f, idea, why])
for c in m[1]:
    c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=NAVY)
for col, w in zip('ABCD', [5, 12, 80, 45]):
    m.column_dimensions[col].width = w
for r in m.iter_rows(min_row=2):
    for c in r:
        c.alignment = Alignment(wrap_text=True, vertical='top')
wb.move_sheet('Summary', offset=-1)
wb.active = 0
wb.save(OUT)
print(n, 'posts', days[0], '→', days[-1])
