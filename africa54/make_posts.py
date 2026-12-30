import json, sys
from PIL import Image, ImageDraw, ImageFont
FD = "/root/.fonts/"; S = "/tmp/claude-0/s/638033688727/scratchpad"
OUT = "/home/user/valentine/africa54/posts/"
def F(n, s): return ImageFont.truetype(FD + n, s)

def avatar(sz):
    cut = Image.open(f"{S}/cov/c_p01.png").convert("RGBA"); cut = cut.crop(cut.getchannel("A").getbbox())
    w = cut.width; face = cut.crop((int(w * 0.20), 0, int(w * 0.80), int(w * 0.60)))
    bg = Image.new("RGBA", face.size, (228, 228, 230, 255)); bg.alpha_composite(face)
    bg = bg.resize((sz, sz), Image.LANCZOS)
    m = Image.new("L", (sz, sz), 0); ImageDraw.Draw(m).ellipse((0, 0, sz - 1, sz - 1), fill=255); bg.putalpha(m)
    R = sz + 28; ring = Image.new("RGBA", (R, R), (0, 0, 0, 0))
    g = Image.new("RGB", (R, R)); gd = ImageDraw.Draw(g)
    for y in range(R):
        t = y / R; gd.line((0, y, R, y), fill=(int(240 - 30 * t), int(180 - 130 * t), int(60 + 80 * t)))
    rm = Image.new("L", (R, R), 0); ImageDraw.Draw(rm).ellipse((0, 0, R - 1, R - 1), fill=255); ImageDraw.Draw(rm).ellipse((8, 8, R - 9, R - 9), fill=0)
    ring.paste(g, (0, 0), rm)
    wm = Image.new("L", (R, R), 0); ImageDraw.Draw(wm).ellipse((8, 8, R - 9, R - 9), fill=255); ImageDraw.Draw(wm).ellipse((14, 14, R - 15, R - 15), fill=0)
    ring.paste((255, 255, 255), (0, 0), wm)
    ring.alpha_composite(bg, (14, 14)); return ring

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
    av = avatar(190); img.alpha_composite(av, (60, 150))
    d.text((300, 215), "Kenneth Togbo - Trade Talks", font=F("Inter-ExtraBold2.ttf", 40), fill=(10, 10, 10))
    d.text((300, 272), "Trade & Business Consultant", font=F("Inter-Bold2.ttf", 31), fill=(110, 110, 115))
    size = 76; fnt = F("Inter-ExtraBold2.ttf", size)
    lines = wrap(d, p["hook"], fnt, W - 130)
    while sum(1 for l in lines if l) > 8: size -= 4; fnt = F("Inter-ExtraBold2.ttf", size); lines = wrap(d, p["hook"], fnt, W - 130)
    lh = int(size * 1.18); gap = int(size * 0.45)
    total = sum(lh if l else gap for l in lines)
    y = 520 + max(0, (700 - total) // 2) - 60
    for l in lines:
        if l: d.text((64, y), l, font=fnt, fill=(0, 0, 0)); y += lh
        else: y += gap
    name = f"{i:03d}_{p['country'].replace(' ', '_').replace(chr(39), '')}.png"
    img.convert("RGB").save(OUT + name); return OUT + name

posts = json.load(open(sys.argv[1]))
for i, p in enumerate(posts, 1): print(post(i, p))
