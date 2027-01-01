import os, sys, math, random, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, "/home/user/valentine/tools"); from icons import icon
W, H = 1080, 1920
FD = "/home/user/valentine/tools/fonts"
def F(n, s): return ImageFont.truetype(os.path.join(FD, n), s)
BIG, BOLD = "Montserrat-ExtraBold.ttf", "Inter-ExtraBold2.ttf"
YEL, BLK, WHT, GRN, NAVY = (245, 196, 0), (17, 17, 17), (255, 255, 255), (0, 135, 81), (14, 42, 71)
os.makedirs("illustrations", exist_ok=True); os.makedirs("transitions", exist_ok=True); os.makedirs("sfx", exist_ok=True)
random.seed(3)

def tw(d, s, f): b = d.textbbox((0, 0), s, font=f); return b[2] - b[0], b[3] - b[1]
def ctext(d, y, s, f, fill, stroke=0, sc=BLK):
    w, h = tw(d, s, f); d.text(((W - w) // 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sc)
def grain(im, a=10):
    n = Image.effect_noise(im.size, 40).convert("L"); n = Image.merge("RGBA", (n, n, n, Image.new("L", im.size, a)))
    im.alpha_composite(n); return im

# ---------- yellow torn-paper band (overlay, lower third, below the face)
def band(key, big, small):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); b = Image.new("RGBA", (W + 200, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    top = [(x, 20 + random.randint(-14, 14)) for x in range(0, W + 201, 24)]
    bot = [(x, 400 + random.randint(-14, 14)) for x in range(W + 200, -1, -24)]
    d.polygon(top + bot, fill=YEL + (255,))
    f = F(BIG, 230 if len(big) < 6 else 190); w, h = tw(d, big, f)
    sh = Image.new("RGBA", b.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text(((W + 200 - w) // 2 + 6, 40 + 8), big, font=f, fill=(0, 0, 0, 110))
    b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6))); d.text(((W + 200 - w) // 2, 40), big, font=f, fill=WHT)
    f2 = F(BIG, 62); w2, _ = tw(d, small, f2); d.text(((W + 200 - w2) // 2, 300), small, font=f2, fill=WHT, stroke_width=0)
    b = b.rotate(-3, resample=Image.BICUBIC, expand=False)
    im.alpha_composite(b, (-100, 1400)); im.save(f"illustrations/{key}.png")

# ---------- black word card (full screen)
def black(key, small, big, size=190):
    im = Image.new("RGBA", (W, H), (12, 12, 12, 255)); grain(im, 14); d = ImageDraw.Draw(im)
    ctext(d, 700, small, F(BOLD, 56), (220, 220, 220)); f = F(BIG, size)
    while tw(d, big, f)[0] > W - 80: size -= 10; f = F(BIG, size)
    ctext(d, 790, big, f, WHT); im.convert("RGB").save(f"illustrations/{key}.png")

# ---------- number badge (overlay, top-left)
def badge(n):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((70, 230, 250, 410), 34, fill=(0, 0, 0, 255)); d.rounded_rectangle((60, 220, 240, 400), 34, fill=YEL + (255,))
    f = F(BIG, 150); w, h = tw(d, str(n), f); d.text((150 - w // 2, 222), str(n), font=f, fill=BLK)
    im.save(f"illustrations/badge_{n}.png")

# ---------- simple flat drawings
def cassava(d, x, y, L=420, ang=-20, th=90):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); px, py = -uy, ux; pts = []
    for i in range(41):
        t = i / 40; r = th * math.sin(math.pi * min(1, t * 1.15)) ** 0.7 * (1 - 0.6 * t)
        pts.append((x + ux * L * t + px * r, y + uy * L * t + py * r))
    for i in range(40, -1, -1):
        t = i / 40; r = th * math.sin(math.pi * min(1, t * 1.15)) ** 0.7 * (1 - 0.6 * t)
        pts.append((x + ux * L * t - px * r, y + uy * L * t - py * r))
    d.polygon(pts, fill=(120, 72, 38)); 
    for k in range(1, 6):
        t = k / 6.5; cx, cy = x + ux * L * t, y + uy * L * t; r = th * 0.8 * (1 - 0.6 * t)
        d.line([(cx + px * r, cy + py * r), (cx - px * r, cy - py * r)], fill=(92, 52, 26), width=5)
    d.ellipse((x - th * 0.55, y - th * 0.55, x + th * 0.55, y + th * 0.55), fill=(248, 240, 222), outline=(92, 52, 26), width=6)
def sack(d, x, y, w, h, label, col=(226, 208, 170)):
    d.polygon([(x + 20, y), (x + w - 20, y), (x + w, y + h), (x, y + h)], fill=col, outline=(120, 100, 70))
    d.rectangle((x + 30, y - 30, x + w - 30, y + 10), fill=col, outline=(120, 100, 70))
    f = F(BIG, 46); tw_, _ = tw(d, label, f); d.rectangle((x + 20, y + h * 0.38, x + w - 20, y + h * 0.38 + 70), fill=WHT)
    d.text((x + (w - tw_) // 2, y + h * 0.38 + 8), label, font=f, fill=BLK)
def chips(d, x, y, n=22):
    for _ in range(n):
        cx, cy = x + random.randint(-150, 150), y + random.randint(-40, 40); s = random.randint(34, 52)
        d.rounded_rectangle((cx, cy, cx + s, cy + s * 0.7), 10, fill=(245, 236, 210), outline=(180, 160, 120), width=3)
def card(key, word, draw_fn, sub=None):
    im = Image.new("RGBA", (W, H), (12, 12, 12, 255)); grain(im, 14); d = ImageDraw.Draw(im)
    d.rounded_rectangle((120, 380, 960, 1000), 40, fill=(250, 246, 236)); draw_fn(d)
    if sub: ctext(d, 1080, sub, F(BOLD, 52), (220, 220, 220))
    f = F(BIG, 150)
    while tw(d, word, f)[0] > W - 90: f = F(BIG, f.size - 10)
    ctext(d, 1160, word, f, WHT); im.convert("RGB").save(f"illustrations/{key}.png")
def draw_chips(d):
    sack(d, 560, 560, 300, 360, "STARCH"); chips(d, 360, 800); cassava(d, 210, 520, 300, 10, 60)
def draw_garri(d):
    for i, (x, lab) in enumerate([(200, "GARRI"), (470, "FLOUR"), (740, "TAPIOCA")]):
        d.rounded_rectangle((x - 110, 520, x + 110, 900), 30, fill=WHT, outline=(60, 60, 60), width=5)
        d.rectangle((x - 110, 560, x - 40, 860), fill=GRN); d.rectangle((x + 40, 560, x + 110, 860), fill=GRN)
        f = F(BIG, 34 if len(lab) > 5 else 40); w_, _ = tw(d, lab, f); d.text((x - w_ // 2, 690), lab, font=f, fill=BLK)
    d.text((355, 930), "EXPORT-READY · BRANDED", font=F(BOLD, 34), fill=(90, 90, 90))
def draw_factory(d):
    ic = icon("factory", 360, (40, 40, 40)); d._image.alpha_composite(ic, (360, 480))
    sack(d, 150, 700, 190, 220, "FLOUR"); sack(d, 740, 700, 200, 220, "STARCH")
def draw_ethanol(d):
    for x, col in [(360, (70, 130, 200)), (620, (200, 120, 40))]:
        d.rounded_rectangle((x - 20, 460, x + 20, 540), 8, fill=(60, 60, 60))
        d.rounded_rectangle((x - 80, 540, x + 80, 920), 40, fill=col); d.rectangle((x - 60, 650, x + 60, 760), fill=WHT)
        d.text((x - 44, 685), "ETOH", font=F(BIG, 34), fill=BLK)
    cassava(d, 150, 880, 230, -15, 45)
def ladder():
    im = Image.new("RGBA", (W, H), (242, 238, 228, 255)); grain(im, 10); d = ImageDraw.Draw(im)
    d.text((80, 240), "THE CASSAVA LADDER", font=F(BOLD, 40), fill=(90, 90, 90)); d.line((80, 300, 1000, 300), fill=(60, 60, 60), width=3)
    d.text((80, 330), "The money is in", font=F(BIG, 74), fill=BLK); d.text((80, 420), "what you make.", font=F(BIG, 74), fill=GRN)
    steps = ["Raw root", "Chips", "Flour", "Starch", "Syrup", "Ethanol"]
    for i, s in enumerate(steps):
        x, y = 90 + i * 135, 1460 - i * 160; f = F(BIG, 48); w_, _ = tw(d, s, f)
        d.rectangle((x + 8, y + 8, x + w_ + 48, y + 98), fill=BLK); d.rectangle((x, y, x + w_ + 40, y + 90), fill=WHT, outline=BLK, width=4)
        d.text((x + 20, y + 14), s, font=f, fill=BLK)
    d.line((320, 1590, 1000, 870), fill=GRN, width=10); d.polygon([(1012, 857), (962, 872), (997, 907)], fill=GRN)
    d.text((640, 1330), "price goes up", font=F(BOLD, 48), fill=GRN)
    flag = [(100, 1580), (100, 1660)]; d.rectangle((96, 1580, 104, 1700), fill=BLK)
    d.rectangle((104, 1580, 134, 1630), fill=GRN); d.rectangle((134, 1580, 164, 1630), fill=WHT, outline=BLK); d.rectangle((164, 1580, 194, 1630), fill=GRN)
    d.text((220, 1640), "Nigeria today: here", font=F(BOLD, 44), fill=(179, 23, 0))
    im.convert("RGB").save("illustrations/ladder.png")
def checklist(k):
    im = Image.new("RGBA", (W, H), (242, 238, 228, 255)); grain(im, 10); d = ImageDraw.Draw(im)
    d.text((80, 260), "WHERE TO START", font=F(BOLD, 44), fill=(90, 90, 90)); d.line((80, 325, 1000, 325), fill=(60, 60, 60), width=3)
    items = [("NACCIMA", "buyers · partners · trade missions"), ("NEPC", "export registration · market data"), ("EXPORT BANK", "Fidelity Bank · NEXIM Bank")]
    for i, (a, b) in enumerate(items):
        y = 420 + i * 360; on = i < k; col = WHT if on else (230, 226, 216)
        d.rounded_rectangle((90, y + 10, 1000, y + 300), 30, fill=(0, 0, 0) if on else (210, 206, 196)); d.rounded_rectangle((80, y, 990, y + 290), 30, fill=col, outline=BLK if on else (190, 186, 176), width=4)
        d.ellipse((120, y + 90, 230, y + 200), fill=YEL if on else (210, 206, 196)); d.text((158, y + 100), str(i + 1), font=F(BIG, 80), fill=BLK)
        d.text((270, y + 60), a, font=F(BIG, 84), fill=BLK if on else (170, 166, 156)); d.text((272, y + 180), b, font=F(BOLD, 42), fill=(70, 70, 70) if on else (180, 176, 166))
        if on: d.line([(880, y + 150), (910, y + 185), (960, y + 110)], fill=GRN, width=14)
    if k == 3:
        d.rounded_rectangle((80, 1520, 990, 1660), 30, fill=YEL); ctext(d, 1555, "Ask for pre-shipment finance", F(BIG, 56), BLK)
    im.convert("RGB").save(f"illustrations/checklist_{k}.png")
def endcard():
    im = Image.new("RGBA", (W, H), (250, 250, 250, 255)); d = ImageDraw.Draw(im)
    ph = "/home/user/valentine/africa54/assets/headshot.png"
    if os.path.exists(ph):
        p = Image.open(ph).convert("RGBA").resize((360, 360)); m = Image.new("L", (360, 360), 0); ImageDraw.Draw(m).ellipse((0, 0, 359, 359), fill=255)
        d.ellipse((350, 470, 730, 850), fill=YEL); im.paste(p, (360, 480), m)
    ctext(d, 900, "Kenneth Togbo", F(BIG, 88), BLK); ctext(d, 1010, "@kenneth_togbo · Trade & Finance", F(BOLD, 44), (90, 90, 90))
    d.rounded_rectangle((200, 1130, 880, 1250), 60, fill=YEL); ctext(d, 1150, "AFRICA IN 54 · DAY 1", F(BIG, 60), BLK)
    ctext(d, 1330, "Tomorrow:", F(BOLD, 54), (90, 90, 90)); ctext(d, 1400, "EGYPT", F(BIG, 150), BLK)
    im.convert("RGB").save("illustrations/endcard.png")

if __name__ == '__main__': band("band_63M", "63M", "tonnes of cassava a year"); band("band_3B", "$3B+", "Thailand's cassava exports")
if __name__ == '__main__': band("band_1pct", "<1%", "what Nigeria exports"); band("band_17B", "$1.7B", "China's cassava imports a year")
if __name__ == '__main__': black("black_export", "a huge opportunity to", "EXPORT"); black("black_afcfta", "tariffs coming down with the", "AfCFTA")
if __name__ == '__main__': black("black_factories", "Nigeria needs more", "FACTORIES")
if __name__ == '__main__': [badge(n) for n in range(1, 5)]
if __name__ == '__main__': card("illus_chips", "CHIPS & STARCH", draw_chips, "for China"); card("illus_garri", "GARRI & FLOUR", draw_garri, "for Africans abroad")
if __name__ == '__main__': card("illus_factory", "AFRICAN FACTORIES", draw_factory, "starch & quality flour"); card("illus_ethanol", "ETHANOL", draw_ethanol, "made from our own cassava")
if __name__ == '__main__': ladder(); [checklist(k) for k in (1, 2, 3)]; endcard()

# ---------- export-route transitions (1.5 s, 30 fps)
def route(key, dest, product, dpos):
    fr = f"transitions/_{key}"; os.makedirs(fr, exist_ok=True); N = 45; p0 = (230, 1380); p2 = dpos; p1 = ((p0[0] + p2[0]) / 2 - 80, min(p0[1], p2[1]) - 260)
    ship = icon("ship", 150, WHT)
    def bz(t): return tuple((1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i] for i in range(2))
    for k in range(N):
        t = k / (N - 1); e = t * t * (3 - 2 * t)
        im = Image.new("RGBA", (W, H), NAVY + (255,)); d = ImageDraw.Draw(im)
        for gx in range(0, W, 60):
            for gy in range(0, H, 60): d.point((gx, gy), fill=(40, 80, 120))
        d.text((80, 240), "EXPORT ROUTE", font=F(BOLD, 44), fill=YEL)
        f = F(BIG, 96)
        while tw(d, "LAGOS     " + dest, f)[0] > W - 140: f = F(BIG, f.size - 6)
        d.text((80, 300), "LAGOS", font=f, fill=WHT); ax = 80 + tw(d, "LAGOS ", f)[0]; ay = 300 + int(f.size * 0.62); aw = int(f.size * 0.8)
        d.line((ax, ay, ax + aw, ay), fill=YEL, width=max(8, f.size // 9)); d.polygon([(ax + aw + 14, ay), (ax + aw - 18, ay - 22), (ax + aw - 18, ay + 22)], fill=YEL)
        d.text((ax + aw + 40, 300), dest, font=f, fill=WHT)
        pts = [bz(i / 100) for i in range(int(e * 100) + 1)]
        for i in range(0, len(pts) - 1, 4): d.line([pts[i], pts[min(i + 2, len(pts) - 1)]], fill=YEL, width=10)
        d.ellipse((p0[0] - 26, p0[1] - 26, p0[0] + 26, p0[1] + 26), fill=GRN, outline=WHT, width=6); d.text((p0[0] - 80, p0[1] + 40), "LAGOS", font=F(BIG, 48), fill=WHT)
        if e > 0.92:
            r = int(34 * min(1, (e - 0.92) / 0.08 * 1.2)); d.ellipse((p2[0] - r, p2[1] - r, p2[0] + r, p2[1] + r), fill=YEL, outline=WHT, width=6)
        sx, sy = bz(e); im.alpha_composite(ship, (int(sx - 75), int(sy - 110)))
        cw = int(tw(d, product, F(BIG, 56))[0] + 80); a = min(1, max(0, (t - 0.2) / 0.3))
        box = Image.new("RGBA", (cw, 110), YEL + (int(255 * a),)); bd = ImageDraw.Draw(box); bd.text((40, 20), product, font=F(BIG, 56), fill=BLK + (int(255 * a),))
        im.alpha_composite(box, ((W - cw) // 2, 1620)); im.convert("RGB").save(f"{fr}/{k:03d}.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{fr}/%03d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", f"transitions/{key}.mp4"], check=True)
    Image.open(f"{fr}/{N-1:03d}.png").save(f"illustrations/{key}.png")
if __name__ == '__main__': route("route_china", "CHINA", "chips & starch", (860, 700))
if __name__ == '__main__': route("route_diaspora", "UK · US · CANADA", "garri & cassava flour", (870, 640))
if __name__ == '__main__': route("route_africa", "ACROSS AFRICA", "starch & quality flour", (850, 1080))
if __name__ == '__main__': print("assets ok")
