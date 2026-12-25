"""Christmas 2026 and New Year 2027 lead-generation emails (EN + FR), email-safe HTML for Brevo.
Usage: python3 social/src/seasonal_emails.py <outDir>"""
import sys, os, html
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
NAVY, GOLD, PAPER, GREY, INK = '#141C33', '#C9A24A', '#F3EEE4', '#5F6370', '#17181C'
SITE = 'https://www.akouetepartners.com'
IMG = {'X1-EN': 'https://static.wixstatic.com/media/ca7f08_3f6249bb76d1484fb78f45068be9970d~mv2.jpg', 'X1-FR': 'https://static.wixstatic.com/media/ca7f08_d84167fc5ca14c96b8badbfe672adf28~mv2.jpg',
       'N1-EN': 'https://static.wixstatic.com/media/ca7f08_6b5cc4b3777240599496a49c062a5234~mv2.jpg', 'N1-FR': 'https://static.wixstatic.com/media/ca7f08_f78f63fea2dd459a8327cc4c82adfb30~mv2.jpg'}
def utm(path, camp): return f'{SITE}/{path}?utm_source=brevo&utm_medium=email&utm_campaign={camp}'
FONT = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;"
SERIF = "font-family:Georgia,'Times New Roman',serif;"

E = {
 ('christmas', 'en'): dict(camp='christmas-2026', img='X1-EN', lang='en',
   subject='Our gift to you: the 25 tasks to automate first 🎁', preview='Merry Christmas from Akouete & Partners, plus a free checklist to start January with a quick win.',
   kicker='Merry Christmas', title='This Christmas, give your team the gift of <i>time</i>.',
   hello='Dear {{ contact.FIRSTNAME | default:"friend" }},',
   paras=['As the year closes, all of us at Akouete & Partners want to thank you and wish you, your team and your families a peaceful Christmas.',
          'Our gift this year is practical: <b>the Quick-Win Automation Checklist</b>. It lists the 25 tasks we see eating the most time in businesses across Africa, from re-typing invoices to answering the same WhatsApp questions every day, with the effort each one takes to automate.'],
   btn1=('Download the free checklist', 'guide.html'),
   box_t='Start January with one quick win', box_items=['Answer customers in minutes, day and night', 'Send invoices and reminders automatically', 'Get your Monday report by 9:00, without Excel'],
   box_p='Book a free 30-minute call in January. We\'ll look at your top 2–3 opportunities and give you a rough cost and timeline. No hard sell.',
   btn2=('Book my free January call', 'book.html'),
   close='Merry Christmas, and see you in the new year.', ps='P.S. Reply to this email with the one task you\'d love to stop doing in 2027. We read every reply.'),
 ('christmas', 'fr'): dict(camp='noel-2026', img='X1-FR', lang='fr',
   subject='Notre cadeau : les 25 tâches à automatiser en premier 🎁', preview='Joyeux Noël d\'Akouete & Partners, et une checklist gratuite pour démarrer janvier avec un gain rapide.',
   kicker='Joyeux Noël', title='Pour Noël, offrez à votre équipe du <i>temps</i>.',
   hello='Bonjour {{ contact.FIRSTNAME | default:"Madame, Monsieur" }},',
   paras=['Alors que l\'année se termine, toute l\'équipe d\'Akouete & Partners vous remercie et vous souhaite, à vous, à votre équipe et à vos proches, un joyeux Noël.',
          'Notre cadeau cette année est concret : <b>la checklist Automatisation</b>. Elle réunit les 25 tâches qui prennent le plus de temps dans les entreprises africaines, de la ressaisie des factures aux mêmes questions WhatsApp chaque jour, avec l\'effort nécessaire pour automatiser chacune.'],
   btn1=('Télécharger la checklist gratuite', 'guide.html'),
   box_t='Démarrez janvier avec un gain rapide', box_items=['Répondre aux clients en quelques minutes, jour et nuit', 'Envoyer factures et relances automatiquement', 'Recevoir le rapport du lundi à 9h, sans Excel'],
   box_p='Réservez un appel gratuit de 30 minutes en janvier. Nous regardons vos 2 ou 3 meilleures opportunités et vous donnons un coût et un délai indicatifs. Sans vente forcée.',
   btn2=('Réserver mon appel de janvier', 'book.html'),
   close='Joyeux Noël, et à l\'année prochaine.', ps='P.-S. Répondez à cet e-mail avec la tâche que vous aimeriez ne plus jamais faire en 2027. Nous lisons chaque réponse.'),
 ('newyear', 'en'): dict(camp='new-year-2027', img='N1-EN', lang='en',
   subject='3 business resolutions you can actually keep in 2027', preview='Happy New Year from Akouete & Partners. Less manual work, starting this month.',
   kicker='Happy New Year 2027', title='New year. <i>Less</i> manual work.',
   hello='Dear {{ contact.FIRSTNAME | default:"friend" }},',
   paras=['Happy New Year from all of us at Akouete & Partners. May 2027 bring you growth, good health and more time for what matters.',
          'Most resolutions fail because they rely on willpower. Business resolutions work when a system keeps them for you. Here are three we can help you keep this year:'],
   btn1=None,
   box_t='Your 2027 business resolutions', box_items=['<b>Answer every customer in minutes.</b> An AI assistant on WhatsApp or your website replies day and night.', '<b>Send every invoice the same day.</b> Invoices and polite reminders go out on their own.', '<b>Have the Monday report ready by 9:00.</b> The numbers arrive in your inbox, no Sunday evenings in Excel.'],
   box_p='Pick one. In a free 30-minute call we\'ll tell you what it takes, what it costs and how fast you can have it. Or start with our 14-day pilot: one process, real results, USD 1,500.',
   btn2=('Book a free 30-minute call', 'book.html'),
   close='Here\'s to a practical, productive 2027.', ps='P.S. Not ready for a call? Get the free checklist of 25 tasks to automate first: ', ps_link=('akouetepartners.com/guide.html', 'guide.html')),
 ('newyear', 'fr'): dict(camp='bonne-annee-2027', img='N1-FR', lang='fr',
   subject='3 bonnes résolutions business à vraiment tenir en 2027', preview='Bonne année d\'Akouete & Partners. Moins de tâches manuelles, dès ce mois-ci.',
   kicker='Bonne année 2027', title='Nouvelle année. <i>Moins</i> de tâches manuelles.',
   hello='Bonjour {{ contact.FIRSTNAME | default:"Madame, Monsieur" }},',
   paras=['Toute l\'équipe d\'Akouete & Partners vous souhaite une très bonne année. Que 2027 vous apporte croissance, santé et plus de temps pour l\'essentiel.',
          'La plupart des résolutions échouent parce qu\'elles reposent sur la volonté. En entreprise, elles tiennent quand un système les tient pour vous. En voici trois que nous pouvons vous aider à tenir cette année :'],
   btn1=None,
   box_t='Vos bonnes résolutions 2027', box_items=['<b>Répondre à chaque client en quelques minutes.</b> Un assistant IA sur WhatsApp ou votre site répond jour et nuit.', '<b>Envoyer chaque facture le jour même.</b> Factures et relances polies partent toutes seules.', '<b>Avoir le rapport du lundi à 9h.</b> Les chiffres arrivent dans votre boîte, fini les dimanches soir sur Excel.'],
   box_p='Choisissez-en une. Lors d\'un appel gratuit de 30 minutes, nous vous disons ce qu\'il faut, combien cela coûte et en combien de temps. Ou commencez par notre pilote de 14 jours : un processus, de vrais résultats, 1 500 USD.',
   btn2=('Réserver un appel gratuit de 30 min', 'book.html'),
   close='À une année 2027 concrète et productive.', ps='P.-S. Pas encore prêt pour un appel ? Recevez la checklist gratuite des 25 tâches à automatiser en premier : ', ps_link=('akouetepartners.com/guide.html', 'guide.html')),
}
FOOT = {'en': ('Practical Solutions for Businesses', 'Akouete & Partners · Lome, Republic of Togo · Offices in Lome, Nairobi, Cairo and Abuja', 'You are receiving this email because you are in contact with Akouete & Partners.', 'Unsubscribe'),
        'fr': ('Des solutions concrètes pour les entreprises', 'Akouete & Partners · Lome, République du Togo · Bureaux à Lome, Nairobi, Le Caire et Abuja', 'Vous recevez cet e-mail car vous êtes en contact avec Akouete & Partners.', 'Se désabonner')}
SIG = {'en': 'Managing Partner', 'fr': 'Managing Partner'}

def button(text, href, primary=True):
    bg, col, bd = (GOLD, NAVY, GOLD) if primary else ('#FFFFFF', NAVY, NAVY)
    return f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px"><tr><td align="center" bgcolor="{bg}" style="border-radius:6px;border:2px solid {bd}">
<a href="{href}" target="_blank" style="display:inline-block;padding:14px 28px;{FONT}font-size:16px;font-weight:bold;color:{col};text-decoration:none;border-radius:6px">{text} &rarr;</a></td></tr></table>'''

def build(e):
    L = e['lang']; f = FOOT[L]
    title = e['title'].replace('<i>', f'<i style="color:{GOLD}">')
    items = ''.join(f'''<tr><td width="30" valign="top" style="padding:6px 0;{FONT}font-size:18px;color:{GOLD};font-weight:bold">&#10003;</td><td style="padding:6px 0;{FONT}font-size:15px;line-height:22px;color:{INK}">{t}</td></tr>''' for t in e['box_items'])
    paras = ''.join(f'<p style="margin:0 0 16px;{FONT}font-size:16px;line-height:25px;color:{INK}">{p}</p>' for p in e['paras'])
    b1 = button(e['btn1'][0], utm(e['btn1'][1], e['camp'])) if e.get('btn1') else ''
    ps = html.escape(e['ps']).replace('&#x27;', "'")
    if e.get('ps_link'): ps += f'<a href="{utm(e["ps_link"][1], e["camp"])}" style="color:{NAVY};font-weight:bold">{e["ps_link"][0]}</a>'
    social = ''.join(f'<a href="{u}" style="text-decoration:none;margin:0 6px"><img src="{SITE}/img/icon-{n}.png" width="26" height="26" alt="{n}" style="border:0;vertical-align:middle"></a>'
                     for n, u in (('linkedin', 'https://www.linkedin.com/company/akouete-partners'), ('facebook', 'https://www.facebook.com/profile.php?id=61597663192928'), ('instagram', 'https://www.instagram.com/akouete_partners')))
    return f'''<!DOCTYPE html>
<html lang="{L}" xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<title>{html.escape(e['subject'])}</title>
<style>@media (max-width:620px){{.wrap{{width:100%!important}}.pad{{padding-left:22px!important;padding-right:22px!important}}.h1{{font-size:30px!important;line-height:36px!important}}}}</style></head>
<body style="margin:0;padding:0;background:{PAPER}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{html.escape(e['preview'])}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{PAPER}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;background:#FFFFFF;border-radius:10px;overflow:hidden">
<tr><td bgcolor="{NAVY}" style="padding:22px 32px" class="pad"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><a href="{utm('', e['camp'])}"><img src="{SITE}/img/email-logo.png" height="40" width="75" alt="Akouete &amp; Partners" style="display:block;border:0;height:40px;width:auto"></a></td>
<td align="right" style="{SERIF}font-style:italic;font-size:14px;color:{GOLD}">{f[0]}</td></tr></table></td></tr>
<tr><td><a href="{utm('', e['camp'])}"><img src="{IMG[e['img']]}" width="600" alt="{html.escape(e['kicker'])}" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>
<tr><td class="pad" style="padding:34px 40px 8px">
<p style="margin:0 0 8px;{FONT}font-size:12px;letter-spacing:3px;text-transform:uppercase;font-weight:bold;color:{GOLD}">{e['kicker']}</p>
<h1 class="h1" style="margin:0 0 22px;{SERIF}font-weight:normal;font-size:36px;line-height:42px;color:{NAVY}">{title}</h1>
<p style="margin:0 0 16px;{FONT}font-size:16px;line-height:25px;color:{INK}">{e['hello']}</p>{paras}{b1}</td></tr>
<tr><td class="pad" style="padding:18px 40px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{PAPER}" style="border-left:4px solid {GOLD};border-radius:6px"><tr><td style="padding:22px 24px">
<p style="margin:0 0 10px;{SERIF}font-size:22px;line-height:28px;color:{NAVY}">{e['box_t']}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">{items}</table>
<p style="margin:14px 0 8px;{FONT}font-size:15px;line-height:23px;color:{INK}">{e['box_p']}</p>{button(e['btn2'][0], utm(e['btn2'][1], e['camp']), primary=not e.get('btn1'))}</td></tr></table></td></tr>
<tr><td class="pad" style="padding:22px 40px 30px">
<p style="margin:0 0 18px;{FONT}font-size:16px;line-height:25px;color:{INK}">{e['close']}</p>
<p style="margin:0;{FONT}font-size:16px;line-height:22px;color:{NAVY};font-weight:bold">Kenneth Togbo</p>
<p style="margin:0 0 18px;{FONT}font-size:14px;line-height:20px;color:{GREY}">{SIG[L]}, Akouete &amp; Partners<br><a href="mailto:clients@akouetepartners.com" style="color:{GREY}">clients@akouetepartners.com</a> · <a href="tel:+201551145805" style="color:{GREY}">+201551145805</a></p>
<p style="margin:0;padding-top:16px;border-top:1px solid #EEE9DE;{FONT}font-size:14px;line-height:22px;color:{GREY}">{ps}</p></td></tr>
<tr><td bgcolor="{NAVY}" align="center" class="pad" style="padding:24px 32px">
<p style="margin:0 0 12px">{social}</p>
<p style="margin:0 0 6px;{SERIF}font-style:italic;font-size:14px;color:{GOLD}">{f[0]}</p>
<p style="margin:0 0 6px;{FONT}font-size:12px;line-height:18px;color:#C9CCD6">{f[1]}<br><a href="{SITE}" style="color:#C9CCD6">www.akouetepartners.com</a></p>
<p style="margin:0;{FONT}font-size:11px;line-height:17px;color:#9A9FAE">{f[2]} <a href="{{{{ unsubscribe }}}}" style="color:#C9CCD6">{f[3]}</a></p></td></tr>
</table></td></tr></table></body></html>'''

import json
meta = {}
for (k, L), e in E.items():
    name = f'{k}-{L.upper()}.html'
    open(os.path.join(OUT, name), 'w').write(build(e)); meta[name] = {'subject': e['subject'], 'preview': e['preview']}
json.dump(meta, open(os.path.join(OUT, 'subjects.json'), 'w'), indent=1, ensure_ascii=False)
print('built', list(meta))
