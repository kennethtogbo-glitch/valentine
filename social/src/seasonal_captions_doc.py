"""Word document with the Christmas 2026 and New Year 2027 post captions (EN + FR) and email subjects.
Usage: python3 social/src/seasonal_captions_doc.py <imagesDir> <out.docx>"""
import sys, os, re
from docx import Document
from docx.shared import Pt, RGBColor, Cm, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
IMG, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
NAVY, GOLD, GREY = RGBColor(0x14, 0x1C, 0x33), RGBColor(0xC9, 0xA2, 0x4A), RGBColor(0x5A, 0x60, 0x70)
GUIDE, BOOK = 'https://www.akouetepartners.com/guide.html', 'https://www.akouetepartners.com/book.html'
POSTS = [
 ('Christmas', 'Post on 24–25 December', [
  ('A', 'The gift of time', 'X1', 'Navy background, gold gift box with a clock in the bow.'),
  ('B', 'Circuit tree', 'X2', 'Light background, Christmas tree drawn as circuit lines and gold dots.')], {
  'LinkedIn · English': ("This Christmas, the best gift you can give your team is time. 🎁\n\nThank you to every client, partner and friend who worked with us this year. From our offices in Lome, Nairobi, Cairo and Abuja, we wish you and your families a peaceful Christmas and a well-earned rest.\n\nOur gift to you: the free Quick-Win Automation Checklist, 25 tasks to automate first (link in the first comment).\n\nMerry Christmas from all of us at Akouete & Partners.\n#MerryChristmas #AkouetePartners #PracticalSolutions #AfricaBusiness", f"🎁 Free checklist: {GUIDE}"),
  'LinkedIn · Français': ("Pour Noël, le plus beau cadeau à offrir à votre équipe, c'est du temps. 🎁\n\nMerci à chaque client, partenaire et ami qui a travaillé avec nous cette année. Depuis nos bureaux de Lome, Nairobi, Le Caire et Abuja, nous vous souhaitons, à vous et à vos proches, un joyeux Noël et un repos bien mérité.\n\nNotre cadeau : la checklist Automatisation gratuite, 25 tâches à automatiser en premier (lien en premier commentaire).\n\nJoyeux Noël de toute l'équipe d'Akouete & Partners.\n#JoyeuxNoel #AkouetePartners #SolutionsConcretes #Afrique", f"🎁 Checklist gratuite : {GUIDE}"),
  'Instagram · English': ("Merry Christmas from Akouete & Partners 🎄✨\nThank you for an incredible year. Rest, celebrate, and enjoy the people who matter most.\n🎁 Our gift: comment GUIDE and we'll send you the free checklist of 25 tasks to automate first.\n#MerryChristmas #AkouetePartners #PracticalSolutions #AfricaBusiness #Lome #Nairobi #Cairo #Abuja", None),
  'Instagram · Français': ("Joyeux Noël de la part d'Akouete & Partners 🎄✨\nMerci pour cette belle année. Reposez-vous, célébrez, et profitez de ceux qui comptent.\n🎁 Notre cadeau : commentez GUIDE et recevez la checklist gratuite des 25 tâches à automatiser en premier.\n#JoyeuxNoel #AkouetePartners #SolutionsConcretes #Afrique #Lome #Nairobi #LeCaire #Abuja", None)}),
 ('New Year 2027', 'Post on 31 December – 1 January', [
  ('A', '2027', 'N1', 'Navy background, large gold 2027 with fireworks.'),
  ('B', 'Resolutions', 'N2', 'Light background, checklist of business resolutions.')], {
  'LinkedIn · English': ("New year. Less manual work. ✨\n\nHappy New Year from all of us at Akouete & Partners. May 2027 bring you growth, health and more time for what matters.\n\nThree business resolutions you can actually keep this year:\n✅ Answer every customer in minutes\n✅ Send every invoice the same day\n✅ Have the Monday report ready by 9:00\n\nPick one, and let's make it happen together. Book a free 30-minute call (link in the first comment).\n#HappyNewYear #2027 #AkouetePartners #PracticalSolutions #Automation", f"📅 Book a free 30-minute call: {BOOK}"),
  'LinkedIn · Français': ("Nouvelle année. Moins de tâches manuelles. ✨\n\nToute l'équipe d'Akouete & Partners vous souhaite une très bonne année. Que 2027 vous apporte croissance, santé et plus de temps pour l'essentiel.\n\nTrois bonnes résolutions business à vraiment tenir cette année :\n✅ Répondre à chaque client en quelques minutes\n✅ Envoyer chaque facture le jour même\n✅ Avoir le rapport du lundi prêt à 9h\n\nChoisissez-en une, et réalisons-la ensemble. Réservez un appel gratuit de 30 minutes (lien en premier commentaire).\n#BonneAnnee #2027 #AkouetePartners #SolutionsConcretes #Automatisation", f"📅 Appel gratuit de 30 minutes : {BOOK}"),
  'Instagram · English': ("Happy New Year 2027 from Akouete & Partners 🎆\nNew year, less manual work. Which resolution is yours? Tell us in the comments 👇\n📅 Book a free 30-minute call: link in bio.\n#HappyNewYear #2027 #AkouetePartners #PracticalSolutions #AfricaBusiness #Lome #Nairobi #Cairo #Abuja", None),
  'Instagram · Français': ("Bonne année 2027 de la part d'Akouete & Partners 🎆\nNouvelle année, moins de tâches manuelles. Quelle est votre résolution ? Dites-le-nous en commentaire 👇\n📅 Appel gratuit de 30 minutes : lien en bio.\n#BonneAnnee #2027 #AkouetePartners #SolutionsConcretes #Afrique #Lome #Nairobi #LeCaire #Abuja", None)}),
]
EMAILS = [('Christmas · English', 'Our gift to you: the 25 tasks to automate first 🎁', 'Merry Christmas from Akouete & Partners, plus a free checklist to start January with a quick win.'),
          ('Christmas · Français', 'Notre cadeau : les 25 tâches à automatiser en premier 🎁', "Joyeux Noël d'Akouete & Partners, et une checklist gratuite pour démarrer janvier avec un gain rapide."),
          ('New Year · English', '3 business resolutions you can actually keep in 2027', 'Happy New Year from Akouete & Partners. Less manual work, starting this month.'),
          ('New Year · Français', '3 bonnes résolutions business à vraiment tenir en 2027', "Bonne année d'Akouete & Partners. Moins de tâches manuelles, dès ce mois-ci.")]

doc = Document(); sec = doc.sections[0]
sec.page_width, sec.page_height = Mm(210), Mm(297)
sec.left_margin = sec.right_margin = Cm(2); sec.top_margin = sec.bottom_margin = Cm(1.8)
st = doc.styles['Normal']; st.font.name = 'Lato'; st.font.size = Pt(10.5); st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Lato')
for n, s in (('Heading 1', 20), ('Heading 2', 14), ('Heading 3', 11.5)):
    h = doc.styles[n]; h.font.name = 'Lato'; h.font.size = Pt(s); h.font.bold = True; h.font.color.rgb = NAVY
def shade(cell, fill):
    p = cell._tc.get_or_add_tcPr(); s = OxmlElement('w:shd'); s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), fill); p.append(s)
def para(t='', bold=False, color=None, size=None, italic=False, after=4, align=None):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(after)
    if align: p.alignment = align
    if t:
        r = p.add_run(t); r.bold = bold; r.italic = italic
        if color: r.font.color.rgb = color
        if size: r.font.size = Pt(size)
    return p
def box(title, text, fill):
    t = doc.add_table(rows=1, cols=1); t.style = 'Table Grid'; c = t.rows[0].cells[0]; shade(c, fill)
    c.paragraphs[0].add_run(title).bold = True; c.paragraphs[0].runs[0].font.color.rgb = NAVY; c.paragraphs[0].runs[0].font.size = Pt(9.5)
    for line in text.split('\n'):
        p = c.add_paragraph(); p.paragraph_format.space_after = Pt(1); p.add_run(line).font.size = Pt(10.5)
    tr = t.rows[0]._tr.get_or_add_trPr(); cs = OxmlElement('w:cantSplit'); tr.append(cs)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = fp.add_run('Practical Solutions for Businesses'); r.italic = True; r.bold = True; r.font.size = Pt(8); r.font.color.rgb = GOLD
fp2 = sec.footer.add_paragraph(); fp2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = fp2.add_run('Akouete & Partners · www.akouetepartners.com · clients@akouetepartners.com'); r.font.size = Pt(7.5); r.font.color.rgb = GREY

p = para(after=24); p.add_run().add_picture(os.path.join(HERE, 'logo-horizontal.png'), width=Cm(6.5))
para('SEASONAL POSTS', bold=True, color=GOLD, size=11, after=2)
para('Christmas 2026 and New Year 2027', bold=True, color=NAVY, size=24, after=4)
para('Captions for LinkedIn and Instagram · English and French', color=GREY, size=13, after=14)
for line in ['Pick ONE proposal for Christmas and ONE for the New Year. Each caption works with either proposal.',
             'Images are 1080 × 1350 px (4:5): use the same image on LinkedIn and Instagram. Files are in the zip in the same Drive folder.',
             'LinkedIn: keep the link out of the post and paste the "first comment" straight after publishing.',
             'Instagram: links in captions are not clickable, so point to the link in bio. Reply to every "GUIDE" comment with the checklist link: ' + GUIDE]:
    para('• ' + line, after=3)

for name, when, props, caps in POSTS:
    doc.add_page_break()
    doc.add_heading(name, level=1); para(when, color=GREY, italic=True, after=10)
    t = doc.add_table(rows=2, cols=2)
    for j, (letter, title, fid, desc) in enumerate(props):
        c = t.rows[0].cells[j]; c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        c.paragraphs[0].add_run().add_picture(os.path.join(IMG, f'{fid}-EN.png'), width=Cm(7.2))
        c2 = t.rows[1].cells[j]; c2.text = ''
        rr = c2.paragraphs[0].add_run(f'Proposal {letter} · {title}'); rr.bold = True; rr.font.color.rgb = NAVY
        c2.add_paragraph(desc).runs[0].font.size = Pt(9)
        c2.add_paragraph(f'Files: Proposal-{letter}-…-EN.png and -FR.png').runs[0].font.size = Pt(8.5)
    doc.add_page_break()
    doc.add_heading(f'{name} · captions', level=2)
    for label, (text, first) in caps.items():
        fill = 'F1F5FC' if label.startswith('LinkedIn') else 'FCF4F7'
        box(label, text, fill)
        if first: box(label.split(' · ')[0] + ' · first comment (' + label.split(' · ')[1] + ')', first, 'F3EEDF')

doc.add_page_break()
doc.add_heading('Emails (Brevo)', level=1)
t = doc.add_table(rows=1, cols=3); t.style = 'Table Grid'
for i, h in enumerate(['Email', 'Subject', 'Preview text']):
    c = t.rows[0].cells[i]; c.text = ''; r = c.paragraphs[0].add_run(h); r.bold = True; r.font.color.rgb = RGBColor(255, 255, 255); shade(c, '141C33')
for a, b, c_ in EMAILS:
    cells = t.add_row().cells
    for i, v in enumerate((a, b, c_)): cells[i].text = v
para(after=6)
for line in ['Brevo: the English Christmas email is already a draft ("Christmas 2026 – EN (draft)"). The other emails are in the zip as HTML files: Campaigns > Create campaign > Email > Paste your code.',
             'Send only to contacts who agreed to hear from you (clients, partners, website sign-ups), never to cold or event lists.',
             'Authenticate akouetepartners.com in Brevo before sending, or Gmail and Yahoo may send the email to spam.']:
    para('• ' + line, after=3)
doc.core_properties.title = 'Christmas and New Year posts – captions'; doc.core_properties.author = 'Akouete & Partners'
doc.save(OUT); print('saved', OUT)
