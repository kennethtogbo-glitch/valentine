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
RED, INK, CREAM, WHITE, GREEN, GOLD = (179, 23, 0), (20, 20, 20), (239, 230, 218), (255, 255, 255), (18, 118, 52), (196, 128, 0)

def F(name, size): return ImageFont.truetype(os.path.join(FD, name), size)
ANTON = lambda s: F("Anton-Regular.ttf", s)
INTER = lambda s: F("Inter-ExtraBold2.ttf", s)
INTERB = lambda s: F("Inter-Bold2.ttf", s)
CAV = lambda s: F("Caveat-Bold.ttf", s)

# ---------------------------------------------------------------- 1-2. per-part words, clean takes, a-roll
TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE = "eq=contrast=1.08:saturation=1.12:gamma=1.03:brightness=0.012,colortemperature=temperature=4600:mix=0.7,colorbalance=rm=0.02:gm=0.0:bm=-0.02"
VOICE = ("highpass=f=75,afftdn=nr=8:nf=-44:tn=1,equalizer=f=160:t=q:w=1.0:g=2,equalizer=f=330:t=q:w=1.2:g=-2.5,"
         "equalizer=f=3200:t=q:w=1.6:g=2.5,equalizer=f=9500:t=h:w=0.7:g=1.5,deesser=i=0.3,"
         "acompressor=threshold=-22dB:ratio=2.5:attack=12:release=220:knee=6:makeup=2.5")
PAD, GAP, SR = 0.15, 0.55, 48000
def wav(path, x):
    x = np.clip(x, -1, 1); s = (x * 32767).astype(np.int16); st = np.repeat(s[:, None], 2, axis=1)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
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
        if lw == "biased": w[0] = "buyer's"
        if lw == "threat" and i + 1 < len(ws) and ws[i + 1][0].lower().startswith("talks"): w[0] = "Trade"
        if lw == "good" and i + 1 < len(ws) and ws[i + 1][0].lower().startswith("arrived"): w[0] = w[0].replace("good", "goods")
        if lw == "say" and i > 0 and ws[i - 1][0].lower() == "credit": w[0] = "says"
        if lw == "mistakes" and i + 1 < len(ws) and ws[i + 1][0].lower() == "number": w[0] = "Mistake"
        if lw == "cote": w[0] = "Côte"
        if lw == "former" and i + 1 < len(ws) and ws[i + 1][0].lower() == "small": w[0] = "formal"
        if lw == "missed" and i > 0 and ws[i - 1][0].lower() == "are": w[0] = w[0].replace("missed", "mixed")
        if lw == "it" and i + 1 < len(ws) and ws[i + 1][0].lower() == "has" and i + 3 < len(ws) and ws[i + 3][0].lower() == "simple": w[0] = "He"
        if lw == "porter" and i > 0 and ws[i - 1][0].lower() == "as": ws[i - 1][0] = ""; w[0] = "exporter" + (w[0][-1] if w[0][-1] in ",." else "")
        if lw == "strabant": w[0] = "extra bank"
        if w[0][:1] == "." and w[0][1:2].isdigit() and i > 0 and ws[i - 1][0][-1:].isdigit(): ws[i - 1][0] += w[0]; ws[i - 1][2] = w[2]; w[0] = ""
        if lw.strip(",.?!") in ("afcfda", "afcfta", "afcft"): w[0] = "AfCFTA" + (w[0][-1] if w[0][-1] in ",.?!" else "")
        if lw == "facing" and i > 1 and ws[i - 1][0].lower() == "is" and ws[i - 2][0].lower() == "who": w[0] = "fixing"
        if lw in ("paps", "papps", "paps."): w[0] = w[0].replace("PAPS", "PAPSS").replace("paps", "PAPSS")
        if lw == "note" and i + 2 < len(ws) and ws[i + 2][0].lower() == "toll": w[0] = "No"; ws[i + 1][0] = ""; ws[i + 2][0] = "detour"
        if lw == "for" and i + 1 < len(ws) and ws[i + 1][0] == "40": w[0] = "from"
        if lw == "%" and i > 0: ws[i - 1][0] += "%"; ws[i - 1][2] = w[2]; w[0] = ""
        if lw == "-african" or w[0].startswith("-"): ws[i - 1][0] += w[0]; ws[i - 1][2] = w[2]; w[0] = ""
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
    if p.get("vo"):                      # voice-over insert: a separately recorded line over full-screen graphic pages
        PART_START.append(off); pp = os.path.join(OUT, f"part{pi}.mov")
        a_, b_ = p["vo_in"], p["vo_out"]; dur = round((b_ - a_) * FPS) / FPS
        if not (os.environ.get("REUSE") == "1" and os.path.exists(pp)) and not os.environ.get("GFXONLY"):
            ins = []; fc = ""; last = "0:v"
            for k, (png, t_) in enumerate(p["bg"]): ins += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.4f}", "-i", png]
            for k, (png, t_) in enumerate(p["bg"][1:], 1):
                fc += f"[{last}][{k}:v]overlay=enable='gte(t,{t_ - a_:.3f})'[o{k}];"; last = f"o{k}"
            zx = f"(1+0.04*t/{dur:.3f})"
            fc += (f"[{last}]scale=w='trunc({W}*{zx}/2)*2':h='trunc({H}*{zx}/2)*2':eval=frame:flags=bicubic,crop={W}:{H},fps={FPS},format=yuv420p,setsar=1[v];"
                   f"[{len(p['bg'])}:a]aformat=sample_rates={SR}:channel_layouts=stereo,highpass=f=90,afftdn=nr=14:nf=-40:tn=1,{VOICE},volume={p.get('gain', 0)}dB,"
                   f"apad,atrim=0:{dur:.5f},afade=t=in:d=0.03,afade=t=out:st={max(0, dur - 0.08):.3f}:d=0.08[a]")
            subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-ss", f"{a_:.3f}", "-t", f"{dur:.4f}", "-i", p["vo"], "-filter_complex", fc,
                            "-map", "[v]", "-map", "[a]", "-frames:v", str(round(dur * FPS)), "-c:v", "libx264", "-crf", "14", "-preset", "medium",
                            "-c:a", "pcm_s16le", pp], check=True)
        for w in p["words"]: words.append([w[0], off + w[1] - a_, off + w[2] - a_])
        AROLL.append(pp); off += dur; continue
    ws = load_words(p["json"])
    for f_ in p.get("fix", []):        # per-episode word fixes: [source time, new word(, old word)]
        for w in ws:
            if abs(w[1] - f_[0]) < 0.06 and (len(f_) < 3 or w[0].strip().lower().strip(",.?!") == f_[2]): w[0] = f_[1]
    ex = []
    for w in ws:                                   # a fix may hold several words: spread them over the word's time
        parts_ = w[0].split()
        if len(parts_) <= 1: ex.append(w); continue
        st_, en_ = w[1], max(w[2], w[1] + 0.12 * len(parts_)); dd = (en_ - st_) / len(parts_)
        for k_, pw_ in enumerate(parts_): ex.append([pw_, st_ + k_ * dd, st_ + (k_ + 1) * dd] + list(w[3:]))
    ws = ex
    for a_, b_, nw_ in p.get("rewords", []):   # replace the caption words in [a_, b_) with re-transcribed ones
        tail_ = list(ws[0][3:]) if ws else []
        ws = [w for w in ws if not (a_ <= w[1] < b_)] + [[x, y, z] + tail_ for x, y, z in nw_]
    ws.sort(key=lambda w: w[1])
    ws = [w for w in ws if w[0] and not any(a <= w[1] < b for a, b in p.get("drop", []))]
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
    for a, b in [(x + 0.04, y - 0.04) for x, y in p.get("drop", [])] + [tuple(h) for h in p.get("hard", [])]:   # drops and hard cuts remove the audio too
        nk = []
        for s_, e_ in kp:
            if b <= s_ or a >= e_: nk.append([s_, e_]); continue
            if a - s_ > 0.1: nk.append([s_, a])
            if e_ - b > 0.1: nk.append([b, e_])
        kp = nk
    SP = float(p.get("speed", 1.0))      # playback speed for this part (pitch kept)
    if os.environ.get("DRY"): print("DRY dur", round(sum(e_ - s_ for s_, e_ in kp) / SP, 2), "segs", len(kp)); sys.exit()
    kp = [[s_, s_ + max(1, round((e_ - s_) / SP * FPS)) / FPS * SP] for s_, e_ in kp]   # whole output frames: no A/V drift
    def s2o(t, kp=kp, SP=SP):
        o = 0.0
        for s_, e_ in kp:
            if t < s_: return o
            if t <= e_: return o + (t - s_) / SP
            o += (e_ - s_) / SP
        return o
    if pi > 0 and p.get("chapter", True):   # chapter card: transition into the next part
        card = os.path.join(G, f"chapter{pi}.png"); im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
        ttl = p["chapter"] if isinstance(p.get("chapter"), list) else ["PART 2", "WHO SITS IN", "THE MIDDLE?"]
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
    reuse = (os.environ.get("REUSE") == "1" and os.path.exists(pp)) or bool(os.environ.get("GFXONLY"))
    for k, (s_, e_) in enumerate([] if reuse else kp):    # one ffmpeg per cut: keeps memory low on long parts
        # slow zoom on the talking shot, alternating direction on every cut (also hides jump cuts):
        # even segments push in from 1.00, odd segments pull out from 1.08
        dur = (e_ - s_) / SP; dz = min(0.05, 0.012 * dur)
        z0, z1 = (1.0, 1.0 + dz) if k % 2 == 0 else (1.08, 1.08 - dz)
        zx = f"({z0:.4f}+({z1 - z0:.4f})*min(t/{dur:.3f},1))"
        LIFT = int(p.get("lift", 0))
        base_ = (f"{crop_at(p['crop'], 1.0)},scale={W}:{H}:flags=lanczos" if not LIFT else
                 f"{crop_at(p['crop'], 1.0)},scale={W}:{H}:flags=lanczos,split[m_][t_];[t_]crop={W}:24:0:0,scale={W}:{LIFT}:flags=bilinear,gblur=sigma=6[top_];"
                 f"[m_]crop={W}:{H - LIFT}:0:0[mm_];[top_][mm_]vstack")
        vf = (f"setpts=PTS/{SP},{pre}{base_},"
              f"scale=w='trunc({W}*{zx}/2)*2':h='trunc({H}*{zx}/2)*2':eval=frame:flags=bicubic,"
              f"crop={W}:{H}:'(iw-{W})/2':'(ih-{H})*0.3',"
              f"hqdn3d=1.2:1.2:4:4,cas=0.72,unsharp=5:5:0.5,{GRADE},fps={FPS},format=yuv420p,setsar=1")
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
    pw_ = [[s2o(w[1]), s2o(w[2])] for w in ws]
    if p.get("debreath") and not os.environ.get("REUSE") and not os.environ.get("GFXONLY"):   # breaths: everything between words is ducked to -26 dB
        raw_ = subprocess.run(["ffmpeg", "-v", "error", "-i", pp, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        x_ = np.frombuffer(raw_, dtype=np.float32).reshape(-1, 2).copy(); g_ = np.full(len(x_), 0.05, dtype=np.float32)
        for a_, b_ in pw_: g_[max(0, int((a_ - 0.07) * SR)): int((b_ + 0.11) * SR)] = 1.0
        k_ = np.ones(int(0.025 * SR), dtype=np.float32) / int(0.025 * SR); g_ = np.convolve(g_, k_, "same")
        x_ *= g_[:, None]; tmpw = pp[:-4] + "_db.wav"; wav(tmpw, x_[:, 0].astype(np.float64)); tmpv = pp[:-4] + "_db.mov"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pp, "-i", tmpw, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "pcm_s16le", tmpv], check=True)
        os.replace(tmpv, pp); os.remove(tmpw)
    AROLL.append(pp)
    for w in ws: words.append([w[0], off + s2o(w[1]), off + s2o(w[2])])
    off += sum(e_ - s_ for s_, e_ in kp) / SP
DUR = off
RAW = os.path.join(OUT, "aroll.mov")
fca = "".join(f"[{k}:v][{k}:a]" for k in range(len(AROLL))) + f"concat=n={len(AROLL)}:v=1:a=1[v][a]"
if not os.environ.get("GFXONLY"): subprocess.run(["ffmpeg", "-v", "error", "-y", *sum([["-i", x] for x in AROLL], []), "-filter_complex", fca, "-map", "[v]", "-map", "[a]",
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
    s.putalpha(al); s = s.filter(ImageFilter.GaussianBlur(r)); out = Image.new("RGBA", im.size); out.alpha_composite(s, (0, 8))
    t = Image.new("RGBA", im.size, (0, 0, 0, 0)); t.putalpha(im.split()[3].filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: v * 120 // 255))
    out.alpha_composite(t); out.alpha_composite(im); return out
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
sys.path.insert(0, HERE)
from icons import icon as _icon, pick as _pick
ICONS_USED = []
def ico(im, text, x, y, s=100, col=None, bg=None, name=None):
    """draw an icon chosen from the words in `text` (or `name`); returns the icon name or None"""
    n = name or _pick(text)
    if not n: return None
    ic = _icon(n, s, col or WHITE, bg=RED if bg is None else (bg or None))
    if ic is None: return None
    im.alpha_composite(ic, (int(x), int(y))); ICONS_USED.append(n); return n
def page(name, big, top, bottom, src, t0, t1, iconname=None, bg=RED):
    """full-screen transition page: icon + big number + two lines (+ source)"""
    im = Image.new("RGBA", (W, H), bg + (255,)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 26), fill=INK); d.rectangle((0, H - 26, W, H), fill=INK)
    n = iconname or _pick(" ".join([big, top, bottom]))
    if n: ic = _icon(n, 230, WHITE); im.alpha_composite(ic, ((W - 230) // 2, 360)) if ic else None
    f = INTERB(46); tw = text_w(d, top, f)
    if tw > W - 120: f = INTERB(int(46 * (W - 120) / tw)); tw = text_w(d, top, f)
    d.text(((W - tw) // 2, 650), top, font=f, fill=CREAM)
    f = ANTON(330); tw = text_w(d, big, f)
    if tw > W - 120: f = ANTON(int(330 * (W - 120) / tw)); tw = text_w(d, big, f)
    d.text(((W - tw) // 2, 720), big, font=f, fill=WHITE)
    if bottom:
        f = INTER(48); tw = text_w(d, bottom, f)
        if tw > W - 120: f = INTER(int(48 * (W - 120) / tw)); tw = text_w(d, bottom, f)
        d.text(((W - tw) // 2, 1200), bottom, font=f, fill=WHITE)
    if src:
        f = INTERB(28); tw = text_w(d, src, f)
        if tw > W - 80: f = INTERB(int(28 * (W - 80) / tw)); tw = text_w(d, src, f)
        d.text(((W - tw) // 2, 1330), src, font=f, fill=CREAM)
    p = os.path.join(G, name + ".png"); im.save(p); EV.append((max(0, t0 - 0.05), t1, p, "slide")); PAGES.append((t0, t1))
PAGES = []
def save(im, name, sh=True):
    p = os.path.join(G, name + ".png"); (shadow(im) if sh else im).save(p); return p

EV = []   # (start, end, png, anim)  anim: pop | fade | slide
def add(t0, t1, png, anim="pop"): EV.append((max(0, t0 - 0.05), t1, png, anim))

# ================================================================ EPISODE 3 graphics (keyed on spoken phrases)
def _n(s): return s.lower().strip(",.?!:;\"'$").replace("-", "")
NW = [_n(w[0]) for w in words]
def ph(phrase, after=0.0):
    toks = [_n(x) for x in phrase.split()]
    for i in range(len(words) - len(toks) + 1):
        if words[i][1] >= after - 1e-6 and all(NW[i + k] == toks[k] for k in range(len(toks))): return words[i][1]
    raise KeyError(phrase)
def ph_end(phrase, after=0.0):
    toks = phrase.split(); t = ph(phrase, after)
    i = [w[1] for w in words].index(t); return words[i + len(toks) - 1][2]
SRC_AFDB = "Source: African Development Bank, Trade Finance in Africa Report 2025"
def source(im, s, y=520):
    d = ImageDraw.Draw(im); f = INTERB(26); tw = text_w(d, s, f)
    d.rounded_rectangle(((W - tw) // 2 - 18, y - 6, (W + tw) // 2 + 18, y + 38), radius=10, fill=(0, 0, 0, 150))
    d.text(((W - tw) // 2, y), s, font=f, fill=CREAM)
def stat(name, big, line1, line2, src, t0, t1, t_big=None, sub=None, t_sub=None):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 80, 1010, 480), radius=26, fill=(255, 255, 255, 245))
    d.text((110, 98), line1, font=INTERB(32), fill=(120, 120, 120))
    d.text((110, 400), line2, font=INTER(40), fill=INK); source(im, src, 500)
    add(t0, t1, save(im, name))
    tb = t_big or t0 + 0.3
    im = canvas(); d = ImageDraw.Draw(im); f = ANTON(190); tw = text_w(d, big, f)
    if tw > 880: f = ANTON(int(190 * 880 / tw))
    d.text((106, 140), big, font=f, fill=RED); add(min(t0 + 0.3, tb), t1, save(im, name + "_n"))
    page(name + "_page", big, line1, line2, src, tb, min(t1, tb + 1.4))
    if sub:
        im = canvas(); d = ImageDraw.Draw(im); d.text((560, 255), sub, font=CAV(56), fill=INK); add(t_sub, t1, save(im, name + "_s"))
def header(name, num, title, t0, t1, sub=None):
    im = canvas(); d = ImageDraw.Draw(im); s = f"PLAYER {num}"
    d.rectangle((90, 130, 90 + text_w(d, s, ANTON(60)) + 40, 214), fill=RED); d.text((110, 132), s, font=ANTON(60), fill=WHITE)
    ico(im, title + " " + (sub or ""), 90 + text_w(d, s, ANTON(60)) + 64, 122, 100)
    d.text((90, 225), title, font=ANTON(150), fill=WHITE)
    if sub: d.text((96, 410), sub, font=CAV(54), fill=CREAM)
    add(t0, t1, save(im, name), "slide")
def chip(name, lab, x, y, t0, t1, mark=None, dark=False, size=40, w=None):
    im = canvas(); d = ImageDraw.Draw(im); w = w or text_w(d, lab, INTER(size)) + (120 if mark else 60)
    pill(im, x, y, w, 88, lab, mark, dark=dark, size=size); add(t0, t1, save(im, name))
def giant(s, name, col=RED, y=150):
    im = canvas(); d = ImageDraw.Draw(im); f = ANTON(230); tw = text_w(d, s, f)
    if tw > W - 100: f = ANTON(int(230 * (W - 100) / tw)); tw = text_w(d, s, f)
    d.text(((W - tw) // 2, y), s, font=f, fill=col); return save(im, name)


TRANS_ICONS = ["globe", "bank", "ship", "doc", "money", "shield", "chart", "bulb", "handshake", "clock"]
def trans(t, name):
    """section transition: red panel with a big icon sweeps across (0.45 s) with a whoosh"""
    p = os.path.join(G, f"wipe_{name}.png")
    im = Image.new("RGBA", (W, H), RED + (255,)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 40, H), fill=INK); d.rectangle((W - 40, 0, W, H), fill=GOLD)
    ic = _icon(TRANS_ICONS[len(WIPES) % len(TRANS_ICONS)], 300, WHITE); im.alpha_composite(ic, ((W - 300) // 2, (H - 300) // 2 - 100)); im.save(p)
    EV.append((t - 0.30, t + 0.15, p, "wipe")); WIPES.append(t - 0.30)
WIPES = []
if os.environ.get("GFXDUMP"): print(" ".join(f"{w[0]}@{w[1]:.1f}" for w in words)); sys.exit()
exec(open(CFG["gfx"]).read())
if os.environ.get("GFXONLY"):
    json.dump([(a, b, os.path.basename(c)) for a, b, c, _ in EV], open(os.path.join(OUT, "gfx_events.json"), "w")); print("GFX ok", len(EV), "events, DUR", round(DUR, 2)); sys.exit()


# ---------------------------------------------------------------- 4. captions (ASS word-pop, Montserrat ExtraBold, 1–2 words, y=1330)
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "",
       "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Pop,Montserrat ExtraBold,88,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,0,4,5,60,60,0,1",
       "Style: Key,Montserrat ExtraBold,88,&H00FFFFFF,&H00FFFFFF,&H000017B3,&H64000000,0,0,0,0,100,100,0,0,3,14,0,5,60,60,0,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
KEY = set(EPKEY); HIDE = []
groups, cur = [], []
for w in words:
    cur.append(w); bare = w[0].lower().strip(",.?!'")
    if len(cur) == 2 or w[0][-1] in ",.?" or bare in KEY or len(w[0]) > 8: groups.append(cur); cur = []
if cur: groups.append(cur)
for i, g in enumerate(groups):
    t0 = g[0][1]; t1 = groups[i + 1][0][1] if i + 1 < len(groups) else DUR
    t1 = min(t1, g[-1][2] + 0.6)
    if any(a <= t0 < b for a, b in HIDE): continue
    for a, b in PAGES:                  # no captions over full-screen pages
        if a - 0.05 <= t0 < b: t0 = b
        elif t0 < a < t1: t1 = a
    if t1 - t0 < 0.15: continue
    txt = " ".join(x[0] for x in g).lower().rstrip(",")
    for k, v in {"côte d'ivoire": "Côte d'Ivoire", "egypt": "Egypt", "trade talks": "Trade Talks", "episode two": "Episode 2", "dfi": "DFI", "fintech": "fintech", "pan-african": "Pan-African", "african development bank": "African Development Bank", "africa's": "Africa's", "africa": "Africa", "smes": "SMEs"}.items(): txt = txt.replace(k, v)
    style = "Key" if any(x[0].lower().strip(",.?!") in KEY for x in g) else "Pop"
    ass.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},{style},,0,0,0,,{{\\pos(540,1480)\\fscx82\\fscy82\\t(0,233,\\fscx100\\fscy100)}}{txt}")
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
DROPS = EPDROPS; RISERS = EPRISERS
wav(os.path.join(OUT, "music.wav"), music(TOT, DROPS, RISERS))
CUE = EPCUE; ROLL_BEFORE = EPROLL
fx = np.zeros(int(SR * (TOT + 1)))
for t0, t1, png, anim in EV:
    k = os.path.basename(png)[:-4]
    if k in CUE:
        s = sfx(CUE[k]); j = int((t0 + 0.05) * SR); fx[j:j + len(s)] += s
    if k in ROLL_BEFORE:
        s = sfx("drumroll") * 0.8; j = max(0, int((t0 + 0.05 - 1.2) * SR)); fx[j:j + len(s)] += s[: len(fx) - j]
for t_ in WIPES:
    s = sfx("whoosh"); j = max(0, int(t_ * SR)); fx[j:j + len(s)] += s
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
    dy = 0 if os.path.basename(png).startswith(("series", "g05", "fx_", "wipe")) else 110
    BOX.append((bb[0], bb[1] + dy, bb[2] - bb[0], bb[3] - bb[1]))
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{t1 + 0.1:.3f}", "-i", cp]
fc = [f"[0:v]format=yuv420p,setsar=1[a0]", f"[0:a]aresample={SR}[voice]",
      # "deal fails" hit: desaturate + camera shake for 0.7 s on "dies"
      f"[a0]split[am][as]",
      f"[as]hue=s=0,eq=contrast=1.25,crop=w=iw-80:h=ih-142:x='40+34*sin(t*97)':y='71+34*cos(t*83)',scale={W}:{H},setsar=1[ash]",
      f"[am][ash]overlay=enable='between(t,{(T_DIE or -9) - 0.05:.3f},{(T_DIE or -9) + 0.7:.3f})'[v0]"]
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
    al = (f"[{i}:v]format=rgba" if anim == "wipe" else f"[{i}:v]format=rgba,fade=t=in:st={t0:.3f}:d={d}:alpha=1,fade=t=out:st={max(t0, t1 - 0.15):.3f}:d=0.15:alpha=1")
    bx, by, bw, bh = BOX[i - 1]; cx, cy = bx + bw / 2, by + bh / 2
    if anim == "pop":
        al += f",scale=w='trunc(iw*(0.86+0.14*min(1,max(0,(t-{t0:.3f})/{d})))/2)*2':h=-2:eval=frame"
        xy = f"x='{cx:.0f}-w/2':y='{cy:.0f}-h/2'"
    elif anim == "wipe":
        xy = f"x='W-2*W*min(1,max(0,(t-{t0:.3f})/0.45))':y=0"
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
fc.append(f"[{n+1}:a][vsc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=450[duck]")
fc.append(f"[duck]volume=-16dB[mus]")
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
MASTER = os.path.join(OUT, "master.mov")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex_script", os.path.join(OUT, "filter.txt"),
                "-map", "[vout]", "-map", "[aout]", "-t", f"{TOT:.3f}", "-c:v", "libx264", "-crf", "14", "-preset", "medium",
                "-c:a", "pcm_s16le", MASTER], check=True)

# ---------------------------------------------------------------- 7. loudness -14 LUFS + exports
r = subprocess.run(["ffmpeg", "-i", MASTER, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rfind("{"): r.rfind("}") + 1])
LN = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
X = ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-maxrate", "5500k", "-bufsize", "11000k", "-tune", "film", "-profile:v", "high", "-level", "4.2",
     "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", "30", "-g", "60",
     "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart"]
IG = os.path.join(OUT, CFG["name"] + "_Instagram.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MASTER, "-af", LN, *X, IG], check=True)
LI = os.path.join(OUT, CFG["name"] + "_LinkedIn.mp4")
COVER = CFG["cover"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-t", "0.5", "-i", COVER, "-i", MASTER,
                "-filter_complex", f"[0:v]scale={W}:{H},format=yuv420p,setsar=1[c];[1:v]setsar=1[m];[c][m]concat=n=2:v=1:a=0[v];[1:a]{LN},adelay=500:all=1[a]",
                "-map", "[v]", "-map", "[a]", *X, LI], check=True)
json.dump({"duration_video": DUR, "total": TOT, "parts": PART_START, "chapters": CHAPTERS, "events": [(a, b, os.path.basename(c)) for a, b, c, _ in EV],
           "words": words}, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
print("OK", round(DUR, 2), round(TOT, 2), IG, LI)
