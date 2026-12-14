# 0. series label
im = canvas(); d = ImageDraw.Draw(im); label(d, "TRADE TALKS · AFRICA'S FINANCE", 96, fill=WHITE, size=30)
add(0.0, DUR, save(im, "series", sh=True), "fade")
# 1. hook
t_does = ph("does it mean")
chip("h_no", "Bank says NO", 290, 230, ph("said no"), t_does - 0.05, "x", dark=True, size=46, w=500)
T_DIE = ph("dead"); t_not = ph("not anymore")
im = canvas(); f = ANTON(120)
st = Image.new("RGBA", (640, 170), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
sd.rounded_rectangle((6, 6, 634, 164), radius=14, outline=RED, width=10); sd.text((40, 6), "DEAL DEAD?", font=f, fill=RED)
st = st.rotate(-7, expand=True, resample=Image.BICUBIC); im.alpha_composite(st, ((W - st.width) // 2, 190))
add(T_DIE, t_not - 0.05, save(im, "h_dead"))
im = Image.new("RGBA", (W, H), RED + (120,)); add(T_DIE, T_DIE + 0.3, save(im, "fx_redflash", sh=False), "fade")
t_today = ph("today")
add(t_not, t_today - 0.05, giant("NOT ANYMORE.", "h_notany", (60, 200, 110)))
t_wel = ph("welcome back")
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(110)
d.text((90, 120), "WHO IS CLOSING", font=f, fill=WHITE); d.text((90, 245), "AFRICA'S TRADE", font=f, fill=WHITE)
x = 90 + boxword(d, 90, 370, "FINANCE", f, INK, WHITE) + 20; x += boxword(d, x + 16, 370, "GAP", f, WHITE, RED) + 24
d.text((x, 370), "?", font=f, fill=WHITE)
add(ph("who is closing"), t_wel - 0.05, save(im, "h_title"))
# 2. welcome back
t_ep = ph("in episode")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 190, W, 430), fill=RED)
s = "WELCOME BACK TO"; d.text(((W - text_w(d, s, ANTON(64))) // 2, 205), s, font=ANTON(64), fill=CREAM)
s = "TRADE TALKS"; d.text(((W - text_w(d, s, ANTON(92))) // 2, 285), s, font=ANTON(92), fill=WHITE)
add(t_wel, t_ep - 0.02, save(im, "g05_welcome", sh=False), "slide")
# 3. episode 2 recap: buyer — bank — seller
t_prob = ph("and we saw")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 2 RECAP", font=INTERB(34), fill=CREAM)
add(t_ep, t_prob - 0.05, save(im, "r_lab"))
im = canvas(); pill(im, 70, 260, 300, 96, "Buyer", size=42); pill(im, 710, 260, 300, 96, "Seller", size=42)
d = ImageDraw.Draw(im); d.line((380, 308, 700, 308), fill=WHITE, width=8)
d.ellipse((470, 228, 610, 368), fill=INK); d.polygon([(540, 250), (490, 280), (590, 280)], fill=WHITE)
for x in (500, 527, 554, 581): d.rectangle((x - 6, 288, x + 6, 330), fill=WHITE)
d.rectangle((488, 334, 592, 344), fill=WHITE); d.text((400, 385), "carries the risk", font=CAV(56), fill=WHITE)
add(ph("someone in the middle"), t_prob - 0.05, save(im, "r_mid"))
# 4. the problem
t_acc = ph("according")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((90, 130, 90 + text_w(d, "THE PROBLEM", ANTON(64)) + 40, 222), fill=RED)
d.text((110, 132), "THE PROBLEM", font=ANTON(64), fill=WHITE); add(ph("the problem"), t_acc - 0.05, save(im, "p_tag"))
chip("p_no", "Banks say NO to SMEs", 90, 270, ph("say no", t_prob), t_acc - 0.05, "x", dark=True, size=44, w=640)
# 5. the gap figure (shown on screen; the cut skips the spoken range)
t_three = ph("three players")
stat("s_gap", "$74–92bn", "AFRICA'S TRADE FINANCE GAP", "in 2024", SRC_AFDB, t_acc, t_three - 0.05, ph("gap", t_acc))
# 6. three players
t_p1 = ph("player one")
for k, lab in enumerate(("Banks", "DFIs", "Fintechs")):
    chip(f"t3_{k}", lab, 330, 150 + k * 108, t_three + 0.25 * k, t_p1 - 0.05, "?", size=46, w=420)
# 7. player 1: banks
t_b20 = ph("between 2020")
header("p1_h", 1, "BANKS", t_p1, ph("local banks") - 0.05)
chip("p1_a", "Know the exporter", 90, 170, ph("local banks"), t_b20 - 0.05, "tick", size=44, w=560)
chip("p1_b", "Lack capital & trust abroad", 90, 280, ph("lack"), t_b20 - 0.05, "x", dark=True, size=44, w=760)
t_team = ph("so they team")
stat("s_23", "23%", "AFRICA'S TRADE FINANCED BY COMMERCIAL BANKS", "2020–2024", SRC_AFDB, t_b20, t_team - 0.05, ph("23%"), "down from 40%", ph("down"))
t_one_no = ph("now one no")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "THEY TEAM UP", font=ANTON(84), fill=WHITE)
add(t_team, t_one_no - 0.05, save(im, "tm_h"))
im = canvas(); d = ImageDraw.Draw(im)
d.rounded_rectangle((70, 270, 420, 370), radius=20, fill=WHITE); d.text((98, 293), "Local bank", font=INTER(44), fill=INK)
d.text((452, 270), "+", font=ANTON(90), fill=WHITE)
d.rounded_rectangle((540, 270, 1010, 370), radius=20, fill=INK); d.text((566, 293), "International bank", font=INTER(40), fill=WHITE)
add(ph("a local bank"), t_one_no - 0.05, save(im, "tm_flow"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 395), "confirms the LC · shares the risk", font=CAV(58), fill=GOLD)
add(ph("which confirms"), t_one_no - 0.05, save(im, "tm_sub"))
t_p2 = ph("player two")
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(230)
d.text((120, 150), "NO", font=f, fill=(235, 80, 60)); d.line((110, 300, 400, 300), fill=WHITE, width=16)
d.text((440, 190), "→", font=INTER(150), fill=WHITE) if False else d.polygon([(450, 270), (560, 300), (450, 330)], fill=WHITE)
d.text((600, 150), "YES", font=f, fill=(60, 200, 110)); add(t_one_no, t_p2 - 0.05, save(im, "noyes"))
# 8. player 2: DFIs
t_they_not = ph("they do not")
header("p2_h", 2, "DFIs", t_p2, ph("these are") - 0.05, "Development Finance Institutions")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 170, 1010, 400), radius=26, fill=(255, 255, 255, 245))
d.text((110, 195), "Pan-African multilateral", font=INTER(54), fill=INK); d.text((110, 265), "financial institutions", font=INTER(54), fill=INK)
d.text((110, 330), "+ their partners", font=CAV(56), fill=RED); add(ph("these are"), t_they_not - 0.05, save(im, "p2_who"))
t_b20b = ph("between 2020", t_p2)
chip("p2_x", "Don't lend to you directly", 90, 150, t_they_not, t_b20b - 0.05, "x", dark=True, size=44, w=740)
chip("p2_g", "Guarantees", 90, 260, ph("they give"), t_b20b - 0.05, "tick", size=44, w=420)
chip("p2_c", "Credit lines to local banks", 90, 370, ph("credit line"), t_b20b - 0.05, "tick", size=44, w=760)
t_if = ph("if your bank")
stat("s_32", "$32bn", "TRADE IN AFRICA SUPPORTED BY DFIs", "a year, 2020–2024", SRC_AFDB, t_b20b, t_if - 0.05, ph("32", t_b20b))
t_p3 = ph("player three")
chip("p2_ben", "Bank + DFI programme = you benefit", 90, 250, t_if, t_p3 - 0.05, "tick", size=42, w=900)
# 9. player 3: fintechs
t_gold = ph("data is the new gold")
header("p3_h", 3, "FINTECHS", t_p3, ph("they use data") - 0.05)
chip("p3_a", "Data instead of collateral", 90, 250, ph("they use data"), t_gold - 0.05, "tick", size=46, w=760)
t_can = ph("they can finance")
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(150); s1 = "DATA ="; s2 = "THE NEW GOLD"
d.text(((W - text_w(d, s1, f)) // 2, 110), s1, font=f, fill=WHITE); d.text(((W - text_w(d, s2, f)) // 2, 290), s2, font=f, fill=GOLD)
add(t_gold, t_can - 0.05, save(im, "gold"))
t_room = ph("and there is still")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 200, 1010, 440), radius=26, fill=(255, 255, 255, 245))
d.text((110, 220), "Invoice financed in", font=INTER(50), fill=INK); d.text((110, 290), "DAYS", font=ANTON(120), fill=(22, 130, 60))
d.text((420, 330), "not months", font=CAV(70), fill=RED); add(t_can, t_room - 0.05, save(im, "p3_days"))
t_tips = ph("now here are")
stat("s_28", "28%", "OF AFRICAN BANKS SURVEYED", "use digital tools for trade finance", SRC_AFDB, t_room, t_tips - 0.05, ph("28%"))
# 10. tips of the day
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 150, W, 450), fill=RED)
s1 = "TIPS OF THE DAY"; d.text(((W - text_w(d, s1, ANTON(120))) // 2, 165), s1, font=ANTON(120), fill=WHITE)
s2 = "ASK YOUR BANK"; d.text(((W - text_w(d, s2, ANTON(84))) // 2, 315), s2, font=ANTON(84), fill=INK)
add(t_tips - 0.1, t_tip1 - 0.05, save(im, "tips", sh=False), "slide")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 100, W, 160), fill=RED)
d.text((70, 106), "TIPS OF THE DAY", font=INTERB(38), fill=WHITE)
add(t_tip1, t_back - 0.1, save(im, "tips_bar", sh=False), "fade")
def qcard(num, q, name, t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 190, 1010, 400), radius=26, fill=(255, 255, 255, 245))
    d.ellipse((100, 215, 190, 305), fill=RED); d.text((128, 214), num, font=ANTON(70), fill=WHITE)
    y = 220
    for line in q: d.text((215, y), line, font=INTER(46), fill=INK); y += 62
    add(t0, t1, save(im, name))
qcard("1", ["Ask your bank: \"Do you have", "a trade finance programme or", "a guarantee with a DFI?\""], "q1", t_tip1, t_tip2 - 0.05) if False else None
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 190, 1010, 470), radius=26, fill=(255, 255, 255, 245))
d.ellipse((100, 215, 190, 305), fill=RED); d.text((128, 214), "1", font=ANTON(70), fill=WHITE)
d.text((215, 222), "\"Do you have a trade finance", font=INTER(44), fill=INK); d.text((215, 282), "programme or a guarantee", font=INTER(44), fill=INK)
d.text((215, 342), "with a DFI?\"", font=INTER(44), fill=INK); d.text((215, 402), "ask your bank", font=CAV(48), fill=RED)
add(t_tip1, t_tip2 - 0.05, save(im, "q1"))
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 190, 1010, 300), radius=26, fill=(255, 255, 255, 245))
d.ellipse((100, 200, 190, 290), fill=RED); d.text((128, 199), "2", font=ANTON(70), fill=WHITE)
d.text((215, 214), "Build a clean track record", font=INTER(48), fill=INK); add(t_tip2, t_back - 0.1, save(im, "q2"))
for k, (lab, key, x, y) in enumerate([("Formal invoice", "formal", 70, 330), ("Bank account", "bank account", 450, 330), ("All digital", "all on digital", 70, 430)]):
    try: chip(f"q2_{k}", lab, x, y, ph(key, t_tip2), t_back - 0.1, "tick", size=40, w=text_w(ImageDraw.Draw(canvas()), lab, INTER(40)) + 130)
    except KeyError as e: print("skip", e)
im = canvas(); d = ImageDraw.Draw(im); d.text((440, 440), "= data is your new collateral", font=CAV(52), fill=GOLD)
add(ph("that data"), t_back - 0.1, save(im, "q2_sub"))
# 11. back to the cashew exporter
t_moves = ph("and the deal moves"); t_rem = ph("so remember")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((90, 130, 990, 330), radius=26, fill=(255, 255, 255, 245))
d.text((130, 150), "EXPORTER", font=INTERB(30), fill=(120, 120, 120)); d.text((130, 190), "Côte d'Ivoire", font=INTER(58), fill=INK)
d.text((640, 150), "BANK SAID", font=INTERB(30), fill=(120, 120, 120)); d.text((640, 190), "NO", font=INTER(58), fill=(235, 80, 60))
d.text((130, 262), "cashew", font=CAV(56), fill=RED)
add(t_back, t_moves - 0.05, save(im, "rt"))
for k, (lab, key) in enumerate([("DFI guarantee → pre-shipment finance", "with a dfi"), ("LC confirmed by a partner bank", "a partner bank"), ("Fintech: next invoice in days", "a fintech in")]):
    try:
        im = canvas(); d = ImageDraw.Draw(im); y = 350 + k * 74; lab = lab.replace("→", "=")
        d.rounded_rectangle((110, y, 110 + text_w(d, lab, INTER(36)) + 60, y + 64), radius=32, fill=GREEN); d.text((140, y + 10), lab, font=INTER(36), fill=WHITE)
        add(ph(key, t_back), t_moves - 0.05, save(im, f"rt_{k}"))
    except KeyError as e: print("skip", e)
im = canvas(); d = ImageDraw.Draw(im); f_ = ANTON(170); s_ = "THE DEAL MOVES"; tw_ = text_w(d, s_, f_)
if tw_ > W - 80: f_ = ANTON(int(170 * (W - 80) / tw_)); tw_ = text_w(d, s_, f_)
d.text(((W - tw_) // 2, 180), s_, font=f_, fill=(60, 200, 110)); add(t_moves + 0.1, t_rem - 0.05, save(im, "moves"))
# 12. close
t_not1 = ph("not by one"); t_with = ph("without them"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(120)
d.text((90, 140), "THE GAP IS REAL", font=f, fill=WHITE); add(t_rem, t_not1 - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 100, 300, "BUT IT'S CLOSING", f, WHITE, RED); add(ph("but it is closing"), t_not1 - 0.05, save(im, "c_b"))
for k, (lab, key) in enumerate((("Banks", "bank"), ("DFIs", "dfi"), ("Fintechs", "fintechs"))):
    try: tk = ph(key, t_not1)
    except KeyError: tk = t_not1 + 1 + k * 0.6
    chip(f"c_p{k}", lab, 330, 150 + k * 108, tk, t_with - 0.05, "tick", size=46, w=420)
im = canvas(); d = ImageDraw.Draw(im); d.text((280, 470), "working together", font=CAV(60), fill=WHITE); add(ph("working together"), t_with - 0.05, save(im, "c_tog"))
stat("s_100", "$100bn+", "THE GAP, EVERY YEAR, WITHOUT THEM", "if nothing changes", SRC_AFDB, t_with, t_next - 0.05, ph("100", t_with))

# end card (red wipe), 3.2 s
ENDD = 3.2
im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
label(d, "TRADE TALKS · AFRICA'S FINANCE", 560, fill=CREAM, size=40)
for i, s in enumerate(["NEXT EPISODE:", "THE SILENT", "DEAL KILLER"]):
    f = ANTON(150 if i else 90); d.text(((W - text_w(d, s, f)) // 2, 640 + (0 if i == 0 else 120 + (i - 1) * 175)), s, font=f, fill=WHITE)
d.rounded_rectangle((300, 1260, 780, 1380), radius=60, fill=WHITE); s = "Follow"; f = INTER(64); d.text(((W - text_w(d, s, f)) // 2, 1278), s, font=f, fill=RED)
label(d, "Kenneth Togbo", 1430, fill=WHITE, size=44)
d.text(((W - text_w(d, "for the full Trade Series", CAV(64))) // 2, 1495), "for the full Trade Series", font=CAV(64), fill=CREAM)
END_PNG = os.path.join(G, "endcard.png"); im.save(END_PNG)
EPKEY = {"no", "dead", "gap", "banks", "dfi", "dfis", "fintech", "fintechs", "yes", "gold", "guarantees", "collateral", "moves", "23%", "28%", "40%", "32", "risk", "closing"}
EPDROPS = [(T_DIE - 0.05, t_not - 0.1)]
EPRISERS = [(t_p1, 1.4), (t_p2, 1.4), (t_p3, 1.4)]
EPCUE = {"h_no": "stamp", "h_dead": "stamp", "fx_redflash": "nope", "h_notany": "whoosh", "h_title": "boom", "g05_welcome": "whoosh",
       "r_mid": "pop", "p_tag": "whoosh", "p_no": "stamp", "s_gap": "whoosh", "s_gap_n": "boom", "t3_0": "pop", "t3_1": "pop", "t3_2": "pop",
       "p1_h": "whoosh", "p1_a": "tick", "p1_b": "click", "s_23": "whoosh", "s_23_n": "boom", "s_23_s": "click", "tm_h": "whoosh", "tm_flow": "pop",
       "tm_sub": "click", "noyes": "boom", "p2_h": "whoosh", "p2_who": "pop", "p2_x": "click", "p2_g": "tick", "p2_c": "tick", "s_32": "whoosh",
       "s_32_n": "boom", "p2_ben": "tick", "p3_h": "whoosh", "p3_a": "tick", "gold": "boom", "p3_days": "pop", "s_28": "whoosh", "s_28_n": "boom",
       "tips": "boom", "tips_bar": "click", "q1": "pop", "q2": "pop", "q2_0": "tick", "q2_1": "tick", "q2_2": "tick", "q2_sub": "click",
       "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick", "moves": "boom", "c_a": "whoosh", "c_b": "stamp",
       "c_p0": "tick", "c_p1": "tick", "c_p2": "tick", "c_tog": "click", "s_100": "whoosh", "s_100_n": "boom"}
EPROLL = {"h_title", "tips", "noyes"}
# section transitions
for t_, n_ in ((t_wel, "w0"), (t_p1, "w1"), (t_p2, "w2"), (t_p3, "w3"), (t_tips, "w4"), (t_back, "w5"), (t_rem, "w6")): trans(t_, n_)
