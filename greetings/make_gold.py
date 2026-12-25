import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
S = "/tmp/claude-0/s/638033688727/scratchpad"; FD = "/root/.fonts/"; OUT = "/home/user/valentine/greetings/"
NAVY = (16, 30, 72); WHITE = (255, 255, 255)
def F(n, s): return ImageFont.truetype(FD + n, s)

PAL = {"xmas": dict(inner=(196, 28, 40), outer=(70, 4, 12), wave=(110, 8, 20), line=(242, 205, 120)),
       "ny": dict(inner=(36, 92, 200), outer=(4, 14, 52), wave=(8, 26, 80), line=(242, 205, 120))}
def gold_bg(W, H, kind):
    pal = PAL[kind]; a, b = pal["inner"], pal["outer"]
    sw, sh = W // 4, H // 4; img = Image.new("RGB", (sw, sh)); px = img.load()
    cx, cy = sw * 0.38, sh * 0.36; R = math.hypot(sw, sh) * 0.7
    for y in range(sh):
        for x in range(sw):
            t = min(1, math.hypot(x - cx, y - cy) / R) ** 1.2
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    img = img.resize((W, H), Image.BICUBIC).convert("RGBA")
    # light rays + gold bokeh
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for k in range(9):
        ang = math.radians(-60 + k * 15); x0, y0 = W * 0.38, H * 0.36
        d.polygon([(x0, y0), (x0 + 2400 * math.cos(ang - 0.04), y0 + 2400 * math.sin(ang - 0.04)), (x0 + 2400 * math.cos(ang + 0.04), y0 + 2400 * math.sin(ang + 0.04))], fill=(255, 230, 170, 18))
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(18)))
    random.seed(21); L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(45):
        x, y, r = random.randint(0, W), random.randint(0, H), random.randint(14, 48)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 215, 130, random.randint(18, 55)))
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(6)))
    return img

def sparkles(img, n, seed):
    W, H = img.size; random.seed(seed)
    L = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(n):
        x, y, r = random.randint(0, W), random.randint(0, H), random.randint(2, 9)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 245, 200, random.randint(60, 170)))
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(1.5)))

def flare(img, x, y, r):
    L = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 250, 220, 200))
    d.line((x - r * 6, y, x + r * 6, y), fill=(255, 250, 225, 170), width=3)
    d.line((x, y - r * 3, x, y + r * 3), fill=(255, 250, 225, 120), width=2)
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(3))); img.alpha_composite(L.filter(ImageFilter.GaussianBlur(14)))

def bauble(img, x, y, r, string_top):
    d = ImageDraw.Draw(img)
    d.line((x, string_top, x, y - r), fill=(140, 100, 30), width=3)
    b = Image.new("RGBA", (2 * r + 4, 2 * r + 4), (0, 0, 0, 0)); bd = ImageDraw.Draw(b)
    for k in range(r, 0, -1):
        t = k / r; c = (int(170 + 85 * (1 - t)), int(120 + 110 * (1 - t)), int(30 + 90 * (1 - t)))
        off = int((1 - t) * r * 0.35)
        bd.ellipse((2 + r - k - off, 2 + r - k - off, 2 + r + k - off, 2 + r + k - off), fill=c + (255,))
    mask = Image.new("L", b.size, 0); ImageDraw.Draw(mask).ellipse((2, 2, 2 + 2 * r, 2 + 2 * r), fill=255)
    b.putalpha(mask)
    img.alpha_composite(b, (x - r - 2, y - r - 2))
    d.rectangle((x - r * 0.22, y - r - 10, x + r * 0.22, y - r + 4), fill=(200, 160, 70))

def star(img, x, y, r, col=(255, 215, 110)):
    d = ImageDraw.Draw(img); pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5; rr = r if k % 2 == 0 else r * 0.42
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).polygon([(p[0] + 4, p[1] + 6) for p in pts], fill=(90, 50, 0, 110))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    d.polygon(pts, fill=col); d.polygon(pts[:6], fill=(255, 236, 170))

def pine(img, x0, y0, length, angle, seed):
    random.seed(seed); L = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    a = math.radians(angle); ex, ey = x0 + length * math.cos(a), y0 + length * math.sin(a)
    d.line((x0, y0, ex, ey), fill=(60, 40, 15, 255), width=6)
    for i in range(160):
        t = random.random(); bx, by = x0 + (ex - x0) * t, y0 + (ey - y0) * t
        for s in (-1, 1):
            na = a + s * math.radians(random.uniform(35, 65)); nl = random.uniform(30, 70) * (1.1 - t * 0.4)
            g = random.randint(70, 120)
            d.line((bx, by, bx + nl * math.cos(na), by + nl * math.sin(na)), fill=(20, g, 45, 255), width=4)
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(0.6)))

def port(img, y_base, W):
    L = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); c = (255, 235, 200, 45)
    for cx in (110, 300, 470):
        d.rectangle((cx, y_base - 330, cx + 14, y_base - 60), fill=c); d.rectangle((cx + 70, y_base - 330, cx + 84, y_base - 60), fill=c)
        d.rectangle((cx - 60, y_base - 340, cx + 210, y_base - 322), fill=c)
        d.line((cx, y_base - 330, cx + 84, y_base - 200), fill=c, width=6); d.line((cx + 84, y_base - 330, cx, y_base - 200), fill=c, width=6)
        d.line((cx + 210, y_base - 331, cx + 200, y_base - 250), fill=c, width=4)
    d.polygon([(60, y_base - 120), (640, y_base - 120), (600, y_base - 20), (110, y_base - 20)], fill=(255, 235, 200, 40))
    random.seed(5)
    for row in range(3):
        for k in range(14):
            x = 120 + k * 34; y = y_base - 150 - row * 26
            d.rectangle((x, y, x + 30, y + 22), fill=(255, 225 + random.randint(-25, 20), 170 + random.randint(-30, 30), 38))
    d.rectangle((520, y_base - 230, 600, y_base - 150), fill=(255, 235, 200, 40))
    d.rectangle((0, y_base - 20, W, y_base + 40), fill=(255, 225, 150, 60))
    img.alpha_composite(L.filter(ImageFilter.GaussianBlur(2.2)))

def gold_text(img, xy, text, font, glow=True):
    W, H = img.size; x, y = xy
    m = Image.new("L", img.size, 0); ImageDraw.Draw(m).text((x, y), text, font=font, fill=255)
    bb = m.getbbox()
    g = Image.new("RGB", img.size)
    gd = ImageDraw.Draw(g)
    for yy in range(bb[1], bb[3] + 1):
        t = (yy - bb[1]) / max(1, bb[3] - bb[1])
        c = (255, 247, 200) if t < 0.35 else (int(245 - 60 * (t - 0.35)), int(200 - 90 * (t - 0.35)), int(80 - 50 * (t - 0.35)))
        if 0.45 < t < 0.52: c = (255, 236, 160)
        gd.line((0, yy, W, yy), fill=c)
    if glow:
        gl = Image.new("RGBA", img.size, (255, 240, 180, 0)); gl.putalpha(m.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * 0.8)))
        img.alpha_composite(gl)
    sh = Image.new("RGBA", img.size, (90, 50, 0, 0)); sh.putalpha(ImageChops.offset(m, 5, 8).filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * 0.7)))
    img.alpha_composite(sh)
    st = Image.new("RGBA", img.size, (110, 60, 5, 0)); st.putalpha(m.filter(ImageFilter.MaxFilter(7)))
    img.alpha_composite(st)
    t = g.convert("RGBA"); t.putalpha(m); img.alpha_composite(t)
    return bb

def fit(name, text, maxw, start):
    s_ = start
    while s_ > 20 and ImageDraw.Draw(Image.new("L", (1, 1))).textlength(text, font=F(name, s_)) > maxw: s_ -= 2
    return F(name, s_)

def white_text(img, xy, text, font):
    d = ImageDraw.Draw(img); x, y = xy
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x + 4, y + 6), text, font=font, fill=(0, 0, 0, 150))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    ImageDraw.Draw(img).text((x, y), text, font=font, fill=WHITE)

def person(img, path, h, right):
    cut = Image.open(path).convert("RGBA"); cut = cut.crop(cut.getchannel("A").getbbox())
    rgb, al = cut.convert("RGB"), cut.getchannel("A")
    rgb = ImageEnhance.Brightness(rgb).enhance(1.05); rgb = ImageEnhance.Contrast(rgb).enhance(1.05)
    r, g, b = rgb.split(); r = r.point(lambda v: min(255, int(v * 1.04))); b = b.point(lambda v: int(v * 0.97))
    r = r.point(lambda v: min(255, int(v * 1.06 + 6))); b = b.point(lambda v: int(v * 0.9))
    cut = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(2, 60, 2)); cut.putalpha(al)
    w = int(cut.width * h / cut.height); cut = cut.resize((w, h), Image.LANCZOS)
    W, H = img.size; x = W - w + right; y = H - h
    sh = Image.new("RGBA", cut.size, (0, 0, 0, 0)); sh.putalpha(cut.getchannel("A").point(lambda v: int(v * 0.5)))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)), (x - 22, y + 10))
    img.alpha_composite(cut, (x, y)); return x, w

def icon(img, x, y, s, kind):
    L = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    if kind == "ig":
        for k in range(s):
            t = k / s; c = (int(250 - 40 * t), int(170 - 140 * t), int(60 + 120 * t))
            d.line((0, s - k, s, s - k), fill=c)
        m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, s - 1, s - 1), s // 4, fill=255); L.putalpha(m)
        d = ImageDraw.Draw(L)
        d.rounded_rectangle((s * .2, s * .2, s * .8, s * .8), s // 6, outline=WHITE, width=s // 14)
        d.ellipse((s * .36, s * .36, s * .64, s * .64), outline=WHITE, width=s // 14)
        d.ellipse((s * .66, s * .26, s * .72, s * .32), fill=WHITE)
    else:
        col = (10, 102, 194) if kind == "in" else (24, 119, 242)
        d.rounded_rectangle((0, 0, s - 1, s - 1), s // 5, fill=col)
        f = F("Montserrat-ExtraBold.ttf", int(s * (0.58 if kind == "in" else 0.75)))
        tx = "in" if kind == "in" else "f"; tw = d.textlength(tx, font=f)
        d.text(((s - tw) / 2, s * (0.14 if kind == "in" else 0.08)), tx, font=f, fill=WHITE)
    sh = Image.new("RGBA", (s + 20, s + 20), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((10, 14, s + 10, s + 14), s // 5, fill=(80, 45, 0, 120))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), (x - 10, y - 10)); img.alpha_composite(L, (x, y))

def card(kind, W, H):
    tall = H > 1500
    img = gold_bg(W, H, kind); sparkles(img, 120, 2 if kind == "ny" else 9)
    # decorations
    pine(img, -40, -10, 330, 40, 1); pine(img, W + 30, 30, 260, 150, 2)
    bauble(img, W - 140, 120, 62, 0); bauble(img, 190, 40, 44, 0); star(img, W - 70, 250, 50)
    pine(img, -30, H - 40, 280, -30, 3); pine(img, W + 20, H - 30, 260, 205, 4); star(img, 80, H - 120, 44)
    # top badge
    d = ImageDraw.Draw(img); top = 60 if not tall else 150
    lg = Image.open(OUT + "akouete_logo_navy.png").convert("RGBA"); lw = 420; lg = lg.resize((lw, int(lg.height * lw / lg.width)), Image.LANCZOS)
    plate = Image.new("RGBA", (lw + 40, lg.height + 30), (0, 0, 0, 0)); ImageDraw.Draw(plate).rounded_rectangle((0, 0, lw + 39, lg.height + 29), 16, fill=(255, 250, 235, 215))
    img.alpha_composite(plate, (50, top - 15)); img.alpha_composite(lg, (70, top))
    # title
    TW = 470
    lines = ["MERRY", "CHRISTMAS"] if kind == "xmas" else ["HAPPY", "NEW", "YEAR"]
    big = fit("Montserrat-ExtraBold.ttf", max(lines, key=len), TW, 110)
    y = top + (140 if not tall else 190); lh = int(big.size * 1.1)
    for l in lines: white_text(img, (64, y), l, big); y += lh
    d = ImageDraw.Draw(img)
    d.arc((40, y - 10, 40 + TW + 40, y + 60), 200, 340, fill=(255, 240, 190), width=6)
    yy = y + 30
    if kind == "ny":
        bb = gold_text(img, (50, yy), "2027", fit("Anton-Regular.ttf", "2027", TW, 330)); flare(img, bb[2] - 30, bb[1] + 25, 9); yy = bb[3]
    else:
        bb = gold_text(img, (64, yy), "& Season's", fit("Caveat-Bold.ttf", "& Season's", TW, 120)); yy = bb[3]
        bb = gold_text(img, (64, yy), "Greetings", fit("Caveat-Bold.ttf", "& Season's", TW, 120)); flare(img, bb[2] - 10, bb[1] + 30, 8); yy = bb[3]
    # port scene
    wave_y = H - (250 if not tall else 360)
    port(img, wave_y - 20, W)
    # person
    photo = f"{S}/cov/c_p02.png"
    px, pw = person(img, photo, int(H * (0.74 if not tall else 0.62)), 150)
    # gold wave and bottom
    L = Image.new("RGBA", img.size, (0, 0, 0, 0)); d2 = ImageDraw.Draw(L)
    pts = [(x, wave_y + 30 * math.sin(x / W * math.pi * 1.3)) for x in range(0, W + 1, 8)]
    d2.polygon(pts + [(W, H), (0, H)], fill=PAL[kind]["wave"] + (245,))
    d2.line(pts, fill=PAL[kind]["line"] + (255,), width=8)
    img.alpha_composite(L); img.alpha_composite(L.filter(ImageFilter.GaussianBlur(10)).point(lambda v: v) if False else Image.new("RGBA", img.size, (0, 0, 0, 0)))
    d = ImageDraw.Draw(img)
    # name plate
    pwid, ph = 470, 120; nx = W - pwid - 30; ny = wave_y - ph - 20
    pl = Image.new("RGBA", (pwid, ph), (0, 0, 0, 0)); ImageDraw.Draw(pl).rounded_rectangle((0, 0, pwid - 1, ph - 1), 22, fill=((12, 22, 60) if kind == 'xmas' else (120, 10, 24)) + (245,), outline=(242, 205, 120), width=3)
    img.alpha_composite(pl, (nx, ny)); d = ImageDraw.Draw(img)
    fn = F("Montserrat-ExtraBold.ttf", 46); fs = F("Inter-Bold2.ttf", 22)
    t = "Kenneth TOGBO"; d.text((nx + (pwid - d.textlength(t, font=fn)) / 2, ny + 16), t, font=fn, fill=WHITE)
    t = "Africa's Talk · Development Finance"; d.text((nx + (pwid - d.textlength(t, font=fs)) / 2, ny + 76), t, font=fs, fill=(255, 225, 150))
    # tagline + icons
    tag = "May every good deal move in 2027!" if kind == "ny" else "Peace, joy and prosperity to you!"
    ft = F("Caveat-Bold.ttf", 64 if not tall else 76)
    ty = wave_y + (38 if not tall else 70)
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text(((W - d.textlength(tag, font=ft)) / 2 + 3, ty + 5), tag, font=ft, fill=(80, 40, 0, 160))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    d = ImageDraw.Draw(img); d.text(((W - d.textlength(tag, font=ft)) / 2, ty), tag, font=ft, fill=WHITE)
    s = 64; iy = H - s - (26 if not tall else 90); gx = (W - (3 * s + 2 * 36)) // 2
    d.line((120, iy + s // 2, gx - 30, iy + s // 2), fill=(255, 235, 170), width=3); d.line((gx + 3 * s + 72 + 30, iy + s // 2, W - 120, iy + s // 2), fill=(255, 235, 170), width=3)
    for k, kd in enumerate(("in", "fb", "ig")): icon(img, gx + k * (s + 36), iy, s, kd)
    name = f"{'Christmas_Red' if kind == 'xmas' else 'NewYear_2027_Blue'}_Kenneth_Togbo_{W}x{H}.png"
    img.convert("RGB").save(OUT + name); print(OUT + name)

for k in ("xmas", "ny"):
    for W, H in ((1080, 1350), (1080, 1920)): card(k, W, H)
