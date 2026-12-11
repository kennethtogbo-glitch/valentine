#!/usr/bin/env python3
"""Trade Talks · Banks — Episode 2 ("Why trade without finance is just theory").

Builds the Instagram (1080x1920) and LinkedIn (cover 0.5 s + video) versions from the
re-recorded clip 0D65A764-8F3A-453E-9E92-BBF85084C26E.mp4, following the house prompt:
keep every word and cut only long blanks; tight upper-body framing; word-pop captions;
explainer graphics above the head that never touch the speaker; subtle SFX; an original
amapiano bed about 26 dB under the voice; -14 LUFS; H.264 at about 6 Mbps.

usage: build_ep2.py RAW.mp4 WHISPER.json OUTDIR
"""
import json, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAW, WJ, OUT = sys.argv[1:4]
BROLL_SRC = sys.argv[4] if len(sys.argv) > 4 else None   # IMG_2948.MOV: silent tablet B-roll, same set
HERE = os.path.dirname(os.path.abspath(__file__))
FD = os.path.join(HERE, "fonts")
A = os.path.join(HERE, "assets")
G = os.path.join(OUT, "gfx"); os.makedirs(G, exist_ok=True)
W, H, FPS = 1080, 1920, 30
RED, INK, CREAM, WHITE, GREEN, GOLD = (179, 23, 0), (20, 20, 20), (239, 230, 218), (255, 255, 255), (22, 130, 60), (232, 170, 30)

def F(name, size): return ImageFont.truetype(os.path.join(FD, name), size)
ANTON = lambda s: F("Anton-Regular.ttf", s)
INTER = lambda s: F("Inter-ExtraBold2.ttf", s)
INTERB = lambda s: F("Inter-Bold2.ttf", s)
CAV = lambda s: F("Caveat-Bold.ttf", s)

# ---------------------------------------------------------------- 1. words + corrections
FIX = {"cashier": "cashew", "spotter": "exporter", "supporters": "exporter", "their": "the"}
words = []
for s in json.load(open(WJ))["segments"]:
    for w in s["words"]:
        words.append([w["word"].strip(), float(w["start"]), float(w["end"])])
for i, w in enumerate(words):               # whisper slips, checked against the script
    lw = w[0].lower().strip(",.?")
    if lw == "cashier": w[0] = "cashew"
    if lw == "spotter": w[0] = "exporter"
    if lw == "their" and i + 1 < len(words) and words[i + 1][0].lower().startswith("supporter"): w[0] = "the"
    if lw.startswith("supporters"): w[0] = "exporter"
    if lw == "need" and i > 0 and words[i - 1][0].lower().startswith(("supporters", "exporter")): w[0] = "needs"
    if lw == "d" and i + 1 < len(words) and words[i + 1][0].startswith("'Ivoire"):
        w[0] = "d'Ivoire"; w[2] = words[i + 1][2]; words[i + 1][0] = ""
words = [w for w in words if w[0]]
# Lines dropped for grammar/logic (source seconds): "The buyer is happy with the quality of the good,",
# "the buyer wants the good. First,", "and the other side wants to move first."
DROP = [(45.70, 49.20), (50.20, 54.40), (65.75, 69.20)]
words = [w for w in words if not any(a <= w[1] < b for a, b in DROP)]
END_SRC = min(words[-1][2] + 0.35, 77.4)    # after "nothing moves." he reaches for the phone

# ---------------------------------------------------------------- 2. keep ranges (cut blanks > 0.55 s)
PAD, GAP = 0.15, 0.55
keep = [[max(0, words[0][1] - 0.12), None]]
for a, b in zip(words, words[1:]):
    if b[1] - a[2] > GAP:
        keep[-1][1] = a[2] + PAD; keep.append([b[1] - PAD, None])
keep[-1][1] = END_SRC
def src2out(t):
    o = 0.0
    for s, e in keep:
        if t < s: return o
        if t <= e: return o + t - s
        o += e - s
    return o
DUR = src2out(END_SRC)
for w in words: w[1], w[2] = src2out(w[1]), src2out(w[2])
def at(word, n=1):
    """output time of the n-th occurrence of a word (prefix match, case-insensitive)"""
    k = 0
    for w in words:
        if w[0].lower().strip(",.?!") == word.lower():
            k += 1
            if k == n: return w[1]
    raise KeyError(word)

# ---------------------------------------------------------------- 3. graphics (PNG overlays above the head: y 90..560)
def canvas(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))
def shadow(im, r=14, a=90):
    s = Image.new("RGBA", im.size, (0, 0, 0, 0)); al = im.split()[3].point(lambda v: v * a // 255)
    s.putalpha(al); s = s.filter(ImageFilter.GaussianBlur(r)); out = Image.new("RGBA", im.size); out.alpha_composite(s, (0, 8)); out.alpha_composite(im); return out
def text_w(d, s, f): b = d.textbbox((0, 0), s, font=f); return b[2] - b[0]
def label(d, s, y, fill=WHITE, size=34, x=None):
    f = INTERB(size); tw = text_w(d, s, f); x = (W - tw) // 2 if x is None else x
    d.text((x, y), s, font=f, fill=fill); return tw
def pill(im, x, y, w, h, txt, mark=None, dark=False, size=44, markcol=None):
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 4, fill=INK if dark else WHITE)
    f = INTER(size); d.text((x + 28, y + (h - size) // 2 - 6), txt, font=f, fill=WHITE if dark else INK)
    if mark == "tick":
        c = markcol or GREEN; cx, cy = x + w - 52, y + h // 2
        d.line((cx - 16, cy, cx - 4, cy + 13, cx + 18, cy - 14), fill=c, width=8, joint="curve")
    elif mark == "x":
        c = markcol or (235, 80, 60); cx, cy = x + w - 52, y + h // 2
        d.line((cx - 13, cy - 13, cx + 13, cy + 13), fill=c, width=8); d.line((cx - 13, cy + 13, cx + 13, cy - 13), fill=c, width=8)
    elif mark == "?":
        d.text((x + w - 66, y + (h - 56) // 2 - 8), "?", font=INTER(56), fill=GOLD)
def boxword(d, x, y, s, f, bg, fg, padx=16, pady=6):
    b = d.textbbox((x, y), s, font=f); d.rectangle((b[0] - padx, b[1] - pady, b[2] + padx, b[3] + pady), fill=bg); d.text((x, y), s, font=f, fill=fg); return b[2] - b[0] + 2 * padx
def save(im, name, sh=True):
    p = os.path.join(G, name + ".png"); (shadow(im) if sh else im).save(p); return p

EV = []   # (start, end, png, anim)  anim: pop | fade | slide
def add(t0, t1, png, anim="pop"): EV.append((max(0, t0 - 0.05), t1, png, anim))

# 0. series label (persistent, top) — E. series label
im = canvas(); d = ImageDraw.Draw(im); label(d, "TRADE TALKS · BANKS", 96, fill=WHITE, size=30)
add(0.0, DUR, save(im, "series", sh=True), "fade")

# 1. buyer found
t_buyer = at("buyer"); t_signed = at("signed"); t_right = at("right"); t_dies = at("dies"); t_why = at("why")
im = canvas(); pill(im, 300, 170, 480, 96, "Buyer found", "tick"); add(t_buyer - 0.25, t_signed - 0.2, save(im, "g01_buyer"))
# 2. order signed / price right / deal dies
im = canvas(); pill(im, 300, 150, 480, 92, "Order signed", "tick"); add(t_signed, t_why - 0.05, save(im, "g02a"))
im = canvas(); pill(im, 300, 256, 480, 92, "Price is right", "tick"); add(t_right, t_why - 0.05, save(im, "g02b"))
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(110)
st = Image.new("RGBA", (560, 160), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
sd.rounded_rectangle((6, 6, 554, 154), radius=14, outline=RED, width=10); sd.text((40, 4), "DEAL DIES", font=f, fill=RED)
st = st.rotate(-7, expand=True, resample=Image.BICUBIC); im.alpha_composite(st, ((W - st.width) // 2, 190))
add(t_dies, t_why - 0.05, save(im, "g02c"))
# 3. WHY?
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(300); tw = text_w(d, "WHY?", f); d.text(((W - tw) // 2, 120), "WHY?", font=f, fill=RED)
add(t_why, at("because") + 0.1, save(im, "g03_why"))
# 4. no finance = no deal
t_nob = at("nobody"); t_welcome = at("welcome")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((150, 170, 930, 470), radius=28, fill=INK)
f = ANTON(96); d.text((200, 190), "NO FINANCE", font=f, fill=WHITE); d.text((200, 320), "= NO DEAL", font=f, fill=(235, 80, 60))
# padlock
px, py = 790, 300; d.rounded_rectangle((px - 50, py, px + 50, py + 90), radius=12, fill=RED); d.arc((px - 36, py - 60, px + 36, py + 20), 180, 360, fill=RED, width=14)
add(at("finances"), t_welcome - 0.05, save(im, "g04_nofin"))
# 5. welcome back banner
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 190, W, 430), fill=RED)
f = ANTON(92); s = "WELCOME BACK TO"; d.text(((W - text_w(d, s, ANTON(64))) // 2, 205), s, font=ANTON(64), fill=CREAM)
s = "TRADE TALKS"; d.text(((W - text_w(d, s, f)) // 2, 285), s, font=f, fill=WHITE)
add(t_welcome, at("in") - 0.02, save(im, "g05_welcome", sh=False), "slide")
# 6. episode 1 recap + 3
t_ep = at("episode"); t_three = at("three"); t_a_buyer = at("buyer", 2)
im = canvas(); d = ImageDraw.Draw(im); d.text((150, 150), "EPISODE 1 RECAP", font=INTERB(34), fill=CREAM)
d.text((150, 196), "every trade needs", font=CAV(70), fill=WHITE)
add(t_ep, t_a_buyer - 0.1, save(im, "g06a"))
im = canvas(); d = ImageDraw.Draw(im); d.text((760, 110), "3", font=ANTON(330), fill=RED)
add(t_three, t_a_buyer - 0.1, save(im, "g06b"))
# 7. buyer / seller / finance (cover style)
t_seller = at("seller"); t_fin_risk = at("finance", 1); t_risk = at("risk"); t_today = at("today", 1)
im = canvas(); pill(im, 300, 120, 480, 96, "Buyer", "tick"); add(t_a_buyer, t_today - 0.05, save(im, "g07a"))
im = canvas(); pill(im, 300, 232, 480, 96, "Seller", "tick"); add(t_seller, t_today - 0.05, save(im, "g07b"))
im = canvas(); pill(im, 300, 344, 480, 96, "Finance", "?", dark=True); d = ImageDraw.Draw(im); d.text((800, 360), "takes the risk", font=CAV(52), fill=WHITE)
add(t_fin_risk, t_today - 0.05, save(im, "g07c"))
# 8. third player -> BANKS -> FINANCE
t_third = at("third"); t_banks = at("banks"); t_fin2 = at("finance", 2); t_because2 = at("because", 2)
im = canvas(); d = ImageDraw.Draw(im); s = "THE 3RD PLAYER"; d.text(((W - text_w(d, s, ANTON(120))) // 2, 200), s, font=ANTON(120), fill=WHITE)
add(t_third, t_banks - 0.05, save(im, "g08a"))
def giant(s, name, col=RED):
    im = canvas(); d = ImageDraw.Draw(im); f = ANTON(250); tw = text_w(d, s, f)
    if tw > W - 100: f = ANTON(int(250 * (W - 100) / tw)); tw = text_w(d, s, f)
    d.text(((W - tw) // 2, 120), s, font=f, fill=col); return save(im, name)
add(t_banks, t_fin2 - 0.05, giant("BANKS", "g08b"))
add(t_fin2, t_because2 - 0.05, giant("FINANCE", "g08c", WHITE))
# 9. title: trade without FINANCE is just THEORY
t_theory = at("theory"); t_here = at("here's")
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(104)
d.text((90, 140), "TRADE WITHOUT", font=f, fill=WHITE)
x = 90; d.text((x, 280), "IS JUST", font=f, fill=WHITE)
x += text_w(d, "IS JUST ", f) + 10
add(t_because2 + 0.2, t_here - 0.05, save(im, "g09a"))
im2 = canvas(); d2 = ImageDraw.Draw(im2); x0 = 90 + text_w(d2, "TRADE WITHOUT ", f) + 14
boxword(d2, x0, 140, "FINANCE", f, INK, WHITE); add(at("finance", 3), t_here - 0.05, save(im2, "g09b"))
im3 = canvas(); d3 = ImageDraw.Draw(im3); boxword(d3, x, 280, "THEORY?", f, WHITE, RED); add(t_theory, t_here - 0.05, save(im3, "g09c"))
# 10. the problem + route
t_cashew = at("cashew"); t_egypt = at("egypt"); t_product = at("product")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((90, 130, 90 + text_w(d, "THE PROBLEM", ANTON(64)) + 40, 222), fill=RED)
d.text((110, 132), "THE PROBLEM", font=ANTON(64), fill=WHITE); add(t_here, t_cashew - 0.05, save(im, "g10a"))
im = canvas(); d = ImageDraw.Draw(im)
d.rounded_rectangle((90, 170, 990, 470), radius=26, fill=(255, 255, 255, 245))
d.text((130, 195), "EXPORTER", font=INTERB(30), fill=(120, 120, 120)); d.text((130, 235), "Côte d'Ivoire", font=INTER(58), fill=INK)
d.text((130, 310), "cashew", font=CAV(64), fill=RED)
d.text((640, 195), "BUYER", font=INTERB(30), fill=(120, 120, 120)); d.text((640, 235), "Egypt", font=INTER(58), fill=INK)
d.line((470, 300, 590, 300), fill=RED, width=10); d.polygon([(600, 300), (572, 282), (572, 318)], fill=RED)
d.text((130, 395), "4,000+ km across the continent", font=INTERB(30), fill=(110, 110, 110))
add(t_cashew, t_product - 0.1, save(im, "g10b"))
# 11. quality / product / demand ticks
t_perfect = at("perfect", 2); t_wants = at("wants", 1)
im = canvas(); pill(im, 240, 200, 600, 100, "Product is perfect", "tick"); add(t_product, at("90") - 0.35, save(im, "g11_0"))
# 12. 90 days vs cash today
t_90 = at("90"); t_cash = at("cash"); t_farmers = at("farmers"); t_side = at("what")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 520, 470), radius=26, fill=(255, 255, 255, 245))
d.text((105, 170), "BUYER", font=INTERB(30), fill=(120, 120, 120)); d.text((105, 210), "pays in", font=INTER(50), fill=INK); d.text((105, 270), "90 DAYS", font=ANTON(120), fill=INK)
add(t_90 - 0.3, t_farmers - 0.05, save(im, "g12a"))
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((560, 150, 1010, 470), radius=26, fill=RED)
d.text((595, 170), "EXPORTER", font=INTERB(30), fill=CREAM); d.text((595, 210), "needs cash", font=INTER(50), fill=WHITE); d.text((595, 270), "TODAY", font=ANTON(120), fill=WHITE)
add(t_cash, t_farmers - 0.05, save(im, "g12b"))
# 13. cash out today chips
chips = [("Farmers", "farmers"), ("Trucks", "trucks"), ("Port", "port"), ("Shipping", "shipping"), ("Customs duties", "custom")]
pos = [(90, 250), (400, 250), (660, 250), (90, 360), (420, 360)]
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 150), "$ CASH OUT, TODAY", font=ANTON(76), fill=WHITE); add(t_farmers, t_side - 0.3, save(im, "g13_h"))
for (s, k), (x, y) in zip(chips, pos):
    im = canvas(); d = ImageDraw.Draw(im); f = INTER(44); tw = text_w(d, s, f)
    d.rounded_rectangle((x, y, x + tw + 56, y + 88), radius=44, fill=WHITE); d.text((x + 28, y + 14), s, font=f, fill=INK)
    add(at(k), t_side - 0.3, save(im, "g13_" + k))
# 14. who moves first?
t_what = at("what"); t_middle = at("middle"); t_nothing = at("nothing")
# 15. buyer — ? — seller, then NOTHING MOVES
im = canvas(); pill(im, 70, 260, 300, 96, "Buyer", size=42); pill(im, 710, 260, 300, 96, "Seller", size=42)
d = ImageDraw.Draw(im)
for x in range(390, 690, 34): d.line((x, 308, x + 18, 308), fill=WHITE, width=6)
d.ellipse((480, 248, 600, 368), fill=INK); d.text((517, 252), "?", font=ANTON(90), fill=GOLD)
add(at("someone", 2), t_nothing - 0.05, save(im, "g15a"))
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(170); s = "NOTHING MOVES."; tw = text_w(d, s, f)
if tw > W - 80: f = ANTON(int(170 * (W - 80) / tw)); tw = text_w(d, s, f)
d.text(((W - tw) // 2, 180), s, font=f, fill=RED); add(t_nothing, DUR, save(im, "g15b"))

# end card (red wipe), 3.2 s
ENDD = 3.2
im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
label(d, "TRADE TALKS · BANKS", 560, fill=CREAM, size=40)
for i, s in enumerate(["NEXT EPISODE:", "WHO SITS IN", "THE MIDDLE?"]):
    f = ANTON(150 if i else 90); d.text(((W - text_w(d, s, f)) // 2, 640 + (0 if i == 0 else 120 + (i - 1) * 175)), s, font=f, fill=WHITE)
d.rounded_rectangle((300, 1260, 780, 1380), radius=60, fill=WHITE); s = "Follow"; f = INTER(64); d.text(((W - text_w(d, s, f)) // 2, 1278), s, font=f, fill=RED)
label(d, "Kenneth Togbo", 1430, fill=WHITE, size=44)
d.text(((W - text_w(d, "for the full Trade Series", CAV(64))) // 2, 1495), "for the full Trade Series", font=CAV(64), fill=CREAM)
END_PNG = os.path.join(G, "endcard.png"); im.save(END_PNG)

# ---------------------------------------------------------------- 4. captions (ASS word-pop, Montserrat ExtraBold, 1–2 words, y=1330)
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "",
       "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Pop,Montserrat ExtraBold,88,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,0,4,5,60,60,0,1",
       "Style: Key,Montserrat ExtraBold,88,&H00FFFFFF,&H00FFFFFF,&H000017B3,&H64000000,0,0,0,0,100,100,0,0,3,14,0,5,60,60,0,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
KEY = {"finance", "finances", "theory", "banks", "dies", "nobody", "nothing", "moves", "cash", "today", "risk", "90"}
HIDE = [(t_why, at("because") - 0.02)]          # "WHY?" fills the screen: no caption on top
groups, cur = [], []
for w in words:
    cur.append(w); bare = w[0].lower().strip(",.?!'")
    if len(cur) == 2 or w[0][-1] in ",.?" or bare in KEY or len(w[0]) > 8: groups.append(cur); cur = []
if cur: groups.append(cur)
for i, g in enumerate(groups):
    t0 = g[0][1]; t1 = groups[i + 1][0][1] if i + 1 < len(groups) else DUR
    t1 = min(t1, g[-1][2] + 0.6)
    if any(a <= t0 < b for a, b in HIDE): continue
    txt = " ".join(x[0] for x in g).lower().rstrip(",")
    for k, v in {"côte d'ivoire": "Côte d'Ivoire", "egypt": "Egypt", "trade talks": "Trade Talks", "episode 1": "Episode 1"}.items(): txt = txt.replace(k, v)
    style = "Key" if any(x[0].lower().strip(",.?!") in KEY for x in g) else "Pop"
    ass.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},{style},,0,0,0,,{{\\pos(540,1330)\\fscx82\\fscy82\\t(0,233,\\fscx100\\fscy100)}}{txt}")
open(os.path.join(OUT, "captions.ass"), "w").write("\n".join(ass))
with open(os.path.join(OUT, "captions.srt"), "w") as f:   # plain SRT for LinkedIn/IG upload
    for i, g in enumerate(groups):
        t0 = g[0][1]; t1 = min(groups[i + 1][0][1] if i + 1 < len(groups) else DUR, g[-1][2] + 0.6)
        c = lambda t: f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(t*1000)%1000:03d}"
        f.write(f"{i+1}\n{c(t0)} --> {c(t1)}\n{' '.join(x[0] for x in g)}\n\n")

# ---------------------------------------------------------------- 5. original music bed + SFX (synthesised here, no licence needed)
SR = 48000
def env(n, a=0.002, r=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def logdrum(f0=55, dur=0.45):
    n = int(SR * dur); t = np.arange(n) / SR; f = f0 * (1 + 0.8 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.18)
def shaker(dur=0.06):
    n = int(SR * dur); x = np.random.randn(n); x = np.diff(np.concatenate([[0], x])); return x * env(n, 0.001, 0.02) * 0.25
def pad(freqs, dur):
    n = int(SR * dur); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) for f in freqs)
    a = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4); return x * a * 0.06
def music(total):
    bpm = 112; beat = 60 / bpm; bar = 4 * beat; n = int(SR * (total + 2)); out = np.zeros(n)
    chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 164.8, 196], [196, 246.9, 293.7]]   # Am F C G
    roots = [55, 43.65, 65.4, 49]
    for b in range(int(total / bar) + 1):
        t0 = b * bar; ch = b % 4; i0 = int(t0 * SR)
        p = pad(chords[ch], bar); out[i0:i0 + len(p)] += p[: max(0, n - i0)]
        for s in [0, 1.5, 2.5, 3.0]:                      # amapiano log-drum pattern
            ld = logdrum(roots[ch] * 2); j = int((t0 + s * beat) * SR); out[j:j + len(ld)] += ld[: max(0, n - j)] * 0.5
        for k in range(16):
            sh = shaker(); j = int((t0 + k * beat / 4) * SR); out[j:j + len(sh)] += sh[: max(0, n - j)] * (1 if k % 2 else 0.5)
    out = out[: int(SR * total)]; fade = int(SR * 1.5); out[-fade:] *= np.linspace(1, 0, fade)
    return out / np.max(np.abs(out)) * 0.8
def sfx(kind):
    if kind == "pop":
        n = int(SR * 0.09); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 - 4000 * t) * t) * env(n, 0.001, 0.03) * 0.5
    if kind == "tick":
        n = int(SR * 0.04); t = np.arange(n) / SR; return np.sin(2 * np.pi * 2400 * t) * env(n, 0.0005, 0.008) * 0.45
    if kind == "whoosh":
        n = int(SR * 0.35); x = np.random.randn(n); t = np.arange(n) / SR
        x = np.convolve(x, np.ones(30) / 30, "same"); a = np.sin(np.pi * t / t[-1]) ** 2; return x * a * 0.8
    if kind == "boom":
        n = int(SR * 0.8); t = np.arange(n) / SR; return np.sin(2 * np.pi * (60 - 20 * t) * t) * env(n, 0.003, 0.25) * 0.9
    if kind == "stamp":
        return np.concatenate([sfx("boom")[: int(SR * 0.3)] * 0.8]) + 0
def wav(path, x):
    x = np.clip(x, -1, 1); s = (x * 32767).astype(np.int16); st = np.repeat(s[:, None], 2, axis=1)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
TOT = DUR + ENDD
np.random.seed(7); wav(os.path.join(OUT, "music.wav"), music(TOT))
CUE = {"g01_buyer": "pop", "g02a": "tick", "g02b": "tick", "g02c": "stamp", "g03_why": "boom", "g04_nofin": "whoosh",
       "g05_welcome": "whoosh", "g06b": "pop", "g07a": "pop", "g07b": "pop", "g07c": "pop", "g08b": "boom", "g08c": "whoosh",
       "g09c": "stamp", "g10a": "whoosh", "g10b": "pop", "g11_0": "tick", "g11_1": "tick", "g11_2": "tick", "g12a": "pop",
       "g12b": "pop", "g14": "whoosh", "g15a": "pop", "g15b": "boom"}
for k in ["farmers", "trucks", "port", "shipping", "custom"]: CUE["g13_" + k] = "tick"
fx = np.zeros(int(SR * (TOT + 1)))
for t0, t1, png, anim in EV:
    k = os.path.basename(png)[:-4]
    if k in CUE:
        s = sfx(CUE[k]); j = int((t0 + 0.05) * SR); fx[j:j + len(s)] += s
s = sfx("whoosh"); j = int(DUR * SR); fx[j:j + len(s)] += s; s = sfx("boom"); j = int((DUR + 0.25) * SR); fx[j:j + len(s)] += s
wav(os.path.join(OUT, "sfx.wav"), fx[: int(SR * TOT)] * 0.5)

# ---------------------------------------------------------------- 6. video: cut, frame, grade, overlays, captions
sel = "+".join(f"between(t,{s:.3f},{e:.3f})" for s, e in keep)
inputs = ["-i", RAW]
BOX = []
for t0, t1, png, _ in EV:                      # crop each overlay to its content (much faster render)
    im = Image.open(png); bb = im.getbbox(); cp = png[:-4] + "_c.png"; im.crop(bb).save(cp)
    dy = 0 if os.path.basename(png).startswith(("series", "g05")) else 110
    BOX.append((bb[0], bb[1] + dy, bb[2] - bb[0], bb[3] - bb[1]))
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{t1 + 0.1:.3f}", "-i", cp]
CROP = "crop=450:800:135:270"        # 1.6x punch-in: tight upper body, no legs; head top lands at ~32% of the frame
fc = [f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB,{CROP},scale={W}:{H}:flags=lanczos,unsharp=5:5:0.6,"
      f"eq=contrast=1.06:saturation=1.14:gamma=1.04:brightness=0.015,colortemperature=temperature=5100:mix=0.6,fps={FPS},format=yuv420p[v0]",
      f"[0:a]aselect='{sel}',asetpts=N/SR/TB,highpass=f=65,equalizer=f=140:t=q:w=0.8:g=3.5,equalizer=f=380:t=q:w=1.2:g=-1.5,"
      f"equalizer=f=3300:t=q:w=1.4:g=-2,deesser=i=0.25,acompressor=threshold=-24dB:ratio=2.2:attack=18:release=250:knee=6:makeup=2,aresample={SR}[voice]"]
last = "v0"
BR = []
if BROLL_SRC:    # cutaways: voice continues, picture cuts to the tablet B-roll
    TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
    for k, (a, b, ss) in enumerate([(at("welcome") - 0.1, at("talking") - 0.05, 22.0),
                                    (at("here's") - 0.1, at("product") - 0.15, 75.0),
                                    (at("farmers") - 0.1, at("what") - 0.1, 140.0)]):
        bp = os.path.join(OUT, f"broll{k}.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", f"{b - a + 0.2:.3f}", "-i", BROLL_SRC, "-an", "-vf",
                        f"{TM},crop=1350:2400:180:896,scale={W}:{H}:flags=lanczos,eq=contrast=1.06:saturation=1.14:gamma=1.04:brightness=0.015,"
                        f"colortemperature=temperature=5100:mix=0.6,fps={FPS},format=yuv420p", "-c:v", "libx264", "-crf", "14", bp], check=True)
        BR.append((a, b, bp))
for i, (t0, t1, png, anim) in enumerate(EV, start=1):
    d = 0.18
    al = f"[{i}:v]format=rgba,fade=t=in:st={t0:.3f}:d={d}:alpha=1,fade=t=out:st={max(t0, t1 - 0.15):.3f}:d=0.15:alpha=1"
    bx, by, bw, bh = BOX[i - 1]; cx, cy = bx + bw / 2, by + bh / 2
    if anim == "pop":
        al += f",scale=w='trunc(iw*(0.86+0.14*min(1,max(0,(t-{t0:.3f})/{d})))/2)*2':h=-2:eval=frame"
        xy = f"x='{cx:.0f}-w/2':y='{cy:.0f}-h/2'"
    elif anim == "slide":
        xy = f"x='{bx}-W+W*min(1,max(0,(t-{t0:.3f})/0.25))':y={by}"
    else: xy = f"x={bx}:y={by}"
    fc.append(al + f"[o{i}]")
    fc.append(f"[{last}][o{i}]overlay={xy}:enable='between(t,{t0:.3f},{t1:.3f})':eval=frame[v{i}]"); last = f"v{i}"
assp = os.path.join(OUT, "captions.ass").replace(":", "\\:")
fc.append(f"[{last}]subtitles='{assp}':fontsdir='{FD}'[vt]")
fc.append(f"[vt]tpad=stop_mode=add:stop_duration={ENDD}:color=0xB31700[vpad]")
n = len(EV) + 1
fc.append(f"[{n}:v]format=yuv420p,fps={FPS}[end]")
fc.append(f"[vpad][end]overlay=x='-W+W*min(1,(t-{DUR:.3f})/0.3)':y=0:enable='gte(t,{DUR:.3f})'[vout]")
fc.append(f"[voice]apad=whole_dur={TOT:.3f},asplit=2[vp][vsc]")
fc.append(f"[{n+1}:a][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[duck]")
fc.append(f"[duck]volume=-21dB[mus]")
fc.append(f"[{n+2}:a]volume=-6dB[fx]")
fc.append(f"[vp][mus][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89[aout]")
inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{TOT:.3f}", "-i", END_PNG, "-i", os.path.join(OUT, "music.wav"), "-i", os.path.join(OUT, "sfx.wav")]
for k, (a, b, bp) in enumerate(BR):
    inputs += ["-i", bp]; j = n + 3 + k
    fc.insert(2 + 2 * k, f"[{j}:v]setpts=PTS-STARTPTS+{a:.3f}/TB[br{k}]")
    fc.insert(3 + 2 * k, f"[{'v0' if k == 0 else f'vb{k-1}'}][br{k}]overlay=enable='between(t,{a:.3f},{b:.3f})':eof_action=pass[vb{k}]")
if BR:
    fc = [x.replace("[v0][o1]", f"[vb{len(BR)-1}][o1]", 1) for x in fc]
open(os.path.join(OUT, "filter.txt"), "w").write(";\n".join(fc))
MASTER = os.path.join(OUT, "ep2_master.mov")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex_script", os.path.join(OUT, "filter.txt"),
                "-map", "[vout]", "-map", "[aout]", "-t", f"{TOT:.3f}", "-c:v", "libx264", "-crf", "14", "-preset", "medium",
                "-c:a", "pcm_s16le", MASTER], check=True)

# ---------------------------------------------------------------- 7. loudness -14 LUFS + exports
r = subprocess.run(["ffmpeg", "-i", MASTER, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rfind("{"): r.rfind("}") + 1])
LN = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
X = ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-maxrate", "8M", "-bufsize", "16M", "-profile:v", "high", "-level", "4.2",
     "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", "30", "-g", "60",
     "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart"]
IG = os.path.join(OUT, "Ep2_Trade_Finance_Kenneth_Togbo_1080x1920_IG.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MASTER, "-af", LN, *X, IG], check=True)
LI = os.path.join(OUT, "Ep2_Trade_Finance_Kenneth_Togbo_LinkedIn.mp4")
COVER = os.path.join(A, "Cover_Ep2_Trade_Finance_1080x1920.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-t", "0.5", "-i", COVER, "-i", MASTER,
                "-filter_complex", f"[0:v]scale={W}:{H},format=yuv420p,setsar=1[c];[1:v]setsar=1[m];[c][m]concat=n=2:v=1:a=0[v];[1:a]{LN},adelay=500:all=1[a]",
                "-map", "[v]", "-map", "[a]", *X, LI], check=True)
json.dump({"duration_video": DUR, "total": TOT, "keep": keep, "events": [(a, b, os.path.basename(c)) for a, b, c, _ in EV],
           "words": words}, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
print("OK", round(DUR, 2), round(TOT, 2), IG, LI)
