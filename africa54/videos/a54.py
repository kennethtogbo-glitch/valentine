# Africa in 54 video builder: one design system for every episode.
# Usage: python3 a54.py <episode folder containing spec.py>
# Builds crisp 1080x1920 graphics (drawn at 2x, then downsampled), cuts real footage in,
# mixes original music, sound effects and song-spot stings, and writes a preview video + storyboard.
import os, sys, math, importlib.util, subprocess, textwrap, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from icons import icon

FD = os.path.join(ROOT, "tools", "fonts")
HEAD = os.path.join(ROOT, "africa54", "assets", "headshot.png")
W, H, S = 1080, 1920, 2                      # output size and supersampling factor
INK, NAVY, NAVY2 = (7, 11, 20), (13, 22, 40), (20, 33, 58)
YEL, WHT, MUT, RED, GRN = (255, 196, 0), (255, 255, 255), (168, 178, 196), (230, 57, 46), (46, 204, 113)

def F(name, size): return ImageFont.truetype(os.path.join(FD, name), int(size * S))
HEAVY, BODY, BODYB, NUM = "Montserrat-ExtraBold.ttf", "Inter-Bold2.ttf", "Inter-ExtraBold2.ttf", "Anton-Regular.ttf"

# ---------- drawing helpers (all coordinates are in 1080x1920 space) ----------
def canvas(bg=None):
    if bg is None: return Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    return Image.new("RGBA", (W * S, H * S), bg + (255,))
def done(im, path, rgb=False):
    out = im.resize((W, H), Image.LANCZOS)
    (out.convert("RGB") if rgb else out).save(path)
def z(*v): return [int(x * S) for x in v]
def tsize(d, t, f): b = d.textbbox((0, 0), t, font=f); return (b[2] - b[0]) / S, (b[3] - b[1]) / S
def text(d, x, y, t, f, fill, anchor="la", **kw): d.text((x * S, y * S), t, font=f, fill=fill, anchor=anchor, **kw)
def wrap(d, t, f, maxw):
    words, lines, cur = t.split(), [], ""
    for w_ in words:
        nxt = (cur + " " + w_).strip()
        if tsize(d, nxt, f)[0] <= maxw or not cur: cur = nxt
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines

def glass(im, box, radius, fill=None, outline=None, width=0):
    """Translucent rounded box: drawn on its own layer so it blends instead of punching a hole."""
    lay = canvas(); ImageDraw.Draw(lay).rounded_rectangle(z(*box), radius=int(radius * S), fill=fill, outline=outline, width=int(width * S)); im.alpha_composite(lay)

def background(kind="navy"):
    """Deep navy gradient, soft yellow glow, fine dot grid: the card background."""
    im = canvas(INK); a = np.zeros((H * S, W * S, 3), np.float32)
    yy = np.linspace(0, 1, H * S)[:, None]; xx = np.linspace(0, 1, W * S)[None, :]
    top, bot = np.array(NAVY2, np.float32), np.array(INK, np.float32)
    a[:] = top[None, None, :] * (1 - yy[..., None]) + bot[None, None, :] * yy[..., None]
    glow = np.exp(-(((xx - 0.15) ** 2) / 0.12 + ((yy - 0.08) ** 2) / 0.05))[..., None]
    a += glow * np.array([60, 44, 0], np.float32) * 0.55
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
    lay = canvas(); d = ImageDraw.Draw(lay)
    for y in range(120, H, 48):
        for x in range(36, W, 48): d.ellipse(z(x - 1.3, y - 1.3, x + 1.3, y + 1.3), fill=(255, 255, 255, 20))
    im.alpha_composite(lay); return im

def kicker(d, country, y=92):
    f = F(BODYB, 30); t = f"AFRICA IN 54  ·  {country.upper()}"
    d.rounded_rectangle(z(70, y, 70 + 14, y + 38), radius=int(4 * S), fill=YEL)
    text(d, 100, y + 2, t, f, (228, 233, 242))

def shadow_text(im, x, y, t, f, fill, anchor="ma", blur=14, alpha=170, stroke=0):
    sh = canvas(); sd = ImageDraw.Draw(sh, "RGBA")
    text(sd, x, y + 6, t, f, (0, 0, 0, alpha), anchor=anchor, stroke_width=int(stroke * S), stroke_fill=(0, 0, 0, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur * S / 2)); im.alpha_composite(sh)
    text(ImageDraw.Draw(im, "RGBA"), x, y, t, f, fill, anchor=anchor, stroke_width=int(stroke * S), stroke_fill=(20, 16, 0, 255) if stroke else None)

def icon_tile(name, size, fg=INK, bg=YEL, radius=44):
    t = Image.new("RGBA", (size * S, size * S), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    d.rounded_rectangle((0, 0, size * S - 1, size * S - 1), radius=int(radius * S), fill=bg + (255,))
    ic = icon(name, int(size * 0.58 * S), fg + (255,))
    if ic is not None: t.alpha_composite(ic, ((size * S - ic.width) // 2, (size * S - ic.height) // 2))
    return t

def pill(d, cx, y, t, f, fg, bg, padx=34, h=74):
    w, _ = tsize(d, t, f); x0 = cx - w / 2 - padx
    d.rounded_rectangle(z(x0, y, x0 + w + 2 * padx, y + h), radius=int(h / 2 * S), fill=bg)
    text(d, cx, y + h / 2, t, f, fg, anchor="mm")

# ---------- overlays used on top of Kenneth or footage ----------
def top_title(yellow, white=None, y=140, size=100):
    """Yellow headline in the space above Kenneth's head, with an optional white line under it."""
    im = canvas(); d = ImageDraw.Draw(im, "RGBA"); f = F(HEAVY, size)
    g = np.zeros((H * S, W * S, 4), np.uint8); ramp = np.clip(1 - np.arange(H * S) / (560 * S), 0, 1) ** 1.6 * 120
    g[..., 3] = ramp[:, None].astype(np.uint8); im.alpha_composite(Image.fromarray(g, "RGBA"))
    lines = wrap(d, yellow, f, 960)
    while len(lines) > 2: size -= 8; f = F(HEAVY, size); lines = wrap(d, yellow, f, 960)
    yy = y
    for l in lines: shadow_text(im, W / 2, yy, l, f, YEL, blur=16, alpha=200, stroke=3); yy += size * 1.04
    if white:
        fw = F(BODYB, 42)
        for l in wrap(d, white, fw, 940)[:2]: shadow_text(im, W / 2, yy + 8, l, fw, WHT, blur=10, alpha=210, stroke=2); yy += 52
    return im

def label_chip(t):
    im = canvas(); d = ImageDraw.Draw(im, "RGBA"); f = F(BODYB, 38); w, _ = tsize(d, t, f)
    x0 = (W - w) / 2 - 30
    d.rounded_rectangle(z(x0, 1640, x0 + w + 60, 1716), radius=int(38 * S), fill=(7, 11, 20, 210))
    d.ellipse(z(x0 + 24, 1670, x0 + 38, 1684), fill=YEL)
    text(d, W / 2 + 10, 1678, t, f, WHT, anchor="mm")
    return im

def progress_bar(n, total):
    im = canvas(); d = ImageDraw.Draw(im, "RGBA"); gap = 14; seg = (940 - gap * (total - 1)) / total
    for i in range(total):
        x0 = 70 + i * (seg + gap)
        d.rounded_rectangle(z(x0, 48, x0 + seg, 58), radius=int(5 * S), fill=YEL + (255,) if i < n else (255, 255, 255, 90))
    return im

def song_tag(t):
    im = canvas(); d = ImageDraw.Draw(im, "RGBA"); f = F(BODYB, 30); w, _ = tsize(d, "♪ " + t, f)
    d.rounded_rectangle(z(W - w - 120, 1770, W - 60, 1830), radius=int(30 * S), fill=(230, 57, 46, 235))
    text(d, W - 90, 1800, t, f, WHT, anchor="rm")
    return im

# ---------- full-screen cards ----------
def card_stat(country, number, label, sub=None, icon_name=None):
    im = background(); d = ImageDraw.Draw(im, "RGBA"); kicker(d, country)
    if icon_name: im.alpha_composite(icon_tile(icon_name, 150), tuple(z(W / 2 - 75, 470)))
    f = F(NUM, 330); shadow_text(im, W / 2, 680, number, f, YEL, alpha=120)
    fl = F(HEAVY, 64)
    yy = 1100
    for l in wrap(d, label.upper(), fl, 900): text(d, W / 2, yy, l, fl, WHT, anchor="ma"); yy += 80
    if sub:
        fs = F(BODY, 42)
        for l in wrap(d, sub, fs, 860): text(d, W / 2, yy + 30, l, fs, MUT, anchor="ma"); yy += 56
    return im

def card_way(country, n, total, title, sub, icon_name, tags=()):
    im = background(); d = ImageDraw.Draw(im, "RGBA"); kicker(d, country, y=92)
    wm = icon(icon_name, int(760 * S), (255, 196, 0, 255))
    if wm is not None:
        wm.putalpha(wm.getchannel("A").point(lambda v: v * 22 // 255)); im.alpha_composite(wm, (int((W - 640) * S), int(1240 * S)))
    y0 = 360
    text(d, 70, y0, f"{n:02d}", F(NUM, 300), YEL)
    text(d, 70 + tsize(d, f"{n:02d}", F(NUM, 300))[0] + 24, y0 + 230, f"/ {total:02d}", F(NUM, 90), (120, 132, 156))
    im.alpha_composite(icon_tile(icon_name, 300, radius=64), tuple(z(W - 70 - 300, y0 + 40)))
    ft = F(HEAVY, 96); yy = y0 + 470
    for l in wrap(d, title.upper(), ft, 940): text(d, 70, yy, l, ft, WHT); yy += 106
    d.rounded_rectangle(z(70, yy + 26, 190, yy + 36), radius=int(5 * S), fill=YEL); yy += 80
    fs = F(BODY, 50)
    for l in wrap(d, sub, fs, 930): text(d, 70, yy, l, fs, (214, 220, 232)); yy += 68
    x = 70; ftag = F(BODYB, 38); yy += 50
    for t in tags:
        w, _ = tsize(d, t, ftag)
        if x + w + 64 > W - 70: x = 70; yy += 96
        glass(im, (x, yy, x + w + 64, yy + 78), 39, fill=(255, 196, 0, 30), outline=(255, 196, 0, 255), width=3)
        text(d, x + 32, yy + 39, t, ftag, YEL, anchor="lm"); x += w + 64 + 18
    return im

def card_list(country, heading, items, cta=None, foot=None):
    """items: [(name, description, url)] drawn as clean glass rows, block centred on screen."""
    im = background(); d = ImageDraw.Draw(im, "RGBA"); kicker(d, country)
    fh = F(HEAVY, 86); hl = wrap(d, heading.upper(), fh, 940); rh = 290
    block = len(hl) * 96 + 60 + len(items) * rh + (150 if cta else 0) + (60 if foot else 0)
    yy = max(230, (H - block) / 2)
    for l in hl: text(d, 70, yy, l, fh, WHT); yy += 96
    d.rounded_rectangle(z(70, yy + 6, 190, yy + 16), radius=int(5 * S), fill=YEL); yy += 60
    for i, (name, desc, url) in enumerate(items):
        glass(im, (70, yy, W - 70, yy + rh - 34), 36, fill=(255, 255, 255, 16), outline=(255, 255, 255, 60), width=2)
        cy = yy + (rh - 34) / 2
        d.ellipse(z(110, cy - 46, 202, cy + 46), fill=YEL); text(d, 156, cy, str(i + 1), F(NUM, 60), INK, anchor="mm")
        room = W - 110 - 242; fn_, fd_ = 58, 38          # shrink long lines so nothing is cut off
        while tsize(d, name, F(HEAVY, fn_))[0] > room and fn_ > 30: fn_ -= 1
        while tsize(d, desc, F(BODY, fd_))[0] > room and fd_ > 24: fd_ -= 1
        text(d, 240, cy - 50, name, F(HEAVY, fn_), WHT, anchor="ls")
        text(d, 242, cy + 2, desc, F(BODY, fd_), (200, 208, 222), anchor="lm")
        if url: text(d, 242, cy + 66, url, F(BODYB, 36), YEL, anchor="ls")
        yy += rh
    if cta: yy += 20; pill(d, W / 2, yy, cta, F(HEAVY, 48), INK, YEL, h=100); yy += 140
    if foot: text(d, W / 2, yy, foot, F(BODY, 34), MUT, anchor="ma")
    return im

def card_docs(country, heading, items, footer):
    im = canvas((246, 246, 243)); d = ImageDraw.Draw(im, "RGBA")
    fh = F(HEAVY, 72); hl = wrap(d, heading.upper(), fh, 940); hb = 150 + len(hl) * 82 + 40
    d.rectangle(z(0, 0, W, hb), fill=INK)
    text(d, 70, 90, "TIP OF THE DAY", F(BODYB, 34), YEL)
    yy = 150
    for l in hl: text(d, 70, yy, l, fh, WHT); yy += 82
    n = len(items); top = hb + 40; rh = min(200, (1670 - top) / n)
    fa, fb_, rr = min(50, rh * 0.34), min(36, rh * 0.25), min(40, rh * 0.26)
    top += max(0, (1670 - top - rh * n) / 2)
    for i, (a, b) in enumerate(items):
        y0 = top + i * rh; cy = y0 + (rh - 10) / 2
        d.rounded_rectangle(z(50, y0, W - 50, y0 + rh - 10), radius=int(22 * S), fill=(255, 255, 255))
        d.ellipse(z(80, cy - rr, 80 + 2 * rr, cy + rr), fill=INK)
        text(d, 80 + rr, cy, str(i + 1), F(NUM, rr * 1.2), YEL, anchor="mm")
        tx = 80 + 2 * rr + 30
        room = W - 80 - tx; fa_i, fb_i = fa, fb_          # shrink long lines so nothing is cut off
        while tsize(d, a, F(HEAVY, fa_i))[0] > room and fa_i > 24: fa_i -= 1
        while b and tsize(d, b, F(BODY, fb_i))[0] > room and fb_i > 20: fb_i -= 1
        text(d, tx, cy - 4 if b else cy, a, F(HEAVY, fa_i), INK, anchor="ls" if b else "lm")
        if b: text(d, tx + 2, cy + 10, b, F(BODY, fb_i), (100, 106, 118), anchor="lt")
    d.rectangle(z(0, 1700, W, H), fill=YEL)
    text(d, W / 2, 1745, "SCREENSHOT THIS", F(HEAVY, 60), INK, anchor="ma")
    ff = 32
    while tsize(d, footer, F(BODYB, ff))[0] > 980 and ff > 22: ff -= 1
    text(d, W / 2, 1828, footer, F(BODYB, ff), INK, anchor="ma")
    return im

def card_word(small, big):
    im = canvas(INK); d = ImageDraw.Draw(im, "RGBA")
    fs = F(BODYB, 52); sl = wrap(d, small, fs, 960); yy = 860 - 64 * len(sl)   # long lines wrap instead of running off screen
    for l in sl: text(d, W / 2, yy, l, fs, MUT, anchor="ma"); yy += 64
    fb = F(HEAVY, 124); yy = 900
    for l in wrap(d, big.upper(), fb, 980): shadow_text(im, W / 2, yy, l, fb, YEL); yy += 136
    return im

def card_end(day, nxt, cta_big="EXPORT", cta_small="Comment", cta_note="and I'll send you the full list"):
    im = background(); d = ImageDraw.Draw(im, "RGBA")
    if os.path.exists(HEAD):
        hs = Image.open(HEAD).convert("RGBA"); k = 300 * S; hs = hs.resize((k, int(hs.height * k / hs.width)), Image.LANCZOS).crop((0, 0, k, k))
        m = Image.new("L", (k, k), 0); ImageDraw.Draw(m).ellipse((0, 0, k - 1, k - 1), fill=255)
        ring = canvas(); ImageDraw.Draw(ring).ellipse(z(W / 2 - 162, 198, W / 2 + 162, 522), fill=YEL)
        im.alpha_composite(ring); im.paste(hs, (int((W / 2 - 150) * S), int(210 * S)), m)
    text(d, W / 2, 570, "Kenneth Togbo", F(HEAVY, 66), WHT, anchor="ma")
    text(d, W / 2, 656, "@kenneth_togbo  ·  Trade & Finance", F(BODY, 36), MUT, anchor="ma")
    d.rounded_rectangle(z(140, 780, W - 140, 1110), radius=int(40 * S), fill=YEL)
    text(d, W / 2, 820, cta_small.upper(), F(BODYB, 44), INK, anchor="ma")
    text(d, W / 2, 880, cta_big, F(NUM, 170), INK, anchor="ma")
    text(d, W / 2, 1160, cta_note, F(BODY, 38), WHT, anchor="ma")
    pill(d, W / 2, 1290, f"AFRICA IN 54  ·  DAY {day}", F(HEAVY, 40), YEL, INK + (255,), h=84)
    text(d, W / 2, 1460, "Tomorrow", F(BODYB, 40), MUT, anchor="ma")
    text(d, W / 2, 1520, nxt.upper(), F(NUM, 190), WHT, anchor="ma")
    return im

def broll_placeholder(what):
    im = canvas((40, 46, 54)); d = ImageDraw.Draw(im, "RGBA")
    text(d, W / 2, 880, "FOOTAGE", F(HEAVY, 80), WHT, anchor="ma"); text(d, W / 2, 990, what, F(BODY, 40), MUT, anchor="ma")
    return im

# ---------- A-roll stand-in (until Kenneth films) ----------
def aroll_standin():
    im = canvas((232, 232, 229)); d = ImageDraw.Draw(im, "RGBA")
    d.ellipse(z(430, 470, 650, 720), fill=(160, 160, 160)); d.rounded_rectangle(z(290, 760, 790, 1920), radius=int(140 * S), fill=(160, 160, 160))
    text(d, W / 2, 1880, "KENNETH ON CAMERA  ·  white wall  ·  head at mid-frame", F(BODY, 28), (120, 120, 120), anchor="md")
    return im

def caption(words):
    """Burned-in caption at the lower third (below the face)."""
    im = canvas(); d = ImageDraw.Draw(im, "RGBA"); fs = 54; f = F(HEAVY, fs)
    while len(wrap(d, words, f, 900)) > 3 and fs > 40: fs -= 3; f = F(HEAVY, fs)
    lines = wrap(d, words, f, 900); yy = 1380
    for l in lines: text(d, W / 2, yy, l, f, WHT, anchor="ma", stroke_width=int(7 * S), stroke_fill=(0, 0, 0)); yy += fs * 1.3
    return im

# ---------- audio ----------
SR = 48000
def env(n, a=0.002, r=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def tone(f, d, a=0.002, r=0.2): n = int(SR * d); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, r)
def noise(n): return np.random.randn(n)
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
SFX = {
    "whoosh": lambda: lp(noise(int(SR * 0.45)), 30) * np.hanning(int(SR * 0.45)) * 1.4,
    "pop": lambda: (lambda n: np.sin(2 * np.pi * (900 - 4000 * np.arange(n) / SR) * np.arange(n) / SR) * env(n, 0.001, 0.03) * 0.6)(int(SR * 0.09)),
    "click": lambda: tone(3600, 0.04, 0.0005, 0.008) * 0.5,
    "boom": lambda: (lambda n: np.sin(2 * np.pi * (62 - 22 * np.arange(n) / SR) * np.arange(n) / SR) * env(n, 0.003, 0.28))(int(SR * 0.8)),
    "paper_rip": lambda: lp(noise(int(SR * 0.25)), 3) * env(int(SR * 0.25), 0.005, 0.08) * 0.5,
    "ka_ching": lambda: (tone(2637, 0.5, 0.001, 0.15) + tone(3951, 0.5, 0.001, 0.12)) * 0.35,
    "riser": lambda: (lambda n: lp(noise(n), 8) * np.linspace(0, 1, n) ** 2 * 0.7)(int(SR * 1.2)),
    "container_clunk": lambda: (tone(90, 0.3, 0.001, 0.1) + lp(noise(int(SR * 0.3)), 6) * env(int(SR * 0.3), 0.001, 0.05)) * 0.8,
}
def sting(d):
    n = int(SR * d); x = np.zeros(n); b = 60 / 112 / 2
    for k in range(int(d / b)):
        j = int(k * b * SR); m = int(SR * 0.35); tt = np.arange(m) / SR; f = [55, 55, 82, 73][k % 4]
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-tt * 28))) / SR) * env(m, 0.002, 0.14) * 0.8
        if k % 2: y = y + np.diff(np.concatenate([[0], noise(m)])) * env(m, 0.001, 0.02) * 0.35
        x[j:j + m] += y[:n - j]
    c = SFX["ka_ching"](); x[-len(c):] += c[:n] * 0.9
    return x * 0.9
def music(total, seed=7):
    rng = np.random.default_rng(seed); n = int(SR * total); x = np.zeros(n); bpm = 104; b = 60 / bpm
    def put(y, t, g=1.0):
        j = int(t * SR); y = y[: max(0, n - j)]; x[j:j + len(y)] += y * g
    kick = lambda: (lambda m: np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-np.arange(m) / SR * 35)) / SR) * env(m, 0.001, 0.11))(int(SR * 0.3))
    shaker = lambda: np.diff(np.concatenate([[0], rng.standard_normal(int(SR * 0.05))])) * env(int(SR * 0.05), 0.001, 0.015) * 0.18
    chords = [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]]
    t = 0.0; k = 0
    while t < total:
        put(kick(), t, 0.55)
        for q in range(4): put(shaker(), t + q * b / 4, 0.8)
        if k % 4 == 0:
            ch = chords[(k // 4) % 4]; pad = sum(tone(f, b * 4, 0.3, 2.5) for f in ch) * 0.05; put(pad, t)
        t += b; k += 1
    return x * 0.5
def wav(path, x):
    import wave
    x = x / max(1e-6, np.max(np.abs(x))) * 0.89; y = (x * 32767).astype(np.int16)
    with wave.open(path, "wb") as w_: w_.setnchannels(1); w_.setsampwidth(2); w_.setframerate(SR); w_.writeframes(y.tobytes())

# ---------- build ----------
def load_spec(folder):
    sp = importlib.util.spec_from_file_location("spec", os.path.join(folder, "spec.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m

def build(folder):
    os.chdir(folder); sp = load_spec(folder); os.makedirs("_build", exist_ok=True); os.makedirs("graphics", exist_ok=True)
    rows = sp.ROWS; country = sp.COUNTRY; tot = sum(r["dur"] for r in rows)
    parts, fx, duck, t = [], np.zeros(int(SR * (tot + 2))), [], 0.0
    std = aroll_standin()
    for i, r in enumerate(rows):
        shot, dur = r["shot"], r["dur"]; ov = canvas()
        prog = r.get("progress")
        # base image or footage
        base = None
        if shot == "A": base = std.copy()
        elif shot in ("C", "B", "E"):
            c = r["card"]; kind = c[0]
            base = {"stat": card_stat, "way": card_way, "list": card_list, "docs": card_docs, "word": card_word, "end": card_end}[kind](*c[1:])
            done(base, f"graphics/{i:02d}_{kind}.png", rgb=True)
        if r.get("top"): ov.alpha_composite(top_title(*r["top"]))
        if r.get("label"): ov.alpha_composite(label_chip(r["label"]))
        if prog: ov.alpha_composite(progress_bar(*prog))
        if shot in ("A", "V") and r.get("say"): ov.alpha_composite(caption(r["say"]))
        if r.get("song"): ov.alpha_composite(song_tag(r["song"]))
        done(ov, f"_build/{i:02d}_ov.png")
        out = f"_build/{i:02d}.mp4"
        if shot == "V":
            src, ss = sp.FOOT[r["foot"]]
            vf = ("[0:v]crop=ih*9/16:ih,scale=1188:2112:flags=lanczos,crop=1080:1920:'(iw-1080)/2+t*16':'(ih-1920)/2',"
                  "eq=contrast=1.07:saturation=1.12:brightness=0.01,colorbalance=rs=0.04:gs=0.01:bs=-0.04,unsharp=5:5:0.6,fps=30[b];"
                  "[b][1:v]overlay=0:0,format=yuv420p")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", src, "-loop", "1", "-i", f"_build/{i:02d}_ov.png", "-t", str(dur),
                            "-filter_complex", vf, "-an", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-r", "30", out], check=True)
        else:
            b_ = base.resize((W, H), Image.LANCZOS); b_.alpha_composite(Image.open(f"_build/{i:02d}_ov.png")); b_.convert("RGB").save(f"_build/{i:02d}.png")
            zoom = "min(1.0+0.0007*on,1.04)" if shot == "A" else "1.0+0.0004*on"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", f"_build/{i:02d}.png", "-t", str(dur), "-r", "30",
                            "-vf", f"scale=2160:3840:flags=lanczos,zoompan=z='{zoom}':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30",
                            "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", out], check=True)
        if shot == "V": subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(dur / 2), "-i", out, "-frames:v", "1", f"_build/{i:02d}.png"], check=True)
        parts.append(out)
        for s in r.get("sfx", []):
            x = SFX[s](); j = int((t + 0.02) * SR); fx[j:j + len(x)] += x[: len(fx) - j] * 0.8
        if r.get("song"):
            L = r.get("song_len", dur); off = r.get("song_off", 0.0); x = sting(L); j = int((t + off) * SR); fx[j:j + len(x)] += x[: len(fx) - j]
            duck.append((t + off, t + off + L))
        t += dur
    with open("_build/list.txt", "w") as f_: f_.writelines(f"file '{os.path.basename(p)}'\n" for p in parts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "_build/list.txt", "-c", "copy", "_build/video.mp4"], check=True)
    m = music(tot + 2)
    for a, b in duck: m[int(a * SR):int(b * SR)] *= 0.08
    mix = m * 0.55 + fx; wav("_build/mix.wav", mix[: int(SR * tot)])
    name = sp.NAME
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "_build/video.mp4", "-i", "_build/mix.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", f"{name}_PREVIEW.mp4"], check=True)
    # storyboard
    cols, tw_, th_ = 6, 300, 533; rows_n = math.ceil(len(rows) / cols); pad = 170
    sb = Image.new("RGB", (cols * (tw_ + 16) + 16, rows_n * (th_ + pad) + 130), (244, 244, 241)); sd = ImageDraw.Draw(sb)
    sd.text((16, 30), f"{sp.TITLE}  ·  {tot:.1f} s storyboard", font=ImageFont.truetype(os.path.join(FD, HEAVY), 48), fill=INK)
    t = 0.0; fsm = ImageFont.truetype(os.path.join(FD, BODYB), 20); fsb = ImageFont.truetype(os.path.join(FD, BODY), 19)
    for i, r in enumerate(rows):
        x0 = 16 + (i % cols) * (tw_ + 16); y0 = 110 + (i // cols) * (th_ + pad)
        sb.paste(Image.open(f"_build/{i:02d}.png").convert("RGB").resize((tw_, th_), Image.LANCZOS), (x0, y0))
        sd.text((x0, y0 + th_ + 8), f"{i + 1} · {t:.1f}–{t + r['dur']:.1f}s · {dict(A='ON CAMERA', V='FOOTAGE', C='CARD', B='WORD CARD', E='END CARD')[r['shot']]}", font=fsm, fill=INK)
        for k, l in enumerate(textwrap.wrap(r.get("say") or "(no voice)", 30)[:5]): sd.text((x0, y0 + th_ + 36 + k * 24), l, font=fsb, fill=(60, 60, 60))
        t += r["dur"]
    sb.save(f"{name}_STORYBOARD.png")
    print("done", round(tot, 1))

if __name__ == "__main__":
    build(os.path.abspath(sys.argv[1]))
