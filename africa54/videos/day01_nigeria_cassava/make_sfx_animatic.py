import os, wave, subprocess, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from rows import ROWS, STINGS
SR = 48000; np.random.seed(11)
def env(n, a=0.002, r=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
def tone(f, d, a=0.002, r=0.2): n = int(SR * d); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, r)
def whoosh():
    n = int(SR * 0.45); t = np.arange(n) / SR; x = lp(np.random.randn(n), 20); return x * np.sin(np.pi * t / t[-1]) ** 2 * 0.9
def pop(): n = int(SR * 0.09); t = np.arange(n) / SR; return np.sin(2 * np.pi * (900 - 4000 * t) * t) * env(n, 0.001, 0.03) * 0.6
def click(): return tone(3600, 0.04, 0.0005, 0.008) * 0.5
def tick(): return tone(2400, 0.04, 0.0005, 0.01) * 0.45
def paper_rip():
    n = int(SR * 0.35); x = np.random.randn(n); am = np.repeat(np.random.rand(n // 240 + 1), 240)[:n] ** 3
    return lp(x, 3) * am * np.minimum(1, np.arange(n) / (SR * 0.01)) * np.linspace(1, 0.2, n) * 0.9
def boom(): n = int(SR * 0.8); t = np.arange(n) / SR; return np.sin(2 * np.pi * (62 - 22 * t) * t) * env(n, 0.003, 0.28)
def ship_horn():
    n = int(SR * 1.3); t = np.arange(n) / SR; vib = 1 + 0.004 * np.sin(2 * np.pi * 5 * t)
    x = sum(np.sin(2 * np.pi * f * vib * t) / (k + 1) for k, f in enumerate([98, 147, 196, 294, 392]))
    a = np.minimum(1, t / 0.08) * np.minimum(1, (1.3 - t) / 0.35); return lp(x, 6) * a * 0.35
def container_clunk():
    n = int(SR * 0.7); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 70 * t) * env(n, 0.001, 0.12) + (np.sin(2 * np.pi * 410 * t) + 0.7 * np.sin(2 * np.pi * 633 * t)) * env(n, 0.001, 0.18) * 0.35
    return x + lp(np.random.randn(n), 4) * env(n, 0.0005, 0.02) * 0.5
def ka_ching():
    x = np.zeros(int(SR * 0.9)); c = lp(np.random.randn(int(SR * 0.03)), 2) * 0.5; x[:len(c)] += c
    b = sum(tone(f, 0.8, 0.001, 0.25) / (i + 1) for i, f in enumerate([2093, 2637, 3136, 4186])); j = int(SR * 0.06); x[j:j + len(b)] += b[:len(x) - j] * 0.6; return x
def riser():
    d = 1.2; n = int(SR * d); t = np.arange(n) / SR; x = lp(np.random.randn(n), 12) * (t / d) ** 2 * 0.5
    return x + np.sin(2 * np.pi * (200 + 900 * (t / d) ** 2) * t) * (t / d) ** 2 * 0.2
def chord(): return sum(tone(f, 3.0, 0.05, 1.2) for f in [110, 220, 261.6, 329.6, 440]) * 0.18
SFX = dict(whoosh=whoosh, pop=pop, click=click, tick=tick, paper_rip=paper_rip, boom=boom, ship_horn=ship_horn,
           container_clunk=container_clunk, ka_ching=ka_ching, riser=riser, final_chord=chord)
def wav(path, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.85, -1, 1) if path.startswith("sfx/") else np.clip(x, -1, 1)
    s = (x * 32767).astype(np.int16); st = np.repeat(s[:, None], 2, axis=1)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
os.makedirs("sfx", exist_ok=True)
for k, fn in SFX.items(): wav(f"sfx/{k}.wav", fn())

# ---- original music bed: 104 BPM afro-pop pulse (log drum, shaker, kick, warm chords), no licence needed
def music(total):
    bpm = 104; beat = 60 / bpm; bar = 4 * beat; n = int(SR * (total + 2)); out = np.zeros(n)
    def put(x, t, g=1.0):
        j = int(t * SR)
        if 0 <= j < n: out[j:j + len(x)] += x[:n - j] * g
    def kick(): m = int(SR * 0.3); t = np.arange(m) / SR; return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 35)) / SR) * env(m, 0.001, 0.11)
    def shaker(): m = int(SR * 0.05); return np.diff(np.concatenate([[0], np.random.randn(m)])) * env(m, 0.001, 0.015) * 0.18
    def logd(f): m = int(SR * 0.4); t = np.arange(m) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.7 * np.exp(-t * 30))) / SR) * env(m, 0.003, 0.16) * 0.7
    prog = [(55, [220, 277.2, 329.6]), (61.7, [246.9, 311.1, 370]), (49, [196, 246.9, 293.7]), (55, [220, 277.2, 329.6])]
    for b in range(int(total / bar) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        for k in (0, 1.5, 2, 3.5): put(kick(), t0 + k * beat, 0.8)
        for k in range(16): put(shaker(), t0 + k * beat / 4, 1 if k % 2 else 0.6)
        for k in (0, 0.75, 1.5, 2.5, 3, 3.5): put(logd(root * 2), t0 + k * beat)
        pad = sum(np.sin(2 * np.pi * f * np.arange(int(SR * bar)) / SR) for f in ch) * 0.05
        pad *= np.minimum(1, np.arange(len(pad)) / (SR * 0.3)) * np.minimum(1, (len(pad) - np.arange(len(pad))) / (SR * 0.3)); put(pad, t0)
    out = out[:int(SR * total)]; fade = int(SR * 2); out[-fade:] *= np.linspace(1, 0, fade)
    return out / np.max(np.abs(out)) * 0.7
TOT = sum(r[4] for r in ROWS)
bed = music(TOT); wav("sfx/music_bed_afropulse_55s.wav", bed)

# ---- animatic: placeholder A-roll + overlays, illustration cards, transitions, timed SFX
W, H = 1080, 1920; FD = "/home/user/valentine/tools/fonts"
def F(n, s): return ImageFont.truetype(os.path.join(FD, n), s)
os.makedirs("_anim", exist_ok=True)
def aroll(words, overlay):
    im = Image.new("RGBA", (W, H), (236, 236, 234, 255)); d = ImageDraw.Draw(im)
    d.ellipse((430, 330, 650, 570), fill=(150, 150, 150)); d.rounded_rectangle((300, 600, 780, 1500), 120, fill=(150, 150, 150))
    d.text((60, 90), "KENNETH ON CAMERA · white wall · mid-shot", font=F("Inter-Bold2.ttf", 34), fill=(120, 120, 120))
    f = F("Montserrat-ExtraBold.ttf", 52); lines = textwrap.wrap(words, 24)[:4]
    for i, l in enumerate(lines):
        b = d.textbbox((0, 0), l, font=f); d.text(((W - b[2]) // 2, 880 + i * 70), l, font=f, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0))
    for o in [x for x in overlay.split("+") if x]: im.alpha_composite(Image.open(f"illustrations/{o}.png").convert("RGBA"))
    return im.convert("RGB")
def layered(key, prog):
    parts_ = key.split("+"); im = Image.open(f"illustrations/{parts_[0]}.png").convert("RGBA")
    for o in parts_[1:]: im.alpha_composite(Image.open(f"illustrations/{o}.png").convert("RGBA"))
    if prog: im.alpha_composite(Image.open(f"illustrations/progress_{prog}.png").convert("RGBA"))
    return im.convert("RGB")
FOOT = {"broll_farm": ("footage/mk_35920.mp4", 3.0), "broll_china": ("footage/mk_35869.mp4", 6.0),
        "broll_diaspora": ("footage/mk_6029.mp4", 4.0), "broll_factory": ("footage/mk_21795.mp4", 3.0)}
SONGS = {5: "DAVIDO · IF", 7: "IG AUDIO: \"GARRI\"", 16: "KIZZ DANIEL · BUGA"}
def sting(d):
    n = int(SR * d); x = np.zeros(n); bpm = 112; b = 60 / bpm / 2
    for k in range(int(d / b)):
        j = int(k * b * SR); m = int(SR * 0.35); tt = np.arange(m) / SR
        f = [55, 55, 82, 73][k % 4]
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-tt * 28))) / SR) * env(m, 0.002, 0.14) * 0.8
        if k % 2: y += np.diff(np.concatenate([[0], np.random.randn(m)])) * env(m, 0.001, 0.02) * 0.35
        x[j:j + m] += y[:n - j]
    c = ka_ching(); x[-len(c):] += c[:n] * 0.9
    return x * 0.9
prog = 0
duck = []; parts = []; fx = np.zeros(int(SR * (TOT + 2))); t = 0.0
for i, (shot, key, words, sfx, dur) in enumerate(ROWS):
    out = f"_anim/{i:02d}.mp4"
    for k_ in range(1, 5):
        if f"badge_{k_}" in key: prog = k_
    if key.split("+")[0] in ("start_here", "banks", "docs12", "black_factories", "endcard"): prog = 0
    shown = prog if prog else 0
    if shot == "V":
        src, ss = FOOT[key.split("+")[0]]
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for o in [key.split("+")[0] + "_label"] + key.split("+")[1:] + ([f"progress_{shown}"] if shown else []):
            ov.alpha_composite(Image.open(f"illustrations/{o}.png").convert("RGBA"))
        if i in SONGS:
            dd = ImageDraw.Draw(ov); ff = F("Montserrat-ExtraBold.ttf", 40); lab = "SONG: " + SONGS[i]
            bb = dd.textbbox((0, 0), lab, font=ff); wv = bb[2] + 60
            dd.rounded_rectangle(((W - wv) // 2, 1760, (W + wv) // 2, 1846), 26, fill=(200, 30, 20)); dd.text(((W - bb[2]) // 2, 1780), lab, font=ff, fill=(255, 255, 255))
        ov.save(f"_anim/{i:02d}_ov.png")
        vf = ("[0:v]crop=ih*9/16:ih,scale=1188:2112,crop=1080:1920:'(iw-1080)/2+t*18':'(ih-1920)/2',"
              "eq=contrast=1.06:saturation=1.12,colorbalance=rs=0.04:bs=-0.04,fps=30[b];[b][1:v]overlay=0:0,format=yuv420p")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", src, "-loop", "1", "-i", f"_anim/{i:02d}_ov.png", "-t", str(dur),
                        "-filter_complex", vf, "-an", "-c:v", "libx264", "-crf", "18", "-r", "30", out], check=True)
        img = Image.open(f"_anim/{i:02d}_ov.png")
        fr = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(dur / 2), "-i", out, "-frames:v", "1", f"_anim/{i:02d}.png"])
    elif shot == "T":
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"transitions/{key}.mp4", "-t", str(dur), "-r", "30", "-c:v", "libx264", "-pix_fmt", "yuv420p", out], check=True)
    else:
        if shot == "A":
            img = aroll(words, key + (f"+progress_{shown}" if shown else ""))
        else:
            img = layered(key, shown if shot in ("C", "V") else 0)
        if i in STINGS and i in SONGS:
            dd = ImageDraw.Draw(img); ff = F("Montserrat-ExtraBold.ttf", 40); lab = "SONG: " + SONGS[i]
            bb = dd.textbbox((0, 0), lab, font=ff); wv = bb[2] + 60
            dd.rounded_rectangle(((W - wv) // 2, 1760, (W + wv) // 2, 1846), 26, fill=(200, 30, 20)); dd.text(((W - bb[2]) // 2, 1780), lab, font=ff, fill=(255, 255, 255))
        elif i in STINGS:
            dd = ImageDraw.Draw(img); ff = F("Montserrat-ExtraBold.ttf", 44); lab = f"SONG STING {STINGS[i][0]:.0f}s"
            dd.rounded_rectangle((260, 1760, 820, 1850), 26, fill=(200, 30, 20)); bb = dd.textbbox((0, 0), lab, font=ff); dd.text(((W - bb[2]) // 2, 1778), lab, font=ff, fill=(255, 255, 255))
        img.save(f"_anim/{i:02d}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", f"_anim/{i:02d}.png", "-t", str(dur), "-r", "30",
                        "-vf", "scale=1080:1920,zoompan=z='min(1.0+0.0008*on,1.05)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", out], check=True)
    parts.append(out)
    if i in STINGS:
        L_, off_, _ = STINGS[i]; duck.append((t + off_, t + off_ + L_))
    for s in sfx:
        name = s.replace(" ", "_")
        if name.startswith("song"):
            L_, off_, _ = STINGS[i]; x = sting(L_); j = int((t + off_) * SR); fx[j:j + len(x)] += x
            continue
        if name.startswith("tick"):
            for k in range(6): x = tick(); j = int((t + 0.4 + k * 0.45) * SR); fx[j:j + len(x)] += x
            continue
        x = SFX[name](); off = -0.9 if name == "riser" else (0.05 if name != "ka_ching" else 0.6)
        j = max(0, int((t + off) * SR)); fx[j:j + len(x)] += x[:len(fx) - j] * (0.8 if name in ("ship_horn", "final_chord") else 1.0)
    t += dur
open("_anim/list.txt", "w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "_anim/list.txt", "-c", "copy", "_anim/video.mp4"], check=True)
bed = bed.copy()
for a0, a1 in duck: bed[int(a0 * SR):int(a1 * SR)] *= 0.08   # music drops out: the song sting goes here
mix = bed[:len(fx)] * 0.35; mix = np.pad(mix, (0, len(fx) - len(mix))) + fx * 0.6; mix = mix / np.max(np.abs(mix)) * 0.9
wav("_anim/mix.wav", mix[:int(SR * TOT)])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "_anim/video.mp4", "-i", "_anim/mix.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                "Day01_Nigeria_Cassava_ANIMATIC_timing_preview.mp4"], check=True)
print("done", TOT)
