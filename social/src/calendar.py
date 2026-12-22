"""Builds the 3-month bilingual content calendar (180 posts) for content v2.
Usage: python3 social/src/calendar.py <out.xlsx>
Each creative names its viral framework. Every caption = hook, value, lead-magnet CTA, booking CTA, hashtags."""
import json, sys, subprocess, os, datetime as dt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require(process.argv[1])))", os.path.join(HERE, 'content.js')]))
OUT = sys.argv[1]
BOOK = 'https://www.akouetepartners.com/book.html'
GUIDE = 'https://www.akouetepartners.com/guide.html'
NAVY, GOLD = '141C33', 'C9A24A'
plain = lambda t: (t or '').replace('*', '').replace('\n', ' ')

TAGS = {
    'AI agents': (['#AIAgents', '#WhatsAppBusiness', '#CustomerService'], ['#AgentsIA', '#WhatsAppBusiness', '#ServiceClient']),
    'Workflow automation': (['#Automation', '#WorkflowAutomation', '#Productivity'], ['#Automatisation', '#Productivite', '#Processus']),
    'Business operations': (['#BusinessOperations', '#Operations', '#SMEs'], ['#Operations', '#PME', '#Gestion']),
    'AI and systems project management': (['#ProjectManagement', '#CRM', '#DigitalTransformation'], ['#GestionDeProjet', '#CRM', '#TransformationDigitale']),
    'AI consulting and training': (['#AIStrategy', '#AITraining', '#FutureOfWork'], ['#StrategieIA', '#FormationIA', '#FuturDuTravail']),
}
BASE = {'en': ['#AkouetePartners', '#PracticalSolutions', '#AfricaBusiness', '#AI'], 'fr': ['#AkouetePartners', '#SolutionsConcretes', '#EntreprisesAfricaines', '#IA']}
IG_EXTRA = {'en': ['#SmallBusiness', '#Entrepreneur', '#Lagos', '#Nairobi', '#Accra', '#Cairo'], 'fr': ['#Entrepreneuriat', '#Abidjan', '#Dakar', '#Lome', '#Douala', '#Kinshasa']}

def tags(service, L, n):
    t = next((v[0 if L == 'en' else 1] for k, v in TAGS.items() if k.lower() in service.lower() or service.lower() in k.lower()), [])
    seen, out = set(), []
    for h in t + BASE[L] + IG_EXTRA[L]:
        if h.lower() not in seen:
            seen.add(h.lower()); out.append(h)
    return ' '.join(out[:n])

sys.path.insert(0, HERE)
from hooks import HOOKS

def hook(k, x, L):
    if x['id'] in HOOKS:
        return HOOKS[x['id']][0 if L == 'en' else 1]
    if k == 'Carousel':
        return plain(x['cover']['title'][L])
    if k == 'Video':
        sc = next((s for s in x['scenes'] if 'text' in s), None)
        return plain(sc['text'][L]) if sc else plain(x['caption'][L]).split('. ')[0] + '.'
    for key in ('hook', 'title', 'q', 'quote', 'text', 'big'):
        v = x.get(key)
        if isinstance(v, dict) and L in v:
            return plain(v[L])
    return plain(x['caption'][L]).split('. ')[0].rstrip('.') + '.'

CTA = {
  'en': {
    'Instagram': ['💬 Comment GUIDE and we\'ll send you the free checklist: 25 processes to automate first.', '📅 Want help with yours? Book a free 30-minute call (link in bio).'],
    'Facebook': ['💬 Comment GUIDE for the free checklist, or download it here: ' + GUIDE, '📅 Book a free 30-minute discovery call: ' + BOOK],
    'LinkedIn': ['🎁 Free checklist, 25 processes to automate first: link in the first comment.', '📅 Prefer to talk it through? Book a free 30-minute call (also in the comments).'],
    'first': '🎁 Free checklist: ' + GUIDE + '\n📅 Book a free 30-minute call: ' + BOOK,
    'save': '💾 Save this for your next team meeting.', 'carousel': 'Swipe through 👉', 'video': 'Watch to the end 👀',
  },
  'fr': {
    'Instagram': ['💬 Commentez GUIDE et nous vous envoyons la checklist gratuite : 25 processus à automatiser en premier.', '📅 Besoin d\'aide pour les vôtres ? Réservez un appel gratuit de 30 minutes (lien en bio).'],
    'Facebook': ['💬 Commentez GUIDE pour recevoir la checklist gratuite, ou téléchargez-la ici : ' + GUIDE, '📅 Réservez un appel découverte gratuit de 30 minutes : ' + BOOK],
    'LinkedIn': ['🎁 Checklist gratuite, 25 processus à automatiser en premier : lien en premier commentaire.', '📅 Vous préférez en parler ? Réservez un appel gratuit de 30 minutes (lien aussi en commentaire).'],
    'first': '🎁 Checklist gratuite : ' + GUIDE + '\n📅 Appel gratuit de 30 minutes : ' + BOOK,
    'save': '💾 Enregistrez ce post pour votre prochaine réunion d\'équipe.', 'carousel': 'Faites défiler 👉', 'video': 'Regardez jusqu\'à la fin 👀',
  },
}

def caption(k, x, L, plat):
    c = CTA[L]
    h = hook(k, x, L)
    body = plain(x['caption'][L])
    lines = [h, '']
    if k == 'Carousel': lines.append(c['carousel'])
    if k == 'Video': lines.append(c['video'])
    lines += [body, '']
    if k == 'Carousel' or x.get('type') in ('checklist', 'note'): lines += [c['save'], '']
    lines += c[plat] + ['', tags(x['service'], L, {'LinkedIn': 4, 'Facebook': 3, 'Instagram': 12}[plat])]
    return '\n'.join(l for i, l in enumerate(lines) if not (l == '' and i and lines[i - 1] == ''))

car, pos, vid = list(data['carousels']), list(data['posts']), list(data['videos'])
pattern = ['Carousel', 'Post', 'Video', 'Post', 'Carousel', 'Post', 'Carousel', 'Video', 'Post', 'Carousel', 'Post', 'Video']
seq, i = [], 0
while car or pos or vid:
    k = pattern[i % len(pattern)]; i += 1
    src = {'Carousel': car, 'Post': pos, 'Video': vid}[k]
    if src: seq.append((k, src.pop(0)))
intro = next(j for j, (k, x) in enumerate(seq) if x['id'] == 'K15')
seq.insert(0, seq.pop(intro))

skip = {dt.date(2026, 12, 25), dt.date(2027, 1, 1)}
days, d = [], dt.date(2026, 12, 14)
while len(days) < len(seq):
    if d.weekday() < 5 and d not in skip: days.append(d)
    d += dt.timedelta(days=1)

FORMAT = {
    'Carousel': {'LinkedIn': 'Document carousel (upload the PDF)', 'Facebook': 'Multi-image post (all slides)', 'Instagram': 'Carousel (all slides, 4:5)'},
    'Post': {'LinkedIn': 'Image post', 'Facebook': 'Image post', 'Instagram': 'Feed post (4:5)'},
    'Video': {'LinkedIn': 'Native video', 'Facebook': 'Reel', 'Instagram': 'Reel (set the cover image)'},
}
TIME = {'LinkedIn': '09:00', 'Facebook': '13:00', 'Instagram': '18:00'}

def files(k, x, L, plat):
    U, i = L.upper(), x['id']
    if k == 'Carousel':
        return f"{U}/Carousels/{i}/{i}-{U}-LinkedIn.pdf" if plat == 'LinkedIn' else f"{U}/Carousels/{i}/{i}-{U}-01.jpg … (all slides)"
    if k == 'Video':
        return f"{U}/Videos/{i}-{U}.mp4" + ('' if plat == 'LinkedIn' else f" (cover {i}-{U}-cover.jpg)")
    return f"{U}/Posts/{i}-{U}.jpg"

wb = Workbook()
ws = wb.active; ws.title = 'Calendar'
hdr = ['#', 'Date', 'Day', 'Time (Cairo)', 'Platform', 'Language', 'Type', 'Format', 'Creative ID', 'Viral framework', 'Service', 'Hook (first line)', 'File', 'Caption', 'First comment (LinkedIn)', 'Other-language file', 'Other-language caption', 'Status']
ws.append(hdr)
thin = Side(style='thin', color='DDDDDD')
n = 0
for idx, ((k, x), day) in enumerate(zip(seq, days)):
    L = 'en' if idx % 2 == 0 else 'fr'
    O = 'fr' if L == 'en' else 'en'
    for plat in ('LinkedIn', 'Facebook', 'Instagram'):
        n += 1
        ws.append([n, day, day.strftime('%a'), TIME[plat], plat, 'English' if L == 'en' else 'Français', k, FORMAT[k][plat], x['id'], x['fw'], x['service'],
                   hook(k, x, L), files(k, x, L, plat), caption(k, x, L, plat), CTA[L]['first'] if plat == 'LinkedIn' else '',
                   files(k, x, O, plat), caption(k, x, O, plat), 'Planned'])
widths = [5, 12, 6, 9, 10, 10, 9, 24, 9, 24, 22, 40, 34, 70, 40, 34, 70, 10]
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
LINK = BOOK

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
        ['Two CTAs on every post', 'Lead magnet: free checklist (comment GUIDE / ' + GUIDE + ') · Conversion: book a free 30-minute call (' + BOOK + ')'], ['Languages', 'Alternates English and French day by day; every row also has the other-language file and caption'], ['Comment GUIDE', 'Reply to each GUIDE comment with a DM containing ' + GUIDE + ' (manually, or automate it with ManyChat or Meta Business Suite automations)'], ['Motto', 'Practical Solutions for Businesses'],
        ['Instagram link', 'Put a link page in the Instagram bio with both links: the free checklist and Book a call'],
        ['LinkedIn links', 'Post the links in the first comment (column O): LinkedIn shows posts without links to more people'], ['LinkedIn carousels', 'Use "Add a document" and upload the PDF so it shows as a swipeable carousel'],
        ['Reels and videos', 'Add a trending or royalty-free sound in the app before posting; the videos are silent so you can pick the sound of the week'],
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
