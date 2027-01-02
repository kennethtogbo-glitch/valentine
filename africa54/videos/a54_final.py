"""Africa in 54: final edit from Kenneth's recorded takes.
Run: python3 a54_final.py <edl.py> <raw_dir> <out_dir>
The edl module gives NAME, HDR, SHIFT, SRC {key: (video, whisper json)}, FOOT, EDL and FIX."""
import sys, os, json, subprocess, wave, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a54
from PIL import Image
import importlib.util
_sp = importlib.util.spec_from_file_location("edl", os.path.abspath(sys.argv[1])); C = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(C)
RAW, OUT = os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
NAME, HDR, SHIFT, SRC, FOOT, EDL, FIX = C.NAME, C.HDR, C.SHIFT, C.SRC, C.FOOT, C.EDL, C.FIX
ZOOM, ZOOM_Y = getattr(C, "ZOOM", 1.0), getattr(C, "ZOOM_Y", 0.0)   # optional punch-in for wide takes
SPEED, FPS, SR, W, H = 1.10, 30, 48000, 1080, 1920
TM = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE = "eq=contrast=1.08:saturation=1.12:gamma=1.03:brightness=0.012,colortemperature=temperature=4700:mix=0.6,unsharp=5:5:0.5"
VOICE = ("highpass=f=75,afftdn=nr=10:nf=-44:tn=1,equalizer=f=160:t=q:w=1.0:g=2,equalizer=f=330:t=q:w=1.2:g=-2.5,"
         "equalizer=f=3200:t=q:w=1.6:g=2.5,equalizer=f=9500:t=h:w=0.7:g=1.5,deesser=i=0.3,"
         "acompressor=threshold=-22dB:ratio=2.5:attack=12:release=220:knee=6:makeup=2.5")
def load_wav(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
words, aud = {}, {}
for k, f in SRC.items():
    w48 = os.path.join(OUT, k + "_48k.wav")
    if not os.path.exists(w48): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(RAW, f[0]), "-vn", "-ac", "1", "-ar", str(SR), w48], check=True)
    aud[k] = load_wav(w48)
    j = json.load(open(os.path.join(RAW, f[1])))
    words[k] = [(x["start"], x["end"], x["word"].strip()) for s in j["segments"] for x in s["words"]]

def pad(src, a, b, onset=False):
    ws = words[src]
    prev = max([e for s_, e, _ in ws if s_ < a - 0.02 and e <= a + 0.05] or [a - 0.3]); nxt = min([s_ for s_, e, _ in ws if s_ >= b - 0.01 and e > b + 0.02] or [b + 0.5])
    s0, e0 = max(0.0, a - 0.12, prev + 0.03), min(b + 0.28, nxt - 0.05)
    # whisper often puts the first word after a pause too late: walk back to the real voice onset
    x = aud[src]; hop = int(SR * 0.02)
    def lv(t): i = int(t * SR); seg = x[max(0, i - hop // 2):i + hop // 2]; return np.sqrt(np.mean(seg ** 2)) if len(seg) else 0.0
    t, quiet = s0, 0
    while onset and t - 0.02 > max(0.0, prev + 0.03, a - 1.5):
        if lv(t - 0.02) > 0.01: quiet = 0
        else:
            quiet += 1
            if quiet >= 5: break
        t -= 0.02
    s0 = min(s0, t + quiet * 0.02 - 0.06) if t < s0 else s0
    t, quiet = e0, 0
    while onset and t + 0.02 < min(nxt - 0.05, b + 1.0):
        if lv(t + 0.02) > 0.01: quiet = 0
        else:
            quiet += 1
            if quiet >= 5: break
        t += 0.02
    e0 = max(e0, t - quiet * 0.02 + 0.08) if t > e0 else e0
    return max(0.0, s0, prev + 0.03), min(e0, nxt - 0.05)
def tighten(src, ranges, exact=False, ps=True, pe=True, on=False):
    """Shrink long internal pauses. exact: keep inner cut points as given, pad only the outer edges."""
    x = aud[src]; out = []
    if exact:
        p0 = pad(src, *ranges[0], onset=on); p1 = pad(src, *ranges[-1], onset=on)
        rr = [list(r) for r in ranges]; rr[0][0] = p0[0]; rr[-1][1] = p1[1]; rr = [tuple(r) for r in rr]
    else: rr = [pad(src, *r, onset=on) for r in ranges]
    rr = [list(r) for r in rr]
    if not ps: rr[0][0] = ranges[0][0]
    if not pe: rr[-1][1] = ranges[-1][1]
    rr = [tuple(r) for r in rr]
    for a, b in rr:
        hop = int(SR * 0.02); seg = x[int(a * SR):int(b * SR)]
        e = np.array([np.sqrt(np.mean(seg[i:i + hop] ** 2)) for i in range(0, len(seg) - hop, hop)])
        thr = max(0.0025, np.percentile(e, 60) * 0.06); quiet = e < thr
        cur = a; i = 0
        while i < len(quiet):
            if quiet[i]:
                j = i
                while j < len(quiet) and quiet[j]: j += 1
                if (j - i) * 0.02 > 0.55 and i > 5 and j < len(quiet) - 5:
                    s0, s1 = a + i * 0.02 + 0.14, a + j * 0.02 - 0.14
                    out.append((cur, s0)); cur = s1
                i = j
            else: i += 1
        out.append((cur, b))
    return [(p, q) for p, q in out if q - p > 0.05]

# ---------- timeline ----------
SUBS = [None if e["shot"] == "E" else [list(x) for x in tighten(e["src"], e["r"], e.get("exact", False), e.get("pad_start", True), e.get("pad_end", True), e.get("onset", False))] for e in EDL]
for k in range(len(EDL) - 1):   # clips that follow each other in the same take must not share audio (no doubled words)
    a_, b_ = EDL[k], EDL[k + 1]
    if SUBS[k] and SUBS[k + 1] and a_["src"] == b_["src"] and SUBS[k][-1][1] > SUBS[k + 1][0][0] and a_["r"][-1][1] <= b_["r"][0][0] + 0.05:
        cut = (a_["r"][-1][1] + b_["r"][0][0]) / 2
        SUBS[k][-1][1] = cut; SUBS[k + 1][0][0] = cut
        print("join", k, round(cut, 2))
T, tl = 0.0, []
for e, subs in zip(EDL, SUBS):
    if e["shot"] == "E": d = e["dur"]; tl.append(dict(e, t0=T, dur=d, subs=[])); T += d; continue
    subs = [tuple(x) for x in subs]; d = sum(q - p for p, q in subs) / SPEED
    tl.append(dict(e, t0=T, dur=d, subs=subs)); T += d
print("total", round(T, 1))
json.dump([dict(shot=e["shot"], t0=round(e["t0"], 2), dur=round(e["dur"], 2)) for e in tl], open(os.path.join(OUT, "timeline.json"), "w"))

# ---------- audio: voice ----------
vo = []
for e in tl:
    for p, q in e["subs"]:
        y = aud[e["src"]][int(p * SR):int(q * SR)].copy(); f = int(SR * 0.025); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); vo.append(y)
    if e["shot"] == "E": vo.append(np.zeros(int(SR * e["dur"] * SPEED)))
a54.wav(os.path.join(OUT, "vo_raw.wav"), np.concatenate(vo))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(OUT, "vo_raw.wav"), "-af", f"atempo={SPEED},{VOICE}", "-ar", str(SR), "-ac", "1", os.path.join(OUT, "vo.wav")], check=True)
voice = load_wav(os.path.join(OUT, "vo.wav")); n = int(SR * (T + 0.5))
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
fx = np.zeros(n)
for e in tl:
    for s in e.get("sfx", []):
        x = a54.SFX[s](); j = int((e["t0"] + 0.02) * SR); fx[j:j + len(x)] += x[:n - j] * 0.55
m = a54.music(T + 0.5)[:n]
env_v = np.convolve(np.abs(voice), np.ones(int(SR * 0.25)) / int(SR * 0.25), "same"); duck = np.clip(1 - env_v * 18, 0.35, 1)
mix = voice * 1.0 + m * 0.16 * duck + fx * 0.6
mix = np.clip(mix / max(1e-6, np.max(np.abs(mix))) * 0.9, -1, 1)
a54.wav(os.path.join(OUT, "mix.wav"), mix[:int(SR * T)])

# ---------- video ----------
def wtime(e):
    """caption chunks in segment-local output time"""
    cum, res = 0.0, []
    for p, q in e["subs"]:
        for s, en, w in words[e["src"]]:
            c = (s + en) / 2
            if p <= c < q:
                if res and w[:1] in ".-%,": res[-1] = (res[-1][0], res[-1][1] + w)
                else: res.append(((cum + max(0, s - p)) / SPEED, w))
        cum += q - p
    if e.get("caption"):
        ws = e["caption"].split(); res = [(k * e["dur"] * 0.92 / len(ws), w) for k, w in enumerate(ws)]
    fx = {**FIX, **e.get("fix", {})}
    res = [(t, fx.get(w, w)) for t, w in res]; res = [(t, w) for t, w in res if w]
    chunks, cur = [], []
    for t, w in res:
        cur.append((t, w))
        if len(cur) >= 4 or len(" ".join(x[1] for x in cur)) > 20 or w[-1:] in ".?,!":
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    return [(c[0][0], " ".join(x[1] for x in c)) for c in chunks]

BASEVF = (f"{TM + ',' if HDR else ''}{f'crop=iw/{ZOOM}:ih/{ZOOM}:(iw-iw/{ZOOM})/2:ih*{ZOOM_Y},' if ZOOM != 1.0 else ''}{GRADE},scale=1080:1920:flags=lanczos,setsar=1,split[m][f];"
          f"[f]crop=1080:{SHIFT}:0:0,vflip,gblur=sigma=30[top];[m]crop=1080:{1920-SHIFT}:0:0[body];"
          f"[top][body]vstack[st]")
parts = []
for i, e in enumerate(tl):
    nfr = max(1, round((e["t0"] + e["dur"]) * FPS) - round(e["t0"] * FPS)); out = os.path.join(OUT, f"seg{i:02d}.mp4")
    ov = a54.canvas()
    if e.get("top"): ov.alpha_composite(a54.top_title(*[x for x in e["top"] if x] or [""]))
    if e.get("label"): ov.alpha_composite(a54.label_chip(e["label"]))
    if e.get("progress"): ov.alpha_composite(a54.progress_bar(*e["progress"]))
    a54.done(ov, os.path.join(OUT, f"ov{i:02d}.png"))
    caps = wtime(e) if e["shot"] in ("A", "V") else []
    for k, (ct, txt) in enumerate(caps): a54.done(a54.caption(txt), os.path.join(OUT, f"cap{i:02d}_{k:02d}.png"))
    capin = sum([["-i", os.path.join(OUT, f"cap{i:02d}_{k:02d}.png")] for k in range(len(caps))], [])
    def capchain(lbl):
        fc, cur = "", lbl
        for k, (ct, _) in enumerate(caps):
            end = caps[k + 1][0] if k + 1 < len(caps) else 999
            fc += f";[{cur}][{k + 2}:v]overlay=0:0:enable='between(t,{ct:.3f},{end:.3f})'[c{k}]"; cur = f"c{k}"
        return fc, cur
    if e["shot"] == "A":
        clips = []
        for j, (p, q) in enumerate(e["subs"]):
            z = 1.0 if (i + j) % 2 == 0 else 1.09; cp = os.path.join(OUT, f"clip_{SHIFT}_{ZOOM}_{e['src']}_{p:.3f}_{q:.3f}_{z}.mov")
            zf = f",scale={int(1080*z)//2*2}:{int(1920*z)//2*2},crop=1080:1920:(iw-1080)/2:0" if z > 1 else ""
            if not os.path.exists(cp): subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{p:.3f}", "-t", f"{q - p:.3f}", "-i", os.path.join(RAW, SRC[e['src']][0]),
                            "-filter_complex", f"[0:v]{BASEVF};[st]setpts=(PTS-STARTPTS)/{SPEED}{zf},fps={FPS}[v]", "-map", "[v]", "-an",
                            "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-pix_fmt", "yuv420p", cp], check=True)
            clips.append(cp)
        lst = os.path.join(OUT, f"seg{i:02d}.txt"); open(lst, "w").writelines(f"file '{c}'\n" for c in clips)
        fc, cur = capchain("o0")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-loop", "1", "-i", os.path.join(OUT, f"ov{i:02d}.png"), *capin,
                        "-filter_complex", f"[0:v]tpad=stop_mode=clone:stop_duration=1[b];[b][1:v]overlay=0:0[o0]{fc};[{cur}]format=yuv420p[v]",
                        "-map", "[v]", "-frames:v", str(nfr), "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "fast", out], check=True)
    elif e["shot"] == "V":
        src, ss = FOOT[e["foot"]].split("|")
        fc, cur = capchain("o0")
        vf = ("[0:v]crop=ih*9/16:ih,scale=1188:2112:flags=lanczos,crop=1080:1920:'(iw-1080)/2+t*16':'(ih-1920)/2',"
              "eq=contrast=1.07:saturation=1.12:brightness=0.01,colorbalance=rs=0.04:gs=0.01:bs=-0.04,unsharp=5:5:0.6,fps=30,setsar=1[b];"
              f"[b][1:v]overlay=0:0[o0]{fc};[{cur}]format=yuv420p[v]")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", ss, "-stream_loop", "2", "-i", src, "-loop", "1", "-i", os.path.join(OUT, f"ov{i:02d}.png"), *capin,
                        "-filter_complex", vf, "-map", "[v]", "-an", "-frames:v", str(nfr), "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "fast", out], check=True)
    else:
        c = e["card"]; base = {"way": a54.card_way, "list": a54.card_list, "docs": a54.card_docs, "word": a54.card_word, "end": a54.card_end}[c[0]](*c[1:])
        b_ = base.resize((W, H), Image.LANCZOS); b_.alpha_composite(Image.open(os.path.join(OUT, f"ov{i:02d}.png"))); b_.convert("RGB").save(os.path.join(OUT, f"card{i:02d}.png"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", os.path.join(OUT, f"card{i:02d}.png"), "-frames:v", str(nfr), "-r", str(FPS),
                        "-vf", "scale=2160:3840:flags=lanczos,zoompan=z='1.0+0.0004*on':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30",
                        "-c:v", "libx264", "-crf", "15", "-pix_fmt", "yuv420p", out], check=True)
    parts.append(out); print("seg", i, e["shot"], round(e["dur"], 2), flush=True)

lst = os.path.join(OUT, "all.txt"); open(lst, "w").writelines(f"file '{p}'\n" for p in parts)
MASTER = os.path.join(OUT, "master.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", os.path.join(OUT, "mix.wav"), "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-c:a", "pcm_s16le", "-shortest", MASTER.replace(".mp4", ".mov")], check=True)
MASTER = MASTER.replace(".mp4", ".mov")
r = subprocess.run(["ffmpeg", "-i", MASTER, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
mm = json.loads(r[r.rfind("{"): r.rfind("}") + 1])
LN = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={mm['input_i']}:measured_TP={mm['input_tp']}:measured_LRA={mm['input_lra']}:"
      f"measured_thresh={mm['input_thresh']}:offset={mm['target_offset']}:linear=true,aresample=48000")
X = ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-maxrate", "5500k", "-bufsize", "11000k", "-profile:v", "high", "-level", "4.2",
     "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", "30", "-g", "60",
     "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart"]
IG = os.path.join(OUT, NAME + "_Instagram.mp4"); LI = os.path.join(OUT, NAME + "_LinkedIn.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MASTER, "-af", LN, *X, IG], check=True)
cover = os.path.join(OUT, "cover.png"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1.2", "-i", parts[0], "-frames:v", "1", cover], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-t", "0.5", "-i", cover, "-i", MASTER,
                "-filter_complex", f"[0:v]scale={W}:{H},format=yuv420p,setsar=1[c];[1:v]setsar=1[m];[c][m]concat=n=2:v=1:a=0[v];[1:a]{LN},adelay=500:all=1[a]",
                "-map", "[v]", "-map", "[a]", *X, LI], check=True)
print("OK", round(T, 2))
