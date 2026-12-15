import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
from PIL import Image, ImageDraw, ImageFont
from icons import icon
FD = sys.argv[1]; OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920; RED, INK, CREAM, WHITE, GOLD = (179, 23, 0), (20, 20, 20), (239, 230, 218), (255, 255, 255), (196, 128, 0)
F = lambda n, s: ImageFont.truetype(os.path.join(FD, n), s)
ANTON = lambda s: F("Anton-Regular.ttf", s); INTERB = lambda s: F("Inter-Bold2.ttf", s); CAV = lambda s: F("Caveat-Bold.ttf", s)
def tw(d, s, f): b = d.textbbox((0, 0), s, font=f); return b[2] - b[0]
def ctext(d, y, s, f, col):
    w = tw(d, s, f)
    if w > W - 120: f = f.font_variant(size=int(f.size * (W - 120) / w)); w = tw(d, s, f)
    d.text(((W - w) // 2, y), s, font=f, fill=col)
def base(ic):
    im = Image.new("RGBA", (W, H), RED + (255,)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 26), fill=INK); d.rectangle((0, H - 26, W, H), fill=INK)
    ctext(d, 70, "TRADE TALKS · AFRICA'S FINANCE", INTERB(30), CREAM)
    g = icon(ic, 260, WHITE); im.alpha_composite(g, ((W - 260) // 2, 330)); return im, d
im, d = base("bank")
ctext(d, 680, "ACCORDING TO THE", INTERB(56), CREAM); ctext(d, 760, "AFRICAN", ANTON(200), WHITE); ctext(d, 990, "DEVELOPMENT BANK", ANTON(130), WHITE)
ctext(d, 1170, "report", CAV(90), GOLD); im.convert("RGB").save(os.path.join(OUT, "bg1.png"))
im, d = base("globe")
ctext(d, 680, "AFRICA'S", ANTON(200), WHITE); ctext(d, 900, "TRADE FINANCE GAP", ANTON(130), WHITE)
im.convert("RGB").save(os.path.join(OUT, "bg2.png"))
im, d = base("globe")
ctext(d, 650, "AFRICA'S TRADE FINANCE GAP", INTERB(52), CREAM); ctext(d, 730, "$80–100bn", ANTON(320), WHITE)
ctext(d, 1180, "between $80 and $100 billion", CAV(76), GOLD)
ctext(d, 1300, "Source: African Development Bank", INTERB(32), CREAM)
im.convert("RGB").save(os.path.join(OUT, "bg3.png"))
