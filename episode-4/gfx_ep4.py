# Episode 4 – The silent deal killer: trade documents
SRC_ICC = "Source: ICC Academy"
SRC_UCP = "Source: ICC, UCP 600, Article 14(c)"
def tag(name, s, t0, t1, y=130):
    im = canvas(); d = ImageDraw.Draw(im); d.rectangle((90, y, 90 + text_w(d, s, ANTON(64)) + 40, y + 92), fill=RED)
    d.text((110, y + 2), s, font=ANTON(64), fill=WHITE); add(t0, t1, save(im, name), "slide")
def mheader(name, num, title, t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); s = f"MISTAKE {num}"
    d.rectangle((90, 130, 90 + text_w(d, s, ANTON(60)) + 40, 214), fill=RED); d.text((110, 132), s, font=ANTON(60), fill=WHITE)
    f = ANTON(120); tw = text_w(d, title, f)
    if tw > W - 180: f = ANTON(int(120 * (W - 180) / tw))
    d.text((90, 230), title, font=f, fill=WHITE); add(t0, t1, save(im, name), "slide")
def card(name, lines, t0, t1, y0=170, size=46, accent=None):
    im = canvas(); d = ImageDraw.Draw(im); h = 50 + len(lines) * (size + 18) + (70 if accent else 0)
    d.rounded_rectangle((70, y0, 1010, y0 + h), radius=26, fill=(255, 255, 255, 245)); y = y0 + 28
    for ln in lines: d.text((110, y), ln, font=INTER(size), fill=INK); y += size + 18
    if accent: d.text((110, y), accent, font=CAV(56), fill=RED)
    add(t0, t1, save(im, name))
def wide(d, s, f0, maxw):
    f = ANTON(f0); tw = text_w(d, s, f)
    return (ANTON(int(f0 * maxw / tw)) if tw > maxw else f)

# 0. series label
im = canvas(); d = ImageDraw.Draw(im); label(d, "TRADE TALKS · AFRICA'S FINANCE", 96, fill=WHITE, size=30)
add(0.0, DUR, save(im, "series", sh=True), "fade")
# 1. hook
t_why = ph("why"); t_bec = ph("because"); t_wel = ph("welcome back")
chip("h_goods", "Goods arrived", 90, 160, ph("goods arrived"), ph("still did not") - 0.05, "tick", size=46, w=460)
chip("h_buyer", "Buyer happy", 90, 270, ph("buyer is happy"), ph("still did not") - 0.05, "tick", size=46, w=420)
T_DIE = ph("paid")
im = canvas(); f = ANTON(130)
st = Image.new("RGBA", (620, 180), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
sd.rounded_rectangle((6, 6, 614, 174), radius=14, outline=RED, width=10); sd.text(((620 - text_w(sd, "NOT PAID", f)) // 2, 4), "NOT PAID", font=f, fill=RED)
st = st.rotate(-7, expand=True, resample=Image.BICUBIC); im.alpha_composite(st, ((W - st.width) // 2, 200))
add(T_DIE, t_why - 0.05, save(im, "h_notpaid"))
im = Image.new("RGBA", (W, H), RED + (120,)); add(T_DIE, T_DIE + 0.3, save(im, "fx_redflash", sh=False), "fade")
add(t_why, t_bec - 0.05, giant("WHY?", "h_why", WHITE, 170))
card("h_date", ["One wrong date", "on one document"], ph("wrong date"), t_wel - 0.05, 200, 58, "that's all it took")
# 2. welcome back + recap
t_last = ph("in the last"); t_today = ph("today")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 190, W, 430), fill=RED)
s = "WELCOME BACK TO"; d.text(((W - text_w(d, s, ANTON(64))) // 2, 205), s, font=ANTON(64), fill=CREAM)
s = "TRADE TALKS"; d.text(((W - text_w(d, s, ANTON(92))) // 2, 285), s, font=ANTON(92), fill=WHITE)
add(t_wel, t_last - 0.02, save(im, "g05_welcome", sh=False), "slide")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 3 RECAP", font=INTERB(34), fill=CREAM)
for k, lab in enumerate(("Banks", "DFIs", "Fintechs")):
    pill(im, 90 + k * 310, 210, 280, 88, lab, "tick", size=40)
d.text((96, 320), "closing the gap", font=CAV(60), fill=WHITE); add(t_last, t_today - 0.05, save(im, "r_ep3"))
# 3. title
t_rule = ph("here is the rule")
im = canvas(); d = ImageDraw.Draw(im)
d.text((90, 120), "THE SILENT", font=ANTON(130), fill=WHITE); d.text((90, 260), "DEAL KILLER", font=ANTON(130), fill=WHITE)
add(ph("the silent deal killer"), ph("trade documents") - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im)
d.text((90, 120), "THE SILENT", font=ANTON(130), fill=WHITE); d.text((90, 260), "DEAL KILLER", font=ANTON(130), fill=WHITE)
boxword(d, 96, 410, "TRADE DOCUMENTS", ANTON(80), WHITE, RED)
add(ph("trade documents"), t_rule - 0.05, save(im, "t_title2"))
# 4. the rule
t_never = ph("the bank never"); t_match = ph("if the papers")
tag("r_tag", "THE RULE", t_rule, ph("with a letter") - 0.05)
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 440), radius=26, fill=(255, 255, 255, 245))
d.text((110, 170), "With a letter of credit,", font=INTER(44), fill=INK)
d.text((110, 235), "the bank pays for", font=INTER(52), fill=INK)
boxword(d, 110, 310, "DOCUMENTS", ANTON(80), RED, WHITE); d.text((520, 330), "not goods", font=CAV(70), fill=RED)
add(ph("with a letter"), t_never - 0.05, save(im, "r_card"))
# bank sees paper: cashew crossed, paper ticked
im = canvas(); d = ImageDraw.Draw(im)
pill(im, 90, 170, 400, 96, "Cashew", "x", dark=True, size=46); pill(im, 560, 170, 420, 96, "Paper", "tick", size=46)
d.text((96, 290), "what the bank sees", font=CAV(60), fill=WHITE); add(t_never, ph("paper showing") - 0.05, save(im, "r_sees"))
# route Abidjan -> Damietta
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 430), radius=26, fill=(255, 255, 255, 245))
d.text((110, 170), "FROM", font=INTERB(30), fill=(120, 120, 120)); d.text((110, 205), "Abidjan", font=INTER(60), fill=INK)
d.text((110, 280), "Côte d'Ivoire", font=CAV(50), fill=RED)
d.line((420, 245, 600, 245), fill=RED, width=8); d.polygon([(600, 225), (640, 245), (600, 265)], fill=RED)
d.text((660, 170), "TO", font=INTERB(30), fill=(120, 120, 120)); d.text((660, 205), "Damietta", font=INTER(60), fill=INK)
d.text((660, 280), "Egypt", font=CAV(50), fill=RED)
d.text((110, 350), "Bill of lading = proof of shipment", font=INTER(36), fill=(90, 90, 90))
add(ph("paper showing"), t_match - 0.05, save(im, "r_route"))
t_happen = ph("and this happened")
chip("r_ok", "Papers match → paid", 90, 170, t_match, t_happen - 0.05, "tick", size=46, w=620)
chip("r_no", "Don't match → refused", 90, 280, ph("if they"), t_happen - 0.05, "x", dark=True, size=46, w=640)
t_wrong = ph("so what goes wrong")
stat("s_ref", "65–80%", "OF LC PRESENTATIONS REFUSED", "the first time", SRC_ICC, t_happen, t_wrong - 0.05, ph("65"))
# 5. three mistakes
t_m1 = ph("mistake one")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "3 COMMON", font=ANTON(130), fill=WHITE); d.text((90, 280), "MISTAKES", font=ANTON(130), fill=GOLD)
add(t_wrong, t_m1 - 0.05, save(im, "m_3"))
t_buy = ph("the buyer's name"); t_fb = ph("for the bank", t_m1); t_m2 = ph("mistake two")
mheader("m1_h", 1, "NAMES & DETAILS", t_m1, t_buy - 0.05)
card("m1_a", ["Invoice: \"ABC Trading\"", "LC: \"ABC Trading Ltd\""], t_buy, t_fb - 0.05, 170, 48, "not the same = problem")
t_disc = ph("and the discrepancy")
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 90, 170, "DISCREPANCY", ANTON(130), RED, WHITE)
add(t_fb, t_m2 - 0.05, save(im, "m1_disc"))
for k, (lab, key) in enumerate((("Delay", "a delay"), ("Fee", "a fee"), ("No payment", "no payment"))):
    try: tk = ph(key, t_disc)
    except KeyError: tk = t_disc + 0.5 + k * 0.5
    chip(f"m1_c{k}", lab, 90 + (0, 320, 600)[k], 370, tk, t_m2 - 0.05, "x", dark=True, size=40, w=(260, 220, 380)[k])
t_shp = ph("the goods are shipped"); t_ucp = ph("under the international"); t_m3 = ph("mistake number three")
mheader("m2_h", 2, "DATES & DEADLINES", t_m2, t_shp - 0.05)
chip("m2_a", "Shipped after the latest date", 90, 170, t_shp, t_ucp - 0.05, "x", dark=True, size=44, w=760)
chip("m2_b", "Documents reach the bank late", 90, 280, ph("or the document"), t_ucp - 0.05, "x", dark=True, size=44, w=780)
stat("s_21", "21 DAYS", "AFTER SHIPMENT TO PRESENT DOCUMENTS", "unless the LC says otherwise", SRC_UCP, t_ucp, t_m3 - 0.05, ph("21"))
t_cert = ph("one certificate"); t_hold = ph("and your payment"); t_tips = ph("now here are")
mheader("m3_h", 3, "MISSING DOCS & SIGNATURES", t_m3, t_cert - 0.05)
for k, (lab, key) in enumerate((("Certificate of origin", "one certificate"), ("Inspection cert. not signed", "one inspection"), ("Chamber of commerce cert.", "one chambers"))):
    try: tk = ph(key, t_m3)
    except KeyError: tk = t_cert + k * 1.2
    chip(f"m3_c{k}", lab, 90, 150 + k * 100, tk, t_hold - 0.05, "x", dark=True, size=40, w=720)
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 170, 1010, 430), radius=26, fill=(255, 255, 255, 245))
d.text((110, 190), "PAYMENT", font=ANTON(110), fill=INK); boxword(d, 520, 190, "ON HOLD", ANTON(110), RED, WHITE)
d.text((110, 340), "…while the buyer has the goods", font=CAV(58), fill=RED)
add(t_hold, t_tips - 0.1, save(im, "m3_hold"))
# 6. tips of the day
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 150, W, 450), fill=RED)
s1 = "TIPS OF THE DAY"; d.text(((W - text_w(d, s1, ANTON(120))) // 2, 165), s1, font=ANTON(120), fill=WHITE)
s2 = "CHECK YOUR PAPERS"; f2 = wide(d, s2, 84, W - 120); d.text(((W - text_w(d, s2, f2)) // 2, 315), s2, font=f2, fill=INK)
add(t_tips - 0.1, t_tip1 - 0.05, save(im, "tips", sh=False), "slide")
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 100, W, 160), fill=RED)
d.text((70, 106), "TIPS OF THE DAY", font=INTERB(38), fill=WHITE)
add(t_tip1, t_back - 0.1, save(im, "tips_bar", sh=False), "fade")
def qcard(num, lines, sub, name, t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); h = 70 + len(lines) * 62 + (60 if sub else 0)
    d.rounded_rectangle((70, 190, 1010, 190 + h), radius=26, fill=(255, 255, 255, 245))
    d.ellipse((100, 215, 190, 305), fill=RED); d.text((128, 214), num, font=ANTON(70), fill=WHITE); y = 222
    for ln in lines: d.text((215, y), ln, font=INTER(46), fill=INK); y += 62
    if sub: d.text((215, y), sub, font=CAV(50), fill=RED)
    add(t0, t1, save(im, name))
qcard("1", ["Read the LC line by line", "and make a checklist"], "before you ship", "q1", t_tip1, t_tip2 - 0.05)
t_ten = ph("ten minutes")
qcard("2", ["Ask your bank to check", "your documents first"], "many banks do it for free", "q2", t_tip2, t_ten - 0.05)
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 190, 1010, 420), radius=26, fill=(255, 255, 255, 245))
d.text((110, 205), "10 MINUTES", font=ANTON(110), fill=(22, 130, 60)); d.text((110, 335), "of checking saves weeks of waiting", font=CAV(52), fill=RED)
add(t_ten, t_back - 0.1, save(im, "q_ten"))
# 7. back to the cashew exporter
t_moves = ph("the money moves"); t_rem = ph("so remember")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((90, 110, 990, 300), radius=26, fill=(255, 255, 255, 245))
d.text((130, 125), "EXPORTER", font=INTERB(30), fill=(120, 120, 120)); d.text((130, 162), "Côte d'Ivoire", font=INTER(58), fill=INK)
d.text((640, 125), "BUYER", font=INTERB(30), fill=(120, 120, 120)); d.text((640, 162), "Egypt", font=INTER(58), fill=INK)
d.text((130, 232), "cashew", font=CAV(56), fill=RED)
add(t_back, t_moves - 0.05, save(im, "rt"))
for k, (lab, key) in enumerate([("Reads the LC first", "this time"), ("Every name & date matches", "he matches"), ("Bank checks the documents", "his bank checks"), ("Paid on time", "the documents are clean")]):
    try:
        im = canvas(); d = ImageDraw.Draw(im); y = 318 + k * 64
        d.rounded_rectangle((110, y, 110 + text_w(d, lab, INTER(36)) + 60, y + 56), radius=28, fill=GREEN); d.text((140, y + 6), lab, font=INTER(36), fill=WHITE)
        add(ph(key, t_back), t_moves - 0.05, save(im, f"rt_{k}"))
    except KeyError as e: print("skip", e)
im = canvas(); d = ImageDraw.Draw(im); f_ = wide(d, "THE MONEY MOVES", 170, W - 80); s_ = "THE MONEY MOVES"
d.text(((W - text_w(d, s_, f_)) // 2, 180), s_, font=f_, fill=(60, 200, 110)); add(t_moves, t_rem - 0.05, save(im, "moves"))
# 8. close
t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "YOU ARE PAID FOR", font=ANTON(100), fill=WHITE)
boxword(d, 96, 260, "PAPER", ANTON(130), RED, WHITE); d.text((470, 290), "not for goods", font=CAV(80), fill=CREAM)
add(t_rem, t_next - 0.05, save(im, "c_close"))

# end card (red), 3.2 s
ENDD = 3.2
im = Image.new("RGB", (W, H), RED); d = ImageDraw.Draw(im)
label(d, "TRADE TALKS · AFRICA'S FINANCE", 560, fill=CREAM, size=40)
for i, s in enumerate(["NEXT EPISODE:", "HOW TO BECOME", "BANKABLE"]):
    f = wide(d, s, 150 if i else 90, W - 100); d.text(((W - text_w(d, s, f)) // 2, 640 + (0 if i == 0 else 120 + (i - 1) * 175)), s, font=f, fill=WHITE)
d.rounded_rectangle((300, 1260, 780, 1380), radius=60, fill=WHITE); s = "Follow"; f = INTER(64); d.text(((W - text_w(d, s, f)) // 2, 1278), s, font=f, fill=RED)
label(d, "Kenneth Togbo", 1430, fill=WHITE, size=44)
d.text(((W - text_w(d, "for the full Trade Series", CAV(64))) // 2, 1495), "for the full Trade Series", font=CAV(64), fill=CREAM)
END_PNG = os.path.join(G, "endcard.png"); im.save(END_PNG)
EPKEY = {"paid", "why", "date", "documents", "document", "paper", "rule", "refused", "discrepancy", "delay", "fee", "21", "days", "missing",
         "hold", "checklist", "free", "clean", "moves", "65", "80%", "mistake", "killer"}
EPDROPS = [(T_DIE - 0.05, t_bec - 0.1)]
EPRISERS = [(t_m1, 1.4), (t_m2, 1.4), (t_m3, 1.4)]
EPCUE = {"h_goods": "tick", "h_buyer": "tick", "h_notpaid": "stamp", "fx_redflash": "nope", "h_why": "boom", "h_date": "pop",
         "g05_welcome": "whoosh", "r_ep3": "pop", "t_title": "boom", "t_title2": "stamp", "r_tag": "whoosh", "r_card": "pop", "r_sees": "click",
         "r_route": "whoosh", "r_ok": "tick", "r_no": "stamp", "s_ref": "whoosh", "s_ref_n": "boom", "m_3": "boom",
         "m1_h": "whoosh", "m1_a": "pop", "m1_disc": "stamp", "m1_c0": "click", "m1_c1": "click", "m1_c2": "click",
         "m2_h": "whoosh", "m2_a": "click", "m2_b": "click", "s_21": "whoosh", "s_21_n": "boom",
         "m3_h": "whoosh", "m3_c0": "click", "m3_c1": "click", "m3_c2": "click", "m3_hold": "stamp",
         "tips": "boom", "tips_bar": "click", "q1": "pop", "q2": "pop", "q_ten": "pop",
         "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick", "rt_3": "tick", "moves": "boom", "c_close": "stamp"}
EPROLL = {"t_title", "tips", "m_3"}
for t_, n_ in ((t_wel, "w0"), (t_rule, "w1"), (t_m1, "w2"), (t_m2, "w3"), (t_m3, "w4"), (t_tips, "w5"), (t_back, "w6"), (t_rem, "w7")): trans(t_, n_)
