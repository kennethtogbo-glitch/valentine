# Extra assets for the 55-second cut: hook title, open-loop card, B-roll labels, progress bar, comment end card
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_assets import F, BIG, BOLD, YEL, BLK, WHT, GRN, W, H, tw, ctext
from rows import BROLL, DOCS12, BANKS
RED = (200, 30, 20)

def hook_title():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    y = 1380  # lower third, below the face and chest
    d.rounded_rectangle((70, y, 1010, y + 320), 36, fill=BLK + (235,))
    ctext(d, y + 30, "#1 CASSAVA PRODUCER", F(BIG, 74), YEL)
    ctext(d, y + 130, "ON EARTH", F(BIG, 74), WHT)
    d.rounded_rectangle((300, y + 230, 780, y + 300), 20, fill=RED); ctext(d, y + 238, "EXPORTS < 1%", F(BIG, 52), WHT)
    im.save("illustrations/hook_title.png")

def open_loop():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((70, 1380, 1010, 1700), 36, fill=YEL + (255,))
    ctext(d, 1410, "4 WAYS TO TURN CASSAVA", F(BIG, 62), BLK); ctext(d, 1490, "INTO DOLLARS", F(BIG, 62), BLK)
    d.rounded_rectangle((120, 1590, 960, 1670), 20, fill=BLK); ctext(d, 1603, "#4 SURPRISES MOST PEOPLE", F(BIG, 42), YEL)
    im.save("illustrations/open_loop.png")

def broll(key, label, what, terms):
    # label overlay used on top of the real clip in the final edit
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); f = F(BIG, 60)
    w, h = tw(d, label, f); x = (W - w) // 2 - 40
    d.rounded_rectangle((x, 180, x + w + 80, 290), 24, fill=BLK + (230,)); d.text((x + 40, 195), label, font=f, fill=YEL)
    im.save(f"illustrations/{key}_label.png")
    # placeholder frame for the animatic: says what footage goes here
    ph = Image.new("RGBA", (W, H), (58, 66, 72, 255)); pd = ImageDraw.Draw(ph)
    for y in range(0, H, 8): pd.line((0, y, W, y), fill=(52 + (y % 24 == 0) * 10, 60, 66))
    ctext(pd, 760, "REAL FOOTAGE", F(BIG, 90), WHT)
    import textwrap
    for i, l in enumerate(textwrap.wrap(what, 30)): ctext(pd, 900 + i * 62, l, F(BOLD, 46), (220, 220, 220))
    ctext(pd, 1160, "search: " + terms.split(" / ")[0], F(BOLD, 36), YEL)
    ph.alpha_composite(im); ph.convert("RGB").save(f"illustrations/{key}.png")

def progress(n):
    # "1/4 … 4/4" tracker at the top: keeps people watching to the last way
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i in range(4):
        x0 = 90 + i * 230; d.rounded_rectangle((x0, 70, x0 + 210, 92), 11, fill=(YEL + (255,)) if i < n else (255, 255, 255, 120))
    d.text((90, 104), f"{n}/4", font=F(BIG, 40), fill=WHT, stroke_width=4, stroke_fill=BLK)
    im.save(f"illustrations/progress_{n}.png")

CREAM = (242, 238, 228)
def panel(title):
    im = Image.new("RGBA", (W, H), CREAM + (255,)); d = ImageDraw.Draw(im)
    d.text((80, 200), title, font=F(BOLD, 44), fill=(90, 90, 90)); d.line((80, 265, 1000, 265), fill=(60, 60, 60), width=3)
    return im, d
def row_card(d, y, num, a, b, sub2=None, h=250):
    d.rounded_rectangle((90, y + 10, 1000, y + h + 10), 30, fill=BLK); d.rounded_rectangle((80, y, 990, y + h), 30, fill=WHT, outline=BLK, width=4)
    d.ellipse((115, y + h // 2 - 50, 215, y + h // 2 + 50), fill=YEL); w, _ = tw(d, str(num), F(BIG, 70)); d.text((165 - w // 2, y + h // 2 - 46), str(num), font=F(BIG, 70), fill=BLK)
    d.text((250, y + 35), a, font=F(BIG, 64), fill=BLK); d.text((252, y + 122), b, font=F(BOLD, 40), fill=(70, 70, 70))
    if sub2: d.text((252, y + 178), sub2, font=F(BIG, 40), fill=GRN)
def start_here():
    im, d = panel("WHERE TO START")
    row_card(d, 330, 1, "NEPC", "register as an exporter", "nepc.gov.ng")
    row_card(d, 640, 2, "NACCIMA", "buyers · partners · trade missions", "naccima.com")
    im.convert("RGB").save("illustrations/start_here.png")
def banks():
    im, d = panel("EXPORT FINANCE · 3 BANKS")
    for i, (n, p, u) in enumerate(BANKS): row_card(d, 330 + i * 330, i + 1, n, p, u)
    d.rounded_rectangle((80, 1380, 990, 1510), 30, fill=YEL); ctext(d, 1412, "Ask for pre-shipment finance", F(BIG, 56), BLK)
    ctext(d, 1560, "Full links in the caption", F(BOLD, 40), (90, 90, 90))
    im.convert("RGB").save("illustrations/banks.png")
def docs12():
    im = Image.new("RGBA", (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 150, 1020, 330), 30, fill=YEL)
    ctext(d, 168, "TIP OF THE DAY", F(BOLD, 40), BLK); ctext(d, 218, "12 DOCUMENTS TO EXPORT", F(BIG, 66), BLK)
    for i, (a, b) in enumerate(DOCS12):
        y = 370 + i * 112
        d.rounded_rectangle((70, y, 1010, y + 98), 18, fill=(246, 246, 244), outline=(225, 225, 220), width=2)
        d.ellipse((92, y + 19, 152, y + 79), fill=BLK); w, _ = tw(d, str(i + 1), F(BIG, 34)); d.text((122 - w // 2, y + 25), str(i + 1), font=F(BIG, 34), fill=YEL)
        d.text((175, y + 10), a, font=F(BIG, 42), fill=BLK); d.text((177, y + 60), b, font=F(BOLD, 28), fill=(95, 95, 95))
    d.rounded_rectangle((60, 1730, 1020, 1860), 30, fill=BLK)
    ctext(d, 1748, "SCREENSHOT THIS", F(BIG, 48), YEL); ctext(d, 1806, "or comment EXPORT for the list · @kenneth_togbo", F(BOLD, 30), WHT)
    im.convert("RGB").save("illustrations/docs12.png")
def endcard():
    im = Image.new("RGBA", (W, H), (250, 250, 250, 255)); d = ImageDraw.Draw(im)
    ph = "/home/user/valentine/africa54/assets/headshot.png"
    if os.path.exists(ph):
        p = Image.open(ph).convert("RGBA").resize((320, 320)); m = Image.new("L", (320, 320), 0); ImageDraw.Draw(m).ellipse((0, 0, 319, 319), fill=255)
        d.ellipse((370, 250, 710, 590), fill=YEL); im.paste(p, (380, 260), m)
    ctext(d, 630, "Kenneth Togbo", F(BIG, 80), BLK); ctext(d, 730, "@kenneth_togbo · Trade & Finance", F(BOLD, 42), (90, 90, 90))
    d.rounded_rectangle((140, 880, 940, 1180), 40, fill=YEL)
    ctext(d, 910, "COMMENT", F(BIG, 70), BLK); ctext(d, 1000, "EXPORT", F(BIG, 130), BLK)
    ctext(d, 1205, "and I'll send you the 12-document list", F(BOLD, 42), (60, 60, 60))
    d.rounded_rectangle((200, 1330, 880, 1450), 60, fill=BLK); ctext(d, 1352, "AFRICA IN 54 · DAY 1", F(BIG, 56), YEL)
    ctext(d, 1520, "Tomorrow:", F(BOLD, 50), (90, 90, 90)); ctext(d, 1585, "EGYPT", F(BIG, 140), BLK)
    im.convert("RGB").save("illustrations/endcard.png")

hook_title(); open_loop(); start_here(); banks(); docs12(); [broll(k, *v) for k, v in BROLL.items()]; [progress(n) for n in range(1, 5)]; endcard()
print("v2 assets ok")
