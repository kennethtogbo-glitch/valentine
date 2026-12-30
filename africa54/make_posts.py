import json, sys, datetime
from PIL import Image, ImageDraw, ImageFont
FD = "/root/.fonts/"; S = "/tmp/claude-0/s/638033688727/scratchpad"; OUT = sys.argv[2] if len(sys.argv) > 2 else "/home/user/valentine/africa54/posts/"
def F(n, s): return ImageFont.truetype(FD + n, s)
RED = (200, 16, 46)
def avatar(sz):
    cut = Image.open(f"{S}/ep3img/cut_2935.png").convert("RGBA"); cut = cut.crop(cut.getchannel("A").getbbox())
    w = cut.width; cx = int(w * 0.52); half = int(w * 0.30)
    face = cut.crop((cx - half, 0, cx + half, 2 * half))
    bg = Image.new("RGBA", face.size, (255, 255, 255, 255)); bg.alpha_composite(face); bg = bg.resize((sz, sz), Image.LANCZOS)
    m = Image.new("L", (sz, sz), 0); ImageDraw.Draw(m).ellipse((0, 0, sz - 1, sz - 1), fill=255); bg.putalpha(m)
    R = sz + 28; ring = Image.new("RGBA", (R, R), (0, 0, 0, 0)); g = Image.new("RGB", (R, R)); gd = ImageDraw.Draw(g)
    for y in range(R): t = y / R; gd.line((0, y, R, y), fill=(int(245 - 25 * t), int(185 - 140 * t), int(60 + 90 * t)))
    rm = Image.new("L", (R, R), 0); ImageDraw.Draw(rm).ellipse((0, 0, R - 1, R - 1), fill=255); ring.paste(g, (0, 0), rm)
    wm = Image.new("L", (R, R), 0); ImageDraw.Draw(wm).ellipse((7, 7, R - 8, R - 8), fill=255); ring.paste((255, 255, 255), (0, 0), wm)
    ImageDraw.Draw(ring).ellipse((13, 13, R - 14, R - 14), outline=(225, 225, 228), width=2)
    ring.alpha_composite(bg, (14, 14)); return ring
def tick(sz):
    import math
    im = Image.new("RGBA", (sz * 4, sz * 4), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = sz * 2; pts = []
    for k in range(32):
        a = k / 32 * 2 * math.pi; r = c * (0.98 if k % 2 == 0 else 0.84); pts.append((c + r * math.cos(a), c + r * math.sin(a)))
    d.polygon(pts, fill=(56, 151, 240)); u = sz * 4
    d.line([(u * 0.29, u * 0.52), (u * 0.44, u * 0.66), (u * 0.72, u * 0.36)], fill=(255, 255, 255), width=int(u * 0.09), joint="curve")
    return im.resize((sz, sz), Image.LANCZOS)
AV = avatar(190); TK = tick(46)
def wrap(d, text, font, maxw):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split():
            t = (line + " " + w).strip()
            if d.textlength(t, font=font) > maxw and line: out.append(line); line = w
            else: line = t
        out.append(line); out.append(None)
    return out[:-1]
def post(i, p, W=1080, H=1350):
    img = Image.new("RGBA", (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(img)
    img.alpha_composite(AV, (56, 150))
    nmtxt = "Kenneth Togbo | Trade & Finance"; fsz = 40
    while d.textlength(nmtxt, font=F("Inter-ExtraBold2.ttf", fsz)) > W - 296 - 80: fsz -= 1
    fn = F("Inter-ExtraBold2.ttf", fsz)
    d.text((296, 222), nmtxt, font=fn, fill=(10, 10, 10)); img.alpha_composite(TK, (int(296 + d.textlength(nmtxt, font=fn) + 12), 222))
    d.text((296, 280), "@kenneth_togbo", font=F("Inter-Bold2.ttf", 32), fill=(110, 110, 115))
    size = 74; fnt = F("Inter-ExtraBold2.ttf", size); lines = wrap(d, p["hook"], fnt, W - 130)
    while sum(1 for l in lines if l) > 7: size -= 4; fnt = F("Inter-ExtraBold2.ttf", size); lines = wrap(d, p["hook"], fnt, W - 130)
    lh = int(size * 1.18); gap = int(size * 0.45); total = sum(lh if l else gap for l in lines)
    y = 470 + max(0, (640 - total) // 2)
    for l in lines:
        if l:
            x = 64
            for w in l.split(" "):
                col = RED if not p.get("allblack") and (any(ch.isdigit() for ch in w) or w.startswith("$")) and not __import__("re").fullmatch(r"(19|20)\d\d[.,:]?", w) else (0, 0, 0)
                d.text((x, y), w, font=fnt, fill=col); x += d.textlength(w + " ", font=fnt)
            y += lh
        else: y += gap
    fs = F("Inter-Bold2.ttf", 26)
    name = p.get("file") or f"Day{i:03d}_{p['iso']}.png"; img.convert("RGB").save(OUT + name, optimize=True); return name
P = json.load(open(sys.argv[1]))
for i, p in enumerate(P, 1): p["file"] = post(i, p)
json.dump(P, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
