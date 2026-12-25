import math, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
S = "/tmp/claude-0/s/638033688727/scratchpad"
FD = "/root/.fonts/"
OUT = "/home/user/valentine/greetings/"
GOLD = (233, 196, 106); CREAM = (255, 246, 228)

def F(n, s): return ImageFont.truetype(FD + n, s)

def grad(W, H, top, bot):
    g = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1)
        g.putpixel((0, y), tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return g.resize((W, H))

def glow(W, H, cx, cy, r, col, a):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col + (a,))
    return L.filter(ImageFilter.GaussianBlur(r * 0.6))

def bokeh(img, n, seed, cols):
    W, H = img.size; random.seed(seed)
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(n):
        x, y, r = random.randint(0, W), random.randint(0, H), random.randint(3, 26)
        c = random.choice(cols); d.ellipse((x - r, y - r, x + r, y + r), fill=c + (random.randint(30, 110),))
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(2.5)))

def snowflake(d, x, y, r, col, w=3):
    for k in range(6):
        a = math.pi / 3 * k; ex, ey = x + r * math.cos(a), y + r * math.sin(a)
        d.line((x, y, ex, ey), fill=col, width=w)
        for f in (0.55,):
            bx, by = x + r * f * math.cos(a), y + r * f * math.sin(a)
            for s in (-1, 1):
                b = a + s * math.pi / 4
                d.line((bx, by, bx + r * 0.3 * math.cos(b), by + r * 0.3 * math.sin(b)), fill=col, width=w)

def firework(d, x, y, r, col, rays=18, seed=0):
    random.seed(seed)
    for k in range(rays):
        a = 2 * math.pi * k / rays
        r0 = r * 0.25; r1 = r * random.uniform(0.75, 1.0)
        d.line((x + r0 * math.cos(a), y + r0 * math.sin(a), x + r1 * math.cos(a), y + r1 * math.sin(a)), fill=col, width=4)
        d.ellipse((x + r1 * math.cos(a) - 5, y + r1 * math.sin(a) - 5, x + r1 * math.cos(a) + 5, y + r1 * math.sin(a) + 5), fill=col)

def person(path, H, W, frac, xr):
    cut = Image.open(path).convert("RGBA"); cut = cut.crop(cut.getchannel("A").getbbox())
    rgb, al = cut.convert("RGB"), cut.getchannel("A")
    rgb = ImageEnhance.Brightness(rgb).enhance(1.06); rgb = ImageEnhance.Color(rgb).enhance(1.08)
    r, g, b = rgb.split(); r = r.point(lambda v: min(255, int(v * 1.04))); b = b.point(lambda v: int(v * 0.96))
    cut = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(2, 60, 2)); cut.putalpha(al)
    ph = int(H * frac); pw = int(cut.width * ph / cut.height); cut = cut.resize((pw, ph), Image.LANCZOS)
    a = cut.getchannel("A")
    outl = a.filter(ImageFilter.MaxFilter(15))
    edge = Image.new("RGBA", cut.size, (255, 255, 255, 0)); edge.putalpha(outl)
    sh = Image.new("RGBA", cut.size, (0, 0, 0, 0)); sh.putalpha(outl.point(lambda v: int(v * 0.45)))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    x = int(W * xr - pw / 2); y = H - ph
    return [(sh, (x + 14, y + 10)), (edge, (x, y)), (cut, (x, y))]

def center(d, W, y, text, font, fill, shadow=True):
    w = d.textlength(text, font=font)
    if shadow: d.text(((W - w) / 2 + 3, y + 4), text, font=font, fill=(0, 0, 0, 120))
    d.text(((W - w) / 2, y), text, font=font, fill=fill)

def wrapc(d, W, y, text, font, fill, maxw, lh):
    words = text.split(); line = ""; lines = []
    for w_ in words:
        t = (line + " " + w_).strip()
        if d.textlength(t, font=font) > maxw: lines.append(line); line = w_
        else: line = t
    lines.append(line)
    for l in lines: center(d, W, y, l, font, fill, False); y += lh
    return y

def card(kind, W, H):
    tall = H > 1500
    if kind == "xmas":
        img = grad(W, H, (122, 14, 24), (54, 6, 12)).convert("RGBA")
        img.alpha_composite(glow(W, H, W // 2, int(H * 0.22), 420, (255, 190, 120), 90))
        bokeh(img, 90, 7, [GOLD, CREAM, (255, 120, 110)])
        d = ImageDraw.Draw(img)
        random.seed(3)
        n = 0
        while n < 18:
            x, y = random.randint(30, W - 30), random.randint(30, int(H * 0.62))
            if 70 < x < W - 70 and y < int(H * (0.41 if tall else 0.48)): continue
            snowflake(d, x, y, random.randint(10, 24), CREAM + (150,), 2); n += 1
        top = int(H * (0.07 if tall else 0.05))
        center(d, W, top, "SEASON'S GREETINGS", F("Montserrat-ExtraBold.ttf", 30), GOLD)
        center(d, W, top + 40, "Merry", F("Caveat-Bold.ttf", 190 if tall else 170), CREAM)
        center(d, W, top + (230 if tall else 205), "CHRISTMAS", F("Anton-Regular.ttf", 170 if tall else 150), GOLD)
        y = top + (500 if tall else 440)
        y = wrapc(d, W, y, "May this season bring you peace, joy and time with the people you love.", F("Inter-Bold2.ttf", 36 if tall else 32), CREAM, W - 200, 50 if tall else 44)
        photo = f"{S}/cov/c_p01.png"
    else:
        img = grad(W, H, (10, 18, 46), (2, 4, 14)).convert("RGBA")
        img.alpha_composite(glow(W, H, W // 2, int(H * 0.2), 440, (90, 120, 255), 70))
        bokeh(img, 70, 11, [GOLD, CREAM, (140, 170, 255)])
        L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d2 = ImageDraw.Draw(L)
        for k, (fx, fy, fr, fc) in enumerate([(160, 0.10, 120, GOLD), (W - 170, 0.08, 140, (255, 120, 90)), (W - 110, 0.56, 90, CREAM), (110, 0.60, 100, (150, 180, 255))]):
            firework(d2, fx, int(H * fy) + 60, fr, fc + (200,), 20, k)
        img.alpha_composite(L.filter(ImageFilter.GaussianBlur(1)))
        img.alpha_composite(L.filter(ImageFilter.GaussianBlur(10)))
        d = ImageDraw.Draw(img)
        top = int(H * (0.07 if tall else 0.05))
        center(d, W, top, "CHEERS TO A NEW CHAPTER", F("Montserrat-ExtraBold.ttf", 30), GOLD)
        center(d, W, top + 40, "Happy New Year", F("Caveat-Bold.ttf", 150 if tall else 135), CREAM)
        center(d, W, top + (200 if tall else 185), "2027", F("Anton-Regular.ttf", 230 if tall else 200), GOLD)
        y = top + (540 if tall else 470)
        y = wrapc(d, W, y, "Wishing you health, growth and success. May 2027 be a year where every good deal moves.", F("Inter-Bold2.ttf", 36 if tall else 32), CREAM, W - 200, 50 if tall else 44)
        photo = f"{S}/ep3img/cut_2936.png"
    bh = 120 if tall else 104
    ph_h = H - bh - (y + 30)
    pl = Image.new("RGBA", (W, H - bh), (0, 0, 0, 0))
    for layer, pos in person(photo, H - bh, W, ph_h / (H - bh), 0.5):
        pl.alpha_composite(layer, pos)
    img.alpha_composite(pl, (0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle((0, H - bh, W, H), fill=(20, 4, 8) if kind == "xmas" else (2, 4, 14))
    d.line((0, H - bh, W, H - bh), fill=GOLD, width=4)
    center(d, W, H - bh + (34 if tall else 28), "KENNETH TOGBO  ·  TRADE TALKS", F("Montserrat-ExtraBold.ttf", 34), CREAM)
    name = f"{'Christmas' if kind == 'xmas' else 'NewYear_2027'}_Kenneth_Togbo_{W}x{H}.png"
    img.convert("RGB").save(OUT + name); return OUT + name

for k in ("xmas", "ny"):
    for W, H in ((1080, 1350), (1080, 1920)):
        print(card(k, W, H))
