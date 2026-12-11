#!/usr/bin/env python3
"""Trade Talks · Banks — Episode 2 ("Why trade without finance is just theory").

Builds the Instagram (1080x1920) and LinkedIn (cover 0.5 s + video) versions from the
re-recorded clip 0D65A764-8F3A-453E-9E92-BBF85084C26E.mp4, following the house prompt:
keep every word and cut only long blanks; tight upper-body framing; word-pop captions;
explainer graphics above the head that never touch the speaker; subtle SFX; an original
amapiano bed about 26 dB under the voice; -14 LUFS; H.264 at about 6 Mbps.

usage: build_final.py CONFIG.json OUTDIR   (CONFIG: {"parts":[{src,json,hlg,crop,drop,end}], "broll":path})
"""
import json, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

CFG = json.load(open(sys.argv[1])); OUT = sys.argv[2]
BROLL_SRC = CFG.get("broll")              # IMG_2948.MOV: silent tablet B-roll, same set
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

# ---------------------------------------------------------------- 1-2. per-part words, clean takes, a-roll
TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE = "eq=contrast=1.06:saturation=1.14:gamma=1.04:brightness=0.015,colortemperature=temperature=5100:mix=0.6"
VOICE = ("highpass=f=65,equalizer=f=140:t=q:w=0.8:g=3.5,equalizer=f=380:t=q:w=1.2:g=-1.5,equalizer=f=3300:t=q:w=1.4:g=-2,"
         "deesser=i=0.25,acompressor=threshold=-24dB:ratio=2.2:attack=18:release=250:knee=6:makeup=2")
PAD, GAP, SR = 0.15, 0.55, 48000
def load_words(js):
    ws = []
    for s_ in json.load(open(js))["segments"]:
        for w in s_["words"]: ws.append([w["word"].strip(), float(w["start"]), float(w["end"])])
    for i, w in enumerate(ws):               # whisper slips, checked against the script
        lw = w[0].lower().strip(",.?")
        if lw == "cashier": w[0] = "cashew"
        if lw == "spotter": w[0] = "exporter"
        if lw == "their" and i + 1 < len(ws) and ws[i + 1][0].lower().startswith("supporter"): w[0] = "the"
        if lw.startswith("supporters"): w[0] = "exporter"
        if lw == "need" and i > 0 and ws[i - 1][0].lower().startswith(("supporters", "exporter")): w[0] = "needs"
        if lw == "d" and i + 1 < len(ws) and ws[i + 1][0].startswith("'Ivoire"):
            w[0] = "d'Ivoire"; w[2] = ws[i + 1][2]; ws[i + 1][0] = ""
        if lw == "letting": w[0] = w[0].replace("letting", "lading")
        if lw == "pre" and i + 1 < len(ws) and ws[i + 1][0].startswith("-"):
            w[0] = "pre" + ws[i + 1][0]; w[2] = ws[i + 1][2]; ws[i + 1][0] = ""
        if lw == "advance" and i + 1 < len(ws) and ws[i + 1][0] == "a": w[0] = "advances"; ws[i + 1][0] = ""
    return [w for w in ws if w[0]]
def keep_ranges(ws, end_src):
    kp = [[max(0, ws[0][1] - 0.12), None]]
    for a, b in zip(ws, ws[1:]):
        if b[1] - a[2] > GAP: kp[-1][1] = a[2] + PAD; kp.append([b[1] - PAD, None])
    kp[-1][1] = end_src; return kp
def crop_at(c, z):            # punch-in z on base crop c=[w,h,x,y], keeping the head steady
    w, h, x, y = c; w2, h2 = w / z, h / z
    return f"crop={int(w2)//2*2}:{int(h2)//2*2}:{int(x + (w - w2) / 2)}:{int(y + (h - h2) * 0.3)}"
CH_D = 2.0                               # chapter card between parts
AROLL = []; words = []; CHAPTERS = []; PART_START = []; off = 0.0
for pi, p in enumerate(CFG["parts"]):
    ws = load_words(p["json"])
    ws = [w for w in ws if not any(a <= w[1] < b for a, b in p.get("drop", []))]
    end_src = min(ws[-1][2] + 0.35, p.get("end", 1e9)); kp = keep_ranges(ws, end_src)
    if p.get("sil"):                     # tighten: cut detected silences inside kept ranges, leaving 0.17 s each side
        for a, b in [tuple(map(float, l.split())) for l in open(p["sil"]) if l.strip()]:
            if b - a < 0.5: continue
            keep_ = p.get("sil_keep", 0.17); a, b = a + keep_, b - keep_; nk = []
            for s_, e_ in kp:
                if b <= s_ or a >= e_: nk.append([s_, e_]); continue
                if a - s_ > 0.25: nk.append([s_, a])
                if e_ - b > 0.25: nk.append([b, e_])
            kp = nk
    SP = float(p.get("speed", 1.0))      # playback speed for this part (pitch kept)
    kp = [[s_, s_ + max(1, round((e_ - s_) / SP * FPS)) / FPS * SP] for s_, e_ in kp]   # whole output frames: no A/V drift
    def s2o(t, kp=kp, SP=SP):
        o = 0.0
        for s_, e_ in kp:
            if t < s_: return o
            if t <= e_: return o + (t - s_) / SP
            o += (e_ - s_) / SP
        return o
    if pi > 0:                           # chapter card: transition into the next part
        card = os.path.join(G, f"chapter{pi}.png"); im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
        ttl = p.get("chapter", ["PART 2", "WHO SITS IN", "THE MIDDLE?"])
        d.text(((W - d.textbbox((0, 0), ttl[0], font=INTERB(44))[2]) // 2, 700), ttl[0], font=INTERB(44), fill=CREAM)
        for k, line in enumerate(ttl[1:]):
            f_ = ANTON(170); d.text(((W - d.textbbox((0, 0), line, font=f_)[2]) // 2, 790 + k * 200), line, font=f_, fill=WHITE)
        im.save(card); cp_ = os.path.join(OUT, f"chapter{pi}.mov")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", str(FPS), "-t", str(CH_D), "-i", card,
                        "-f", "lavfi", "-t", str(CH_D), "-i", f"anullsrc=r={SR}:cl=stereo", "-vf",
                        f"scale={W}:{H},zoompan=z='1+0.0006*on':d=1:s={W}x{H}:fps={FPS},format=yuv420p", "-c:v", "libx264", "-crf", "14",
                        "-c:a", "pcm_s16le", "-shortest", cp_], check=True)
        AROLL.append(cp_); CHAPTERS.append((off, CH_D)); off += CH_D
    PART_START.append(off)
    pre = (TM + ",") if p.get("hlg") else ""
    segs = []; pp = os.path.join(OUT, f"part{pi}.mov")
    reuse = os.environ.get("REUSE") == "1" and os.path.exists(pp)
    for k, (s_, e_) in enumerate([] if reuse else kp):    # one ffmpeg per cut: keeps memory low on long parts
        # slow zoom on the talking shot, alternating direction on every cut (also hides jump cuts):
        # even segments push in from 1.00, odd segments pull out from 1.08
        dur = (e_ - s_) / SP; dz = min(0.05, 0.012 * dur)
        z0, z1 = (1.0, 1.0 + dz) if k % 2 == 0 else (1.08, 1.08 - dz)
        zx = f"({z0:.4f}+({z1 - z0:.4f})*min(t/{dur:.3f},1))"
        vf = (f"setpts=PTS/{SP},{pre}{crop_at(p['crop'], 1.0)},scale={W}:{H}:flags=lanczos,"
              f"scale=w='trunc({W}*{zx}/2)*2':h='trunc({H}*{zx}/2)*2':eval=frame:flags=bicubic,"
              f"crop={W}:{H}:'(iw-{W})/2':'(ih-{H})*0.3',"
              f"unsharp=5:5:0.5,{GRADE},fps={FPS},format=yuv420p,setsar=1")
        af = ((f"atempo={SP}," if SP != 1.0 else "") + f"aformat=sample_rates={SR}:channel_layouts=stereo,"
              f"apad,atrim=0:{dur:.5f},afade=t=in:d=0.012,afade=t=out:st={max(0, dur - 0.02):.3f}:d=0.02")
        sp = os.path.join(OUT, f"p{pi}_seg{k:03d}.mov"); segs.append(sp)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s_:.3f}", "-t", f"{e_ - s_:.4f}", "-i", p["src"], "-vf", vf, "-af", af,
                        "-frames:v", str(round(dur * FPS)), "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-threads", "4",
                        "-c:a", "pcm_s16le", sp], check=True)
    if not reuse:
     lst = os.path.join(OUT, f"part{pi}_list.txt"); open(lst, "w").write("".join(f"file '{x}'\n" for x in segs))
     subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "copy",
                    "-af", f"{VOICE},aresample={SR}", "-c:a", "pcm_s16le", pp], check=True)
     for x in segs: os.remove(x)
    AROLL.append(pp)
    for w in ws: words.append([w[0], off + s2o(w[1]), off + s2o(w[2])])
    off += sum(e_ - s_ for s_, e_ in kp) / SP
DUR = off
RAW = os.path.join(OUT, "aroll.mov")
fca = "".join(f"[{k}:v][{k}:a]" for k in range(len(AROLL))) + f"concat=n={len(AROLL)}:v=1:a=1[v][a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *sum([["-i", x] for x in AROLL], []), "-filter_complex", fca, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-c:a", "pcm_s16le", RAW], check=True)
P2 = PART_START[1] if len(PART_START) > 1 else None
def at2(word, n=1):
    """like at(), counting only inside Part 2"""
    k = 0
    for w in words:
        if P2 is not None and w[1] >= P2 and w[0].lower().strip(",.?!\"") == word.lower():
            k += 1
            if k == n: return w[1]
    raise KeyError(word)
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
P1END = (P2 - CH_D) if P2 is not None else DUR
d.text(((W - tw) // 2, 180), s, font=f, fill=RED); add(t_nothing, P1END, save(im, "g15b"))
# deal-fails red flash (full frame, 0.3 s) on "dies"
im = Image.new("RGBA", (W, H), RED + (120,)); add(t_dies, t_dies + 0.3, save(im, "fx_redflash", sh=False), "fade")

# ================================================================ PART 2 graphics (keyed on the teleprompter words)
def P2G(fn):
    if P2 is None: return
    try: fn()
    except KeyError as e: print("Part 2 graphic skipped, word not found:", fn.__name__, e)
P2END = DUR
def nxt(*cands):            # first word time after t among candidates, else P2END
    return min([c for c in cands if c is not None] + [P2END])
def aft(w, t):              # first Part 2 occurrence of w at or after time t
    for x in words:
        if P2 is not None and x[1] >= max(P2, t) and x[0].lower().strip(",.?!\"") == w.lower(): return x[1]
    return None
def tryat(w, n=1):
    try: return at2(w, n)
    except KeyError: return None
def g_bank():
    t_bank = at2("bank"); t_end = nxt(tryat("precisely"), tryat("trade"))
    im = canvas(); pill(im, 70, 260, 300, 96, "Buyer", "tick", size=42); pill(im, 710, 260, 300, 96, "Seller", "tick", size=42)
    d = ImageDraw.Draw(im); d.line((380, 308, 700, 308), fill=GREEN, width=10)
    d.ellipse((470, 228, 610, 368), fill=INK)                         # bank icon
    d.polygon([(540, 250), (490, 280), (590, 280)], fill=WHITE)
    for x in (500, 527, 554, 581): d.rectangle((x - 6, 288, x + 6, 330), fill=WHITE)
    d.rectangle((488, 334, 592, 344), fill=WHITE)
    d.text((440, 390), "THE BANK", font=ANTON(64), fill=WHITE)
    add(t_bank, t_end + 2.5, save(im, "p2_bank"))
def g_tf():
    t = at2("finance"); add(t, nxt(tryat("job"), tryat("its")) , giant("TRADE FINANCE", "p2_tf", WHITE))
def g_risk():
    t = at2("risk"); im = canvas(); d = ImageDraw.Draw(im)
    pill(im, 260, 200, 560, 100, "Risk: off your back", "tick"); add(t, nxt(tryat("first")), save(im, "p2_risk"))
def g_lc():
    t0 = at2("letter"); t1 = nxt(tryat("second"))
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 130, 1010, 480), radius=26, fill=(255, 255, 255, 245))
    d.text((110, 150), "TOOL 1", font=INTERB(30), fill=RED); d.text((110, 185), "LETTER OF CREDIT", font=ANTON(84), fill=INK)
    d.rounded_rectangle((110, 330, 400, 430), radius=18, fill=INK); d.text((132, 356), "Buyer's bank", font=INTER(40), fill=WHITE)
    d.line((420, 380, 640, 380), fill=RED, width=10); d.polygon([(660, 380), (632, 362), (632, 398)], fill=RED)
    d.text((430, 300), "pays on documents", font=CAV(44), fill=RED)
    d.rounded_rectangle((680, 330, 970, 430), radius=18, fill=WHITE, outline=INK, width=4); d.text((722, 356), "Exporter", font=INTER(40), fill=INK)
    add(t0, t1 - 0.05, save(im, "p2_lc"))
def g_pre():
    t0 = tryat("pre-shipment") or at2("pre"); t1 = nxt(aft("now", t0), aft("tips", t0))
    im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "TOOL 2", font=INTERB(30), fill=CREAM)
    d.text((90, 175), "PRE-SHIPMENT FINANCE", font=ANTON(84), fill=WHITE); add(t0 - 0.1, t1 - 0.05, save(im, "p2_pre"))
    im = canvas(); d = ImageDraw.Draw(im); d.text((90, 300), "$ cash today", font=INTER(50), fill=GOLD)
    add(at2("cash") if tryat("cash") else t0 + 2, t1 - 0.05, save(im, "p2_pre_cash"))
    for k, (w, x) in enumerate([("farmers", 480), ("trucks", 700), ("port", 880)]):
        tw_ = aft(w, t0)
        if tw_ is None or tw_ >= t1: continue
        im = canvas(); d = ImageDraw.Draw(im); f_ = INTER(40); lab = w.capitalize(); L = text_w(d, lab, f_)
        d.rounded_rectangle((x - 10, 380, x + L + 34, 450), radius=35, fill=WHITE); d.text((x + 12, 390), lab, font=f_, fill=INK)
        add(tw_, t1 - 0.05, save(im, f"p2_chip_{w}"))
def g_tips():
    t0 = at2("tips"); t_one = aft("question", t0) or aft("one", t0); t1 = t_one or t0 + 4
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 150, W, 450), fill=RED)
    s1 = "TIPS OF THE DAY"; d.text(((W - text_w(d, s1, ANTON(120))) // 2, 165), s1, font=ANTON(120), fill=WHITE)
    s2 = "ASK YOUR BANK"; d.text(((W - text_w(d, s2, ANTON(84))) // 2, 315), s2, font=ANTON(84), fill=INK)
    add(t0 - 0.1, t1 - 0.05, save(im, "p2_tips", sh=False), "slide")
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 100, W, 160), fill=RED)
    d.text((70, 106), "TIPS OF THE DAY · ASK YOUR BANK", font=INTERB(38), fill=WHITE)
    add(t1, nxt(tryat("let's"), tryat("back")) - 0.1, save(im, "p2_tips_bar", sh=False), "fade")
def qcard(num, q, sub, name, t0, t1, t_sub):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 190, 1010, 470), radius=26, fill=(255, 255, 255, 245))
    d.ellipse((100, 215, 190, 305), fill=RED); d.text((128, 214), num, font=ANTON(70), fill=WHITE)
    y = 220
    for line in q: d.text((215, y), line, font=INTER(46), fill=INK); y += 62
    add(t0, t1, save(im, name))
    if t_sub is not None:
        im = canvas(); d = ImageDraw.Draw(im); d.text((215, 400), sub, font=CAV(46), fill=RED); add(t_sub, t1, save(im, name + "_sub"))
def g_q1():
    tq = aft("question", at2("tips")); t0 = tq if tq else at2("one"); t1 = nxt(aft("question", t0 + 0.5)) - 0.05
    qcard("1", ["\"Can you CONFIRM my", "buyer's letter of credit?\""], "= your bank pays you, even if theirs doesn't", "p2_q1", t0, t1, aft("confirms", t0))
def g_q2():
    t0 = aft("question", aft("question", at2("tips")) + 0.5) or at2("two"); t1 = nxt(aft("more", t0), aft("thing", t0)) - 0.05
    qcard("2", ["\"Can you finance my production", "against a CONFIRMED ORDER?\""], "= pre-shipment finance", "p2_q2", t0, t1, aft("that", t0))
def g_docs():
    t0 = tryat("documentation") or at2("documents"); t1 = nxt(tryat("let's"), tryat("back")) - 0.1
    for k, (lab, w) in enumerate([("Invoice", "invoice"), ("Bill of lading", "bill"), ("Certificate of origin", None)]):
        im = canvas(); pill(im, 250, 190 + k * 100, 580, 86, lab, "tick", size=40)
        add(t0 + 0.35 * k, t1, save(im, f"p2_doc{k}"))
    tm = aft("mistake", t0)
    if tm:
        im = canvas(); d = ImageDraw.Draw(im); d.text((250, 500), "one mistake = payment delayed", font=CAV(52), fill=(255, 120, 100))
        add(tm, t1, save(im, "p2_doc_warn"))
def g_route2():
    t0 = at2("back") if tryat("back") else at2("cashew"); t_moves = aft("moved", t0) or aft("moves", t0); t1 = t_moves - 0.05
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((90, 130, 990, 360), radius=26, fill=(255, 255, 255, 245))
    d.text((130, 150), "EXPORTER", font=INTERB(30), fill=(120, 120, 120)); d.text((130, 190), "Côte d'Ivoire", font=INTER(58), fill=INK)
    d.text((640, 150), "BUYER", font=INTERB(30), fill=(120, 120, 120)); d.text((640, 190), "Egypt", font=INTER(58), fill=INK)
    d.line((470, 255, 590, 255), fill=GREEN, width=10); d.polygon([(600, 255), (572, 237), (572, 273)], fill=GREEN)
    d.text((130, 275), "cashew", font=CAV(60), fill=RED)
    add(t0, t1, save(im, "p2_route"))
    for k, (lab, w) in enumerate([("LC opened", "opens"), ("Pre-shipment finance", "gives"), ("Paid", "paid"), ("90 days for the buyer", "ninety")]):
        tw_ = aft(w, t0) or (aft("90", t0) if w == "ninety" else None)
        if tw_ is None: continue
        im = canvas(); d = ImageDraw.Draw(im); x = 110 + (k % 2) * 450; y = 380 + (k // 2) * 80
        d.rounded_rectangle((x, y, x + 430, y + 66), radius=33, fill=GREEN); d.text((x + 24, y + 10), "✓ " if False else "", font=INTER(36), fill=WHITE)
        d.text((x + 24, y + 12), lab, font=INTER(36), fill=WHITE); add(tw_, t1, save(im, f"p2_route_{k}"))
    im = canvas(); d = ImageDraw.Draw(im); f_ = ANTON(170); s_ = "THE DEAL MOVES"; tw_ = text_w(d, s_, f_)
    if tw_ > W - 80: f_ = ANTON(int(170 * (W - 80) / tw_)); tw_ = text_w(d, s_, f_)
    d.text(((W - tw_) // 2, 180), s_, font=f_, fill=(60, 200, 110)); add(t_moves + 0.1, nxt(tryat("but", 1) if False else None, tryat("problem")) - 0.2, save(im, "p2_moves"))
def g_gap():
    t0 = at2("problem"); t1 = nxt(tryat("remember")) - 0.05
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((90, 130, 90 + text_w(d, "THE REAL GAP", ANTON(80)) + 40, 240), fill=RED)
    d.text((110, 132), "THE REAL GAP", font=ANTON(80), fill=WHITE); add(t0, t1, save(im, "p2_gap"))
    tn = tryat("no")
    if tn:
        im = canvas(); d = ImageDraw.Draw(im); pill(im, 90, 290, 430, 96, "Bank says NO", "x", dark=True, size=42); add(tn, t1, save(im, "p2_no"))
    ts_ = tryat("small")
    if ts_:
        im = canvas(); d = ImageDraw.Draw(im); pill(im, 560, 290, 430, 96, "SMEs refused first", "x", size=40); add(ts_, t1, save(im, "p2_sme"))
    tf = None
    for k in range(1, 6):
        x = tryat("finance", k)
        if x and x > (tryat("it", 1) or 0) and x > t0 + 3: tf = x; break
    if tf: add(tf, t1, giant("FINANCE", "p2_fin"))
def g_close():
    t0 = at2("remember"); t_th = tryat("theory") or t0 + 2.5; t1 = nxt(tryat("next"), tryat("in", 99)) - 0.05
    f_ = ANTON(104); im = canvas(); d = ImageDraw.Draw(im)
    d.text((90, 140), "TRADE WITHOUT", font=f_, fill=WHITE); d.text((90, 280), "IS JUST", font=f_, fill=WHITE)
    add(t0, t1, save(im, "p2_close_a"))
    im2 = canvas(); d2 = ImageDraw.Draw(im2); x0 = 90 + text_w(d2, "TRADE WITHOUT ", f_) + 14
    boxword(d2, x0, 140, "FINANCE", f_, INK, WHITE); add(t0 + 0.6, t1, save(im2, "p2_close_b"))
    im3 = canvas(); d3 = ImageDraw.Draw(im3); boxword(d3, 90 + text_w(d3, "IS JUST ", f_) + 10, 280, "THEORY.", f_, WHITE, RED)
    add(t_th, t1, save(im3, "p2_close_c"))
for fn in (g_bank, g_tf, g_risk, g_lc, g_pre, g_tips, g_q1, g_q2, g_docs, g_route2, g_gap, g_close): P2G(fn)

# end card (red wipe), 3.2 s
ENDD = 3.2
im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
label(d, "TRADE TALKS · BANKS", 560, fill=CREAM, size=40)
for i, s in enumerate(["NEXT EPISODE:", "WHO IS CLOSING", "THE GAP?"] if P2 is not None else ["NEXT EPISODE:", "WHO SITS IN", "THE MIDDLE?"]):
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
KEY = {"finance", "finances", "theory", "banks", "bank", "dies", "nobody", "nothing", "moves", "cash", "today", "risk", "90", "confirm", "documents", "mistake", "gap", "credit", "no"}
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
def kick():
    n = int(SR * 0.35); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12)
def hat(open_=False):
    n = int(SR * (0.12 if open_ else 0.035)); x = np.random.randn(n); x = x - np.convolve(x, np.ones(8) / 8, "same")
    return x * env(n, 0.0005, 0.05 if open_ else 0.01) * 0.3
def snare(dur=0.18, amp=1.0):
    n = int(SR * dur); t = np.arange(n) / SR; x = np.random.randn(n) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.5
    return x * env(n, 0.001, 0.05) * amp
def bass(f, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t)
    x = np.convolve(x, np.ones(24) / 24, "same"); return x * env(n, 0.004, dur * 0.6) * 0.5
def riser(dur):
    n = int(SR * dur); t = np.arange(n) / SR; x = np.random.randn(n)
    k = np.linspace(80, 6, n).astype(int); y = np.array([0.0] * n); acc = 0
    x = np.convolve(x, np.ones(12) / 12, "same")
    return x * (t / dur) ** 2 * 0.6 + np.sin(2 * np.pi * (200 + 900 * (t / dur) ** 2) * t) * (t / dur) ** 2 * 0.15
def music(total, drops=(), risers=()):
    """'Deadline': original tension bed, 124 BPM, A minor, pulsing 8th bass, 16th hats, kick, string-ish stabs."""
    bpm = 124; beat = 60 / bpm; bar = 4 * beat; n = int(SR * (total + 3)); out = np.zeros(n)
    prog = [(55.0, [220, 261.6, 329.6]), (43.65, [174.6, 220, 261.6]), (36.71, [146.8, 174.6, 220]), (41.2, [164.8, 207.7, 246.9])]  # Am F Dm E
    def put(x, t):
        j = int(t * SR)
        if 0 <= j < n: out[j:j + len(x)] += x[: n - j]
    for b in range(int(total / bar) + 2):
        t0 = b * bar; root, ch = prog[b % 4]
        for k in range(8): put(bass(root, beat / 2 * 0.95), t0 + k * beat / 2)
        for k in range(4): put(kick() * 0.9, t0 + k * beat) if k in (0, 2) or b % 2 else put(kick() * 0.9, t0 + k * beat) if k == 0 else None
        for k in range(16): put(hat(k % 4 == 2) * (1 if k % 2 else 0.6), t0 + k * beat / 4)
        put(snare(amp=0.35), t0 + beat); put(snare(amp=0.35), t0 + 3 * beat)
        st = pad(ch, beat * 1.6) * 1.6; put(st, t0); put(st * 0.7, t0 + 2.5 * beat)
    for t, d in risers: put(riser(d) * 0.7, max(0, t - d))
    out = out[: int(SR * total)]
    for a, b in drops:                                     # music drops out (e.g. on "Why?")
        ia, ib = int(a * SR), int(b * SR); g = np.ones(ib - ia) * 0.08; out[ia:ib] *= g[: len(out[ia:ib])]
    # resolve: final A-minor chord on the end card
    fin = pad([110, 220, 261.6, 329.6], 3.0) * 3; put_t = total - 3.0; j = int(put_t * SR); out[j:j + len(fin)] = out[j:j + len(fin)] * 0.3 + fin[: len(out) - j]
    fade = int(SR * 1.2); out[-fade:] *= np.linspace(1, 0, fade)
    return out / np.max(np.abs(out)) * 0.8
def sfx(kind):
    if kind == "pop":
        n = int(SR * 0.09); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 - 4000 * t) * t) * env(n, 0.001, 0.03) * 0.5
    if kind in ("tick", "click"):
        n = int(SR * 0.04); t = np.arange(n) / SR; return np.sin(2 * np.pi * (2400 if kind == "tick" else 3600) * t) * env(n, 0.0005, 0.008) * 0.45
    if kind == "whoosh":
        n = int(SR * 0.35); x = np.random.randn(n); t = np.arange(n) / SR
        x = np.convolve(x, np.ones(30) / 30, "same"); a = np.sin(np.pi * t / t[-1]) ** 2; return x * a * 0.8
    if kind == "boom":
        n = int(SR * 0.8); t = np.arange(n) / SR; return np.sin(2 * np.pi * (60 - 20 * t) * t) * env(n, 0.003, 0.25) * 0.9
    if kind == "stamp":
        return sfx("boom")[: int(SR * 0.3)] * 0.8 + np.pad(snare(0.2, 0.5), (0, int(SR * 0.1)))[: int(SR * 0.3)]
    if kind == "nope":                                       # deal fails: descending two-tone buzz + record scratch
        n = int(SR * 0.7); t = np.arange(n) / SR; f = np.where(t < 0.3, 220, 160)
        buzz = np.sign(np.sin(2 * np.pi * f * t)) * 0.25 * env(n, 0.005, 0.5)
        m = int(SR * 0.25); tt = np.arange(m) / SR; sc = np.random.randn(m) * np.abs(np.sin(2 * np.pi * 14 * tt)) * 0.5
        sc = np.convolve(sc, np.ones(6) / 6, "same"); return np.concatenate([sc, np.zeros(n - m)]) + buzz
    if kind == "drumroll":                                   # 1.2 s accelerating snare roll ending in a crash-ish hit
        n = int(SR * 1.5); out = np.zeros(n); t = 0.0; gap = 0.09
        while t < 1.2:
            j = int(t * SR); x = snare(0.06, 0.25 + 0.5 * t / 1.2); out[j:j + len(x)] += x[: n - j]; t += gap; gap = max(0.028, gap * 0.9)
        j = int(1.2 * SR); x = snare(0.3, 0.9) + 0; out[j:j + len(x)] += x[: n - j]; return out
    if kind == "riser":
        return riser(1.2)
    return np.zeros(10)
def wav(path, x):
    x = np.clip(x, -1, 1); s = (x * 32767).astype(np.int16); st = np.repeat(s[:, None], 2, axis=1)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
TOT = DUR + ENDD
np.random.seed(7)
DROPS = [(t_why - 0.05, at("because") - 0.1)] + [(a, a + d) for a, d in CHAPTERS]
RISERS = [(a, 1.6) for a, d in CHAPTERS]
wav(os.path.join(OUT, "music.wav"), music(TOT, DROPS, RISERS))
CUE = {"g01_buyer": "pop", "g02a": "click", "g02b": "click", "g02c": "stamp", "fx_redflash": "nope", "g03_why": "boom", "g04_nofin": "whoosh",
       "g05_welcome": "whoosh", "g06b": "pop", "g07a": "pop", "g07b": "pop", "g07c": "pop", "g08b": "boom", "g08c": "whoosh",
       "g09c": "stamp", "g10a": "whoosh", "g10b": "pop", "g11_0": "tick", "g12a": "pop", "g12b": "pop", "g15a": "pop", "g15b": "boom",
       "p2_bank": "boom", "p2_tf": "whoosh", "p2_risk": "click", "p2_lc": "whoosh", "p2_pre": "whoosh", "p2_pre_cash": "pop",
       "p2_tips": "boom", "p2_tips_bar": "click", "p2_q1": "pop", "p2_q2": "pop", "p2_q1_sub": "click", "p2_q2_sub": "click",
       "p2_doc0": "tick", "p2_doc1": "tick", "p2_doc2": "tick", "p2_doc_warn": "pop", "p2_route": "whoosh",
       "p2_route_0": "tick", "p2_route_1": "tick", "p2_route_2": "tick", "p2_route_3": "tick", "p2_moves": "boom",
       "p2_gap": "whoosh", "p2_no": "stamp", "p2_sme": "click", "p2_fin": "boom", "p2_close_a": "whoosh", "p2_close_c": "stamp"}
ROLL_BEFORE = {"p2_bank", "p2_tips"}                     # drum roll builds into these reveals
for k in ["farmers", "trucks", "port"]: CUE["p2_chip_" + k] = "click"
for k in ["farmers", "trucks", "port", "shipping", "custom"]: CUE["g13_" + k] = "tick"
fx = np.zeros(int(SR * (TOT + 1)))
for t0, t1, png, anim in EV:
    k = os.path.basename(png)[:-4]
    if k in CUE:
        s = sfx(CUE[k]); j = int((t0 + 0.05) * SR); fx[j:j + len(s)] += s
    if k in ROLL_BEFORE:
        s = sfx("drumroll") * 0.8; j = max(0, int((t0 + 0.05 - 1.2) * SR)); fx[j:j + len(s)] += s[: len(fx) - j]
for a, d in CHAPTERS:
    s = sfx("whoosh"); j = int(a * SR); fx[j:j + len(s)] += s; s = sfx("boom") * 0.7; j = int((a + 0.15) * SR); fx[j:j + len(s)] += s
    s = sfx("whoosh"); j = int((a + d - 0.2) * SR); fx[j:j + len(s)] += s
s = sfx("whoosh"); j = int(DUR * SR); fx[j:j + len(s)] += s; s = sfx("boom"); j = int((DUR + 0.25) * SR); fx[j:j + len(s)] += s
wav(os.path.join(OUT, "sfx.wav"), fx[: int(SR * TOT)] * 0.5)

# ---------------------------------------------------------------- 6. video: cut, frame, grade, overlays, captions
inputs = ["-i", RAW]
BOX = []
for t0, t1, png, _ in EV:                      # crop each overlay to its content (much faster render)
    im = Image.open(png); bb = im.getbbox(); cp = png[:-4] + "_c.png"; im.crop(bb).save(cp)
    dy = 0 if os.path.basename(png).startswith(("series", "g05")) else 110
    BOX.append((bb[0], bb[1] + dy, bb[2] - bb[0], bb[3] - bb[1]))
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{t1 + 0.1:.3f}", "-i", cp]
T_DIE = at("dies")
fc = [f"[0:v]format=yuv420p,setsar=1[a0]", f"[0:a]aresample={SR}[voice]",
      # "deal fails" hit: desaturate + camera shake for 0.7 s on "dies"
      f"[a0]split[am][as]",
      f"[as]hue=s=0,eq=contrast=1.25,crop=w=iw-80:h=ih-142:x='40+34*sin(t*97)':y='71+34*cos(t*83)',scale={W}:{H},setsar=1[ash]",
      f"[am][ash]overlay=enable='between(t,{T_DIE - 0.05:.3f},{T_DIE + 0.7:.3f})'[v0]"]
last = "v0"
BR = []
if BROLL_SRC:    # cutaways: voice continues, picture cuts to the tablet B-roll
    TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
    for k, (a, b, ss) in enumerate([(at("welcome") - 0.1, at("talking") - 0.05, 22.0),
                                    (at("here's") - 0.1, at("product") - 0.15, 75.0),
                                    (at("farmers") - 0.1, at("what") - 0.1, 140.0)]):
        bp = os.path.join(OUT, f"broll{k}.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", f"{b - a + 0.2:.3f}", "-i", BROLL_SRC, "-an", "-vf",
                        f"{TM},crop=1200:2134:255:981,scale={W}:{H}:flags=lanczos,eq=contrast=1.06:saturation=1.14:gamma=1.04:brightness=0.015,"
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
json.dump({"duration_video": DUR, "total": TOT, "parts": PART_START, "chapters": CHAPTERS, "events": [(a, b, os.path.basename(c)) for a, b, c, _ in EV],
           "words": words}, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
print("OK", round(DUR, 2), round(TOT, 2), IG, LI)
