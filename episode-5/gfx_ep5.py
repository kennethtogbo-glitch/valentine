# Episode 5 – How to become bankable
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
SRC_ADB = "Source: Asian Development Bank, Trade Finance Gaps Survey (2026)"
SRC_IFC = "Source: IFC, MSME Finance Gap (2018)"
series()
# 1. hook
T_DIE = ph("no"); t_but = ph("but did you"); t_most = ph("most of the time"); t_alone = ph("and you are not alone"); t_wel = ph("welcome back")
stamp("h_no", "BANK SAID NO", T_DIE, t_but - 0.05)
add(t_but, t_most - 0.05, giant("WHY?", "h_why", WHITE, 170))
im = canvas(); d = ImageDraw.Draw(im)
pill(im, 90, 170, 420, 96, "Your product", "x", dark=True, size=44)
pill(im, 560, 170, 400, 96, "Your file", "tick", size=44, markcol=RED)
d.text((96, 290), "the real reason", font=CAV(60), fill=WHITE)
add(t_most, t_alone - 0.05, save(im, "h_file"))
stat("s_41", "41%", "OF SME TRADE FINANCE REQUESTS", "are rejected, worldwide", SRC_ADB, t_alone, t_wel - 0.05, ph("41%"))
# 2. welcome + recap + title
t_last = ph("in the last"); t_today = ph("today")
welcome(t_wel, t_last - 0.02)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 4 RECAP", font=INTERB(34), fill=CREAM)
d.text((90, 190), "DOCUMENTS", font=ANTON(120), fill=WHITE); d.text((96, 340), "the silent deal killer", font=CAV(60), fill=GOLD)
add(t_last, t_today - 0.05, save(im, "r_ep4"))
t_acc = ph("according")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "HOW TO BECOME", font=ANTON(130), fill=WHITE)
boxword(d, 96, 285, "BANKABLE", ANTON(150), WHITE, RED)
add(t_today, t_acc - 1.2, save(im, "t_title"))
t_what = ph("what does your bank")
stat("s_half", "51%", "OF FORMAL SMALL BUSINESSES, SUB-SAHARAN AFRICA", "need more finance than they can get", SRC_IFC, t_acc - 1.1, t_what - 0.05, ph("about half"))
# 3. framework
t_let = ph("let me give"); t_q1 = ph("question one")
im = canvas(); d = ImageDraw.Draw(im); f = wide(d, "WHAT DOES YOUR BANK", 120, W - 180)
d.text((90, 130), "WHAT DOES YOUR BANK", font=f, fill=WHITE); d.text((90, 270), "REALLY LOOK AT?", font=f, fill=GOLD)
add(t_what, t_let - 0.05, save(im, "fw_q"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 120), "3 QUESTIONS", font=ANTON(130), fill=WHITE); d.text((96, 270), "every banker asks", font=CAV(64), fill=GOLD)
add(t_let, t_q1 - 0.05, save(im, "fw_3"))
# Q1 who are you
t_must = ph("the bank must know"); t_if = ph("if your business money"); t_q2 = ph("question two")
nheader("q1_h", "QUESTION", 1, "WHO ARE YOU?", t_q1, t_must - 0.05, size=140)
for k, (lab, key) in enumerate((("Shareholding structure", "organizational"), ("Registration papers", "registration"), ("The owners", "the owners"), ("Account in the company's name", "the business bank"))):
    try: tk = ph(key, t_q1)
    except KeyError: tk = t_must + 1 + k
    chip(f"q1_c{k}", lab, 90, 120 + k * 96, tk, t_if - 0.05, "tick", size=40, w=text_w(ImageDraw.Draw(canvas()), lab, INTER(40)) + 130)
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 170, 1010, 440), radius=26, fill=(255, 255, 255, 245))
d.text((110, 190), "Business money", font=INTER(52), fill=INK); d.text((110, 255), "+ personal money", font=INTER(52), fill=INK)
boxword(d, 110, 335, "MIXED", ANTON(70), RED, WHITE); d.text((340, 350), "= the bank can't see you", font=CAV(52), fill=RED)
add(t_if, t_q2 - 0.05, save(im, "q1_mix"))
# Q2 can you pay us back
t_looks = ph("the bank looks"); t_q3 = ph("question three"); t_wants = ph("it wants to see"); t_nor = ph("no record"); t_app = ph("even a simple")
nheader("q2_h", "QUESTION", 2, "CAN YOU PAY US BACK?", t_q2, t_looks - 0.05, size=110)
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 440), radius=26, fill=(255, 255, 255, 245))
d.text((110, 168), "CASH FLOW", font=ANTON(100), fill=INK)
d.text((110, 300), "↑ Money in", font=INTER(48), fill=(22, 130, 60)); d.text((520, 300), "↓ Money out", font=INTER(48), fill=RED)
d.text((110, 370), "month after month", font=CAV(52), fill=RED)
add(t_looks, t_wants - 0.05, save(im, "q2_cf"))
for k, (lab, key) in enumerate((("Sales records", "sales"), ("Financial statements", "financial"), ("Invoices & receivables", "invoices"))):
    try: tk = ph(key, t_wants)
    except KeyError: tk = t_wants + 0.4 + k * 0.8
    chip(f"q2_c{k}", lab, 90, 150 + k * 100, tk, t_nor - 0.05, "tick", size=42, w=text_w(ImageDraw.Draw(canvas()), lab, INTER(42)) + 130)
im = canvas(); d = ImageDraw.Draw(im); f = ANTON(96)
for k, (a_, b_) in enumerate((("NO RECORD", "NO HISTORY"), ("NO HISTORY", "MORE RISK"))):
    y = 150 + k * 140; d.text((90, y), a_, font=f, fill=WHITE); d.text((90 + text_w(d, a_, f) + 30, y), "=", font=f, fill=GOLD)
    d.text((90 + text_w(d, a_ + " = ", f) + 10, y), b_, font=f, fill=(235, 80, 60) if k else WHITE)
add(t_nor, t_app - 0.05, save(im, "q2_risk"))
card("q2_app", ["A simple accounting app", "on your phone"], t_app, t_q3 - 0.05, 190, 52, "better than nothing")
# Q3 what if something goes wrong
t_coll = ph("that is where collateral"); t_notonly = ph("but collateral"); t_can = ph("it can be"); t_rem = ph("remember", t_q3); t_tips = ph("now here are")
nheader("q3_h", "QUESTION", 3, "WHAT IF IT GOES WRONG?", t_q3, t_coll - 0.05, size=110)
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 90, 170, "COLLATERAL", ANTON(130), WHITE, RED); add(t_coll, t_notonly - 0.05, save(im, "q3_coll"))
chip("q3_land", "Not only land or buildings", 90, 200, t_notonly, t_can - 0.05, "x", dark=True, size=46, w=760)
for k, (lab, key, x, y) in enumerate((("Confirmed order", "a confirmed order", 70, 130), ("Letter of credit", "a letter of credit", 540, 130), ("Insurance policy", "an insurance", 70, 240), ("Guarantee", "a guarantee", 540, 240))):
    try: tk = ph(key, t_can)
    except KeyError: tk = t_can + k * 1.0
    chip(f"q3_c{k}", lab, x, y, tk, t_rem - 0.05, "tick", size=40, w=440)
im = canvas(); d = ImageDraw.Draw(im); d.text((96, 350), "= less risk for the bank", font=CAV(60), fill=GOLD)
add(ph("reduce"), t_rem - 0.05, save(im, "q3_less"))
card("q3_dfi", ["DFI guarantees", "from Episode 3"], t_rem, t_tips - 0.1, 190, 56, "this is exactly where they help")
# tips
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back"); t_hist = ph("your repayment history")
tips_intro(t_tips, t_tip1, "BECOME BANKABLE")
tips_bar(t_tip1, t_back - 0.1)
qcard("1", ["Open a separate business", "account. Run all sales", "through it."], "don't mix business & personal", "tp1", t_tip1, t_tip2 - 0.05)
qcard("2", ["Start small: a small facility,", "repay on time, then grow."], None, "tp2", t_tip2, t_back - 0.1)
im = canvas(); d = ImageDraw.Draw(im); d.text((215, 390), "repayment history = your best reference", font=CAV(50), fill=GOLD)
add(t_hist, t_back - 0.1, save(im, "tp2_sub"))
# back to the exporter
t_last2 = ph("last year"); t_this = ph("this year"); t_yes = ph("says yes", t_back); t_same = ph("same exporter"); t_moves = ph("the deal moves"); t_rem2 = ph("so remember")
route("rt", ("EXPORTER", "Côte d'Ivoire"), None, ("LAST YEAR", "NO"), (235, 80, 60), t_back, t_this - 0.05, "cashew")
chip("rt_no", "No records · no history", 110, 330, t_last2 + 0.8, t_this - 0.05, "x", dark=True, size=40, w=640)
route("rt2", ("EXPORTER", "Côte d'Ivoire"), None, ("THIS YEAR", "YES"), (22, 130, 60), t_this, t_same - 0.05, "cashew")
greens("rt", [("Business account", "this year"), ("Financial statements", "he has"), ("Confirmed order + LC", "a confirmed order")], t_this, t_same - 0.05)
bigline("yes", "THE BANK SAYS YES", t_yes, t_same - 0.05)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("SAME BANK", WHITE), ("BETTER FILE", GOLD))):
    d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(t_same, t_moves - 0.05, save(im, "same"))
bigline("moves", "THE DEAL MOVES", t_moves, t_rem2 - 0.05)
# close
t_they = ph("they finance clear"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "BANKS DON'T FINANCE", font=wide(d, "BANKS DON'T FINANCE", 100, W - 180), fill=WHITE)
d.text((96, 250), "good intentions", font=CAV(80), fill=CREAM); add(t_rem2, t_next - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 360), "THEY FINANCE", font=ANTON(80), fill=WHITE)
boxword(d, 520, 350, "CLEAR INFO", ANTON(90), WHITE, RED); add(t_they, t_next - 0.05, save(im, "c_b"))
endcard(["NEXT EPISODE:", "GETTING PAID", "ACROSS BORDERS"])
EPKEY = {"no", "why", "file", "41%", "bankable", "half", "who", "back", "wrong", "collateral", "mixed", "risk", "history", "yes", "moves", "intentions", "information", "guarantee"}
EPDROPS = [(T_DIE - 0.05, t_most - 0.1)]
EPRISERS = [(t_q1, 1.4), (t_q2, 1.4), (t_q3, 1.4)]
EPCUE = {"h_no": "stamp", "fx_redflash": "nope", "h_why": "boom", "h_file": "pop", "s_41": "whoosh", "s_41_n": "boom", "g05_welcome": "whoosh",
         "r_ep4": "pop", "t_title": "boom", "s_half": "whoosh", "s_half_n": "boom", "fw_q": "whoosh", "fw_3": "boom",
         "q1_h": "whoosh", "q1_c0": "tick", "q1_c1": "tick", "q1_c2": "tick", "q1_c3": "tick", "q1_mix": "stamp",
         "q2_h": "whoosh", "q2_cf": "pop", "q2_c0": "tick", "q2_c1": "tick", "q2_c2": "tick", "q2_risk": "stamp", "q2_app": "pop",
         "q3_h": "whoosh", "q3_coll": "stamp", "q3_land": "click", "q3_c0": "tick", "q3_c1": "tick", "q3_c2": "tick", "q3_c3": "tick", "q3_less": "click", "q3_dfi": "pop",
         "tips": "boom", "tips_bar": "click", "tp1": "pop", "tp2": "pop", "tp2_sub": "click",
         "rt": "whoosh", "rt_no": "stamp", "rt2": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick", "yes": "boom", "same": "pop", "moves": "boom",
         "c_a": "whoosh", "c_b": "stamp"}
EPROLL = {"t_title", "tips", "fw_3", "yes"}
for t_, n_ in ((t_wel, "w0"), (t_what, "w1"), (t_q1, "w2"), (t_q2, "w3"), (t_q3, "w4"), (t_tips, "w5"), (t_back, "w6"), (t_rem2, "w7")): trans(t_, n_)
