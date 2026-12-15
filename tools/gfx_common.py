# shared graphics helpers for episode gfx files (exec'd inside build_ep.py)
def wide(d, s, f0, maxw):
    f = ANTON(f0); tw = text_w(d, s, f)
    return ANTON(int(f0 * maxw / tw)) if tw > maxw else f
def series():
    im = canvas(); d = ImageDraw.Draw(im); label(d, "TRADE TALKS · AFRICA'S FINANCE", 96, fill=WHITE, size=30)
    add(0.0, DUR, save(im, "series", sh=True), "fade")
def tag(name, s, t0, t1, y=130):
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((90, y, 90 + text_w(d, s, ANTON(64)) + 40, y + 92), fill=RED)
    d.text((110, y + 2), s, font=ANTON(64), fill=WHITE); ico(im, s, 90 + text_w(d, s, ANTON(64)) + 64, y - 4, 100)
    add(t0, t1, save(im, name), "slide")
def nheader(name, word, num, title, t0, t1, sub=None, size=120):
    im = canvas(); d = ImageDraw.Draw(im); s = f"{word} {num}"
    d.rectangle((90, 130, 90 + text_w(d, s, ANTON(60)) + 40, 214), fill=RED); d.text((110, 132), s, font=ANTON(60), fill=WHITE)
    ico(im, title + " " + (sub or ""), 90 + text_w(d, s, ANTON(60)) + 64, 122, 100)
    f = wide(d, title, size, W - 180); d.text((90, 230), title, font=f, fill=WHITE)
    if sub: d.text((96, 230 + int(f.size * 1.15)), sub, font=CAV(56), fill=CREAM)
    add(t0, t1, save(im, name), "slide")
def card(name, lines, t0, t1, y0=170, size=46, accent=None):
    im = canvas(); d = ImageDraw.Draw(im); h = 50 + len(lines) * (size + 18) + (70 if accent else 0)
    d.rounded_rectangle((70, y0, 1010, y0 + h), radius=26, fill=(255, 255, 255, 245)); y = y0 + 28
    for ln in lines: d.text((110, y), ln, font=INTER(size), fill=INK); y += size + 18
    if accent: d.text((110, y), accent, font=CAV(56), fill=RED)
    mx = max([110 + text_w(d, ln, INTER(size)) for ln in lines] + [110 + text_w(d, accent, CAV(56)) if accent else 0])
    if mx < 1010 - 140: ico(im, " ".join(lines) + " " + (accent or ""), 1010 - 125, y0 + (h - 100) // 2, 100)
    add(t0, t1, save(im, name))
def welcome(t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 190, W, 430), fill=RED)
    s = "WELCOME BACK TO"; d.text(((W - text_w(d, s, ANTON(64))) // 2, 205), s, font=ANTON(64), fill=CREAM)
    s = "TRADE TALKS"; d.text(((W - text_w(d, s, ANTON(92))) // 2, 285), s, font=ANTON(92), fill=WHITE)
    add(t0, t1, save(im, "g05_welcome", sh=False), "slide")
def stamp(name, s, t0, t1, y=200, size=130):
    im = canvas(); f = ANTON(size); tmp = ImageDraw.Draw(im); tw = text_w(tmp, s, f)
    sh_ = int(size * 1.38); st = Image.new("RGBA", (tw + 80, sh_), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    sd.rounded_rectangle((6, 6, tw + 74, sh_ - 6), radius=14, outline=RED, width=10); sd.text((40, 4), s, font=f, fill=RED)
    st = st.rotate(-7, expand=True, resample=Image.BICUBIC); im.alpha_composite(st, ((W - st.width) // 2, y))
    add(t0, t1, save(im, name))
    im = Image.new("RGBA", (W, H), RED + (120,)); add(t0, t0 + 0.3, save(im, "fx_redflash", sh=False), "fade")
def tips_intro(t0, t1, line2):
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 150, W, 450), fill=RED)
    s1 = "TIPS OF THE DAY"; d.text(((W - text_w(d, s1, ANTON(120))) // 2, 165), s1, font=ANTON(120), fill=WHITE)
    ico(im, "", 40, 180, 110, WHITE, False, "bulb"); ico(im, "", W - 150, 180, 110, WHITE, False, "bulb")
    f2 = wide(d, line2, 84, W - 120); d.text(((W - text_w(d, line2, f2)) // 2, 315), line2, font=f2, fill=INK)
    add(t0 - 0.1, t1 - 0.05, save(im, "tips", sh=False), "slide")
def tips_bar(t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 100, W, 160), fill=RED)
    d.text((70, 106), "TIPS OF THE DAY", font=INTERB(38), fill=WHITE); add(t0, t1, save(im, "tips_bar", sh=False), "fade")
def qcard(num, lines, sub, name, t0, t1, size=46):
    im = canvas(); d = ImageDraw.Draw(im); h = 70 + len(lines) * (size + 16) + (60 if sub else 0)
    d.rounded_rectangle((70, 190, 1010, 190 + h), radius=26, fill=(255, 255, 255, 245))
    d.ellipse((100, 215, 190, 305), fill=RED); d.text((128, 214), num, font=ANTON(70), fill=WHITE); y = 222
    for ln in lines: d.text((215, y), ln, font=INTER(size), fill=INK); y += size + 16
    if sub: d.text((215, y), sub, font=CAV(50), fill=RED)
    mx = max(215 + text_w(d, ln, INTER(size)) for ln in lines)
    if mx < 1010 - 120: ico(im, " ".join(lines), 1010 - 110, 205, 90)
    add(t0, t1, save(im, name))
def route(name, left, lsub, right, rsub, t0, t1, sub=None):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((90, 110, 990, 300), radius=26, fill=(255, 255, 255, 245))
    d.text((130, 125), left[0], font=INTERB(30), fill=(120, 120, 120)); d.text((130, 162), left[1], font=INTER(58), fill=INK)
    d.text((640, 125), right[0], font=INTERB(30), fill=(120, 120, 120)); d.text((640, 162), right[1], font=INTER(58), fill=rsub or INK)
    if sub: d.text((130, 232), sub, font=CAV(56), fill=RED)
    lx = 130 + max(text_w(d, left[1], INTER(58)), text_w(d, left[0], INTERB(30)))
    if lx < 560: ico(im, "", 560, 118, 72, RED, False, "ship")
    for xx in range(130, 950, 26): d.line((xx, 312, xx + 14, 312), fill=RED, width=5)
    add(t0, t1, save(im, name))
def greens(prefix, items, t_after, t1, y0=318):
    for k, (lab, key) in enumerate(items):
        try:
            im = canvas(); d = ImageDraw.Draw(im); y = y0 + k * 64
            d.rounded_rectangle((110, y, 110 + text_w(d, lab, INTER(36)) + 60, y + 56), radius=28, fill=GREEN); d.text((140, y + 6), lab, font=INTER(36), fill=WHITE)
            add(ph(key, t_after) if isinstance(key, str) else key, t1, save(im, f"{prefix}_{k}"))
        except KeyError as e: print("skip", e)
def bigline(name, s, t0, t1, col=GREEN, y=180, size=170):
    im = canvas(); d = ImageDraw.Draw(im); f = wide(d, s, size, W - 80)
    d.text(((W - text_w(d, s, f)) // 2, y), s, font=f, fill=col); add(t0, t1, save(im, name))
def endcard(lines):
    global END_PNG, ENDD
    ENDD = 3.2
    im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
    label(d, "TRADE TALKS · AFRICA'S FINANCE", 560, fill=CREAM, size=40)
    for i, s in enumerate(lines):
        f = wide(d, s, 150 if i else 90, W - 100); d.text(((W - text_w(d, s, f)) // 2, 640 + (0 if i == 0 else 120 + (i - 1) * 175)), s, font=f, fill=WHITE)
    d.rounded_rectangle((300, 1260, 780, 1380), radius=60, fill=WHITE); s = "Follow"; f = INTER(64); d.text(((W - text_w(d, s, f)) // 2, 1278), s, font=f, fill=RED)
    label(d, "Kenneth Togbo", 1430, fill=WHITE, size=44)
    d.text(((W - text_w(d, "for the full Trade Series", CAV(64))) // 2, 1495), "for the full Trade Series", font=CAV(64), fill=CREAM)
    END_PNG = os.path.join(G, "endcard.png"); im.save(END_PNG)
