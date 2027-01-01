"""Africa in 54 video covers, 1080x1920. Three styles: A (headline), B (big number), C (magazine).
python3 make_cover.py <frame.png> <style A|B|C> <out.png> <day> <country> <line1> <line2> <number> <number_label>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "fonts")
W, H = 1080, 1920
YEL, NAVY, WHT, INK = (255, 196, 0), (11, 22, 48), (255, 255, 255), (12, 12, 14)
def F(n, s): return ImageFont.truetype(os.path.join(FD, n), s)
HEAVY, ANTON, BODY = "Montserrat-ExtraBold.ttf", "Anton-Regular.ttf", "Inter-ExtraBold2.ttf"

def fit(d, text, font_name, max_w, start, min_size=40):
    s = start
    while s > min_size and d.textlength(text, font=F(font_name, s)) > max_w: s -= 4
    return F(font_name, s)

def photo(path, zoom=1.0, dy=0):
    im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
    if zoom != 1.0:
        z = im.resize((int(W * zoom), int(H * zoom)), Image.LANCZOS); x = (z.width - W) // 2; im = z.crop((x, 0, x + W, H))
    if dy:
        top = im.crop((0, 0, W, dy)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(30))
        body = im.crop((0, 0, W, H - dy)); im = Image.new("RGB", (W, H)); im.paste(top, (0, 0)); im.paste(body, (0, dy))
    im = ImageEnhance.Sharpness(im).enhance(1.3)
    return im.convert("RGBA")

def photo_wide(path, top_room=520):
    """Whole frame, scaled down so the room shows; blurred copy of the room behind."""
    src = Image.open(path).convert("RGB")
    bg = src.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
    bg = ImageEnhance.Brightness(bg).enhance(0.8)
    h = H - top_room; w = int(src.width * h / src.height)
    fg = ImageEnhance.Sharpness(src.resize((w, h), Image.LANCZOS)).enhance(1.3)
    m = Image.new("L", (w, h), 255); md = ImageDraw.Draw(m)
    for i in range(60): md.line([(i, 0), (i, h)], fill=int(255 * i / 60)); md.line([(w - 1 - i, 0), (w - 1 - i, h)], fill=int(255 * i / 60))
    for i in range(120): md.line([(0, i), (w, i)], fill=min(int(255 * i / 120), 255))
    bg.paste(fg, ((W - w) // 2, top_room), m)
    return bg.convert("RGBA")

def grad(h, top=True, alpha=235, col=(0, 0, 0)):
    g = Image.new("RGBA", (W, h))
    for y in range(h):
        a = int(alpha * ((1 - y / h) if top else (y / h)) ** 1.4)
        ImageDraw.Draw(g).line([(0, y), (W, y)], fill=col + (a,))
    return g

def chip(d, xy, text, bg=YEL, fg=INK, size=34):
    f = F(HEAVY, size); w = d.textlength(text, font=f); x, y = xy
    d.rounded_rectangle((x, y, x + w + 44, y + size + 30), radius=(size + 30) // 2, fill=bg); d.text((x + 22, y + 13), text, font=f, fill=fg)
    return x + w + 44

def lines_center(d, y, texts, font, fill, gap=8, stroke=0, sf=None):
    for t in texts:
        w = d.textlength(t, font=font); d.text(((W - w) / 2, y), t, font=font, fill=fill, stroke_width=stroke, stroke_fill=sf)
        y += font.size + gap
    return y

def style_A(fr, day, country, l1, l2, num, numlab, sub=""):
    im = photo_wide(fr, 660); im.alpha_composite(grad(900, True, 235)); im.alpha_composite(grad(520, False, 200), (0, H - 520))
    d = ImageDraw.Draw(im)
    x = chip(d, (90, 300), f"AFRICA IN 54 · DAY {day}"); chip(d, (x + 14, 300), country.upper(), bg=WHT)
    f = fit(d, l1.upper(), ANTON, 900, 150); y = lines_center(d, 390, [l1.upper()], f, YEL)
    f2 = fit(d, l2.upper(), ANTON, 900, 150); y = lines_center(d, y, [l2.upper()], f2, WHT)
    if sub:
        fs = fit(d, sub.upper(), HEAVY, 860, 48, 24); w = d.textlength(sub.upper(), font=fs)
        d.rounded_rectangle(((W - w) / 2 - 30, y + 20, (W + w) / 2 + 30, y + 40 + fs.size + 24), radius=14, fill=YEL)
        d.text(((W - w) / 2, y + 30), sub.upper(), font=fs, fill=INK)
    d.text((90, H - 250), "@kenneth_togbo", font=F(HEAVY, 40), fill=WHT)
    return im

def style_B(fr, day, country, l1, l2, num, numlab, sub=""):
    im = photo(fr, 1.0, 640)
    panel = Image.new("RGBA", (W, 760), NAVY + (255,)); im.alpha_composite(panel, (0, 0)); im.alpha_composite(grad(260, True, 255, NAVY), (0, 760))
    d = ImageDraw.Draw(im)
    d.rectangle((90, 300, 102, 352), fill=YEL); d.text((122, 300), f"AFRICA IN 54  ·  DAY {day}  ·  {country.upper()}", font=F(HEAVY, 36), fill=WHT)
    f = fit(d, num, ANTON, 900, 300); d.text((90, 360), num, font=f, fill=YEL)
    d.text((96, 360 + int(f.size * 1.3)), numlab.upper(), font=fit(d, numlab.upper(), HEAVY, 890, 56, 24), fill=WHT)
    bar_y = H - 470; d.rectangle((0, bar_y, W, bar_y + 190), fill=YEL)
    f2 = fit(d, l2.upper(), ANTON, 930, 110); d.text(((W - d.textlength(l2.upper(), font=f2)) / 2, bar_y + (190 - f2.size) / 2 - 8), l2.upper(), font=f2, fill=INK)
    return im

def style_C(fr, day, country, l1, l2, num, numlab, sub=""):
    base = Image.new("RGBA", (W, H), WHT + (255,))
    ph = photo(fr, 1.0, 0).resize((W - 120, H - 560), Image.LANCZOS)
    base.paste(ph, (60, 330)); d = ImageDraw.Draw(base)
    f = fit(d, country.upper(), ANTON, 960, 230); d.text((60, 40), country.upper(), font=f, fill=INK)
    d.ellipse((W - 250, 360, W - 90, 520), fill=YEL); fd = F(ANTON, 90); t = str(day)
    d.text((W - 170 - d.textlength(t, font=fd) / 2, 378), t, font=fd, fill=INK); d.text((W - 208, 474), "DAY", font=F(HEAVY, 26), fill=INK)
    box_y = H - 420; d.rectangle((60, box_y, W - 60, box_y + 250), fill=INK)
    f1 = fit(d, l1.upper(), ANTON, 880, 100); d.text((100, box_y + 30), l1.upper(), font=f1, fill=YEL)
    f2 = fit(d, l2.upper(), ANTON, 880, 90); d.text((100, box_y + 40 + f1.size), l2.upper(), font=f2, fill=WHT)
    d.text((60, H - 130), "AFRICA IN 54", font=F(HEAVY, 40), fill=INK)
    t2 = "@kenneth_togbo"; d.text((W - 60 - d.textlength(t2, font=F(HEAVY, 40)), H - 130), t2, font=F(HEAVY, 40), fill=INK)
    return base

if __name__ == "__main__":
    fr, st, out, day, country, l1, l2, num, numlab = sys.argv[1:10]; sub = sys.argv[10] if len(sys.argv) > 10 else ""
    im = {"A": style_A, "B": style_B, "C": style_C}[st](fr, day, country, l1, l2, num, numlab, sub)
    im.convert("RGB").save(out, quality=95)
