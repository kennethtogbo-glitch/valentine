# Episode 6 – Getting paid across borders
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
SRC_IMF = "Source: IMF, Finance & Development, Sept 2022 (estimate)"
SRC_UNC = "Source: UNCTAD, Economic Development in Africa Report 2024"
series()
# 1. hook: Côte d'Ivoire -> New York/Paris -> Ghana
t_two = ph("two neighbors"); t_but = ph("but the payment"); t_why = ph("why"); t_wel = ph("welcome back")
def path(name, via, t0, t1, detour=True):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 140, 1010, 445), radius=26, fill=(255, 255, 255, 245))
    d.text((110, 165), "Côte d'Ivoire", font=INTER(48), fill=INK); d.text((700, 165), "Ghana", font=INTER(48), fill=INK)
    d.text((110, 225), "seller", font=CAV(44), fill=RED); d.text((700, 225), "buyer", font=CAV(44), fill=RED)
    if detour:
        d.line((300, 290, 540, 380), fill=RED, width=8); d.line((540, 380, 760, 290), fill=RED, width=8)
        d.polygon([(760, 290), (722, 296), (742, 322)], fill=RED)
        d.rounded_rectangle((360, 350, 740, 425), radius=20, fill=INK); d.text((385, 362), via, font=INTER(40), fill=WHITE)
    else:
        d.line((420, 200, 660, 200), fill=GREEN, width=10); d.polygon([(660, 180), (700, 200), (660, 220)], fill=GREEN)
        d.text((110, 330), via, font=INTER(42), fill=GREEN)
    add(t0, t1, save(im, name))
path("h_direct", "Neighbours · 2 African currencies", ph("an exporter"), t_but - 0.05, detour=False)
path("h_detour", "New York / Paris", t_but, t_why - 0.05)
T_DIE = ph("first", t_but)
stamp("h_stamp", "DETOUR", T_DIE, t_why - 0.05, 438, 76)
add(t_why, t_wel - 0.05, giant("WHY?", "h_why", WHITE, 170))
# 2. welcome + recap + title
t_last = ph("in the last"); t_today = ph("today"); t_prob = ph("here is the problem")
welcome(t_wel, t_last - 0.02)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 5 RECAP", font=INTERB(34), fill=CREAM)
boxword(d, 90, 190, "BANKABLE", ANTON(120), WHITE, RED); d.text((96, 360), "a better file", font=CAV(60), fill=GOLD)
add(t_last, t_today - 0.05, save(im, "r_ep5"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 120), "GETTING PAID", font=ANTON(130), fill=WHITE)
d.text((90, 260), "ACROSS", font=ANTON(130), fill=WHITE); boxword(d, 470, 260, "BORDERS", ANTON(130), WHITE, RED)
add(t_today, ph("and why currency") - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 150), "+ WHY CURRENCY", font=ANTON(110), fill=WHITE); d.text((90, 280), "SLOWS TRADE DOWN", font=ANTON(110), fill=GOLD)
add(ph("and why currency"), t_prob - 0.05, save(im, "t_title2"))
# 3. the problem
t_many = ph("many african"); t_so = ph("so the money"); t_twoc = ph("two conversions"); t_imf = ph("according to the imf")
tag("p_tag", "THE PROBLEM", t_prob, t_many - 0.05)
chip("p_x", "No direct exchange between currencies", 90, 180, t_many, t_so - 0.05, "x", dark=True, size=40, w=900)
im = canvas(); d = ImageDraw.Draw(im)
for k, (lab, x, col) in enumerate((("CFA", 70, WHITE), ("$ / €", 400, GOLD), ("CEDI", 760, WHITE))):
    d.rounded_rectangle((x, 180, x + 250, 290), radius=24, fill=INK if k != 1 else RED); d.text((x + 125 - text_w(d, lab, ANTON(70)) // 2, 190), lab, font=ANTON(70), fill=col)
for x in (330, 660): d.polygon([(x, 215), (x + 50, 235), (x, 255)], fill=WHITE)
d.text((96, 310), "via a bank abroad", font=CAV(60), fill=WHITE)
add(t_so, t_twoc - 0.05, save(im, "p_flow"))
im = canvas(); d = ImageDraw.Draw(im)
for k, s in enumerate(("2 CONVERSIONS", "2 FEES", "DAYS OF WAITING")):
    d.text((90, 130 + k * 115), s, font=ANTON(100), fill=(235, 80, 60) if k == 2 else WHITE)
add(t_twoc, t_imf - 0.05, save(im, "p_cost"))
t_one = ph("and it is one"); t_slow = ph("so what slows")
stat("s_5bn", "$5bn", "COST TO AFRICA OF CURRENCY CONVERSION", "every year (estimate)", SRC_IMF, t_imf, t_one - 0.05, ph("5", t_imf) if True else None)
stat("s_15", "~15%", "TRADE BETWEEN AFRICAN COUNTRIES", "of Africa's total trade", SRC_UNC, t_one, t_slow - 0.05, ph("15%"))
# 4. three things
t_d = ph("dollar shortages"); t_cb = ph("correspondent banks"); t_fx = ph("currency risk")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "3 THINGS", font=ANTON(130), fill=WHITE); d.text((96, 290), "slow the payment down", font=CAV(64), fill=GOLD)
add(t_slow, t_d - 0.6, save(im, "th3"))
t_when = ph("when a country"); t_afdb = ph("the african development")
nheader("d_h", "NO.", 1, "DOLLAR SHORTAGES", t_d - 0.5, t_when - 0.05)
chip("d_a", "Not enough $: importers pay late", 90, 200, t_when, t_afdb - 0.05, "x", dark=True, size=42, w=880)
card("d_afdb", ["FX shortages = the main", "obstacle for trade finance", "in Africa"], t_afdb, t_cb - 0.55, 150, 48)
im = canvas(); source(im, SRC_AFDB, 420); add(t_afdb, t_cb - 0.55, save(im, "d_src", sh=False))
t_every = ph("every", t_cb)
nheader("c_h", "NO.", 2, "CORRESPONDENT BANKS", t_cb - 0.5, t_every - 0.05)
im = canvas(); d = ImageDraw.Draw(im)
for k in range(4):
    x = 80 + k * 245; d.rounded_rectangle((x, 180, x + 190, 280), radius=20, fill=WHITE if k in (0, 3) else INK)
    d.text((x + 30, 205), ("Your bank", "Bank 2", "Bank 3", "Buyer's")[k], font=INTER(34), fill=INK if k in (0, 3) else WHITE)
    if k < 3: d.polygon([(x + 198, 215), (x + 236, 230), (x + 198, 245)], fill=WHITE)
for k, s in enumerate(("+ fee", "+ delay", "+ check")): d.text((100 + k * 300, 300), s, font=CAV(60), fill=GOLD)
add(t_every, t_fx - 0.55, save(im, "c_chain"))
t_if = ph("if you sign"); t_prof = ph("your profit"); t_who = ph("so who is fixing")
nheader("f_h", "NO.", 3, "CURRENCY RISK", t_fx - 0.5, t_if - 0.05)
card("f_a", ["Sign in $ today", "get paid in 90 days"], t_if, t_prof - 0.05, 170, 52, "the rate can move against you")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 150), "PROFIT", font=ANTON(130), fill=WHITE); boxword(d, 500, 150, "GONE", ANTON(130), RED, WHITE)
d.text((96, 320), "before the money arrives", font=CAV(60), fill=CREAM); add(t_prof, t_who - 0.05, save(im, "f_gone"))
# 5. who is fixing this
t_pay = ph("payment systems"); t_fin = ph("and fintechs"); t_tips = ph("now here are")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 150), "WHO IS FIXING THIS?", font=wide(d, "WHO IS FIXING THIS?", 120, W - 180), fill=WHITE)
add(t_who, t_pay - 0.05, save(im, "fix_q"))
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 140, 1010, 440), radius=26, fill=(255, 255, 255, 245))
d.text((110, 150), "PAPSS", font=ANTON(120), fill=(22, 130, 60))
d.text((110, 300), "Pan-African Payment and", font=INTER(40), fill=INK); d.text((110, 350), "Settlement System", font=INTER(40), fill=INK)
d.text((560, 190), "local currency", font=CAV(56), fill=RED); d.text((560, 245), "no bank abroad", font=CAV(56), fill=RED)
add(t_pay, t_fin - 0.05, save(im, "fix_papss"))
chip("fix_ft", "Fintechs: faster, cheaper payments", 90, 200, t_fin, t_tips - 0.1, "tick", size=40, w=860)
# 6. tips
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back")
tips_intro(t_tips, t_tip1, "ASK YOUR BANK")
tips_bar(t_tip1, t_back - 0.1)
qcard("1", ["\"Can I pay or get paid in", "local currency, through", "PAPSS or a regional system?\""], None, "tp1", t_tip1, t_tip2 - 0.05, 42)
qcard("2", ["Contract in $ or €?", "Ask about a forward contract"], "fix the exchange rate today", "tp2", t_tip2, t_back - 0.1)
# 7. back to the exporter
t_moves = ph("the money moves"); t_rem = ph("so remember")
path("rt", "Settled directly, local currencies", t_back, ph("and for his") - 0.05, detour=False)
greens("rt", [("No detour via another continent", "no detour"), ("Egypt ($): rate fixed before shipping", "and for his")], t_back, ph("same exporter") - 0.05, 470)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("FASTER PAYMENT", WHITE), ("FEWER FEES", GOLD))):
    d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(ph("same exporter"), t_moves - 0.05, save(im, "same"))
bigline("moves", "THE MONEY MOVES", t_moves, t_rem - 0.05)
# 8. close
t_well = ph("getting paid well"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "GETTING PAID", font=ANTON(110), fill=WHITE); d.text((96, 255), "is not the end of the deal", font=CAV(64), fill=CREAM)
add(t_rem, t_next - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 90, 350, "GETTING PAID WELL IS", ANTON(80), WHITE, RED)
add(t_well, t_next - 0.05, save(im, "c_b"))
endcard(["NEXT EPISODE:", "GET PAID EARLY:", "FACTORING"])
EPKEY = {"why", "first", "problem", "conversions", "fees", "waiting", "dollar", "shortages", "correspondent", "risk", "profit", "papss", "fintechs", "local", "moves", "well", "15%", "5"}
EPDROPS = [(T_DIE - 0.05, t_wel - 0.1)]
EPRISERS = [(t_d - 0.5, 1.4), (t_cb - 0.5, 1.4), (t_fx - 0.5, 1.4)]
EPCUE = {"h_direct": "pop", "h_detour": "whoosh", "h_stamp": "stamp", "fx_redflash": "nope", "h_why": "boom", "g05_welcome": "whoosh", "r_ep5": "pop",
         "t_title": "boom", "t_title2": "pop", "p_tag": "whoosh", "p_x": "stamp", "p_flow": "pop", "p_cost": "stamp", "s_5bn": "whoosh", "s_5bn_n": "boom",
         "s_15": "whoosh", "s_15_n": "boom", "th3": "boom", "d_h": "whoosh", "d_a": "click", "d_afdb": "pop", "c_h": "whoosh", "c_chain": "pop",
         "f_h": "whoosh", "f_a": "pop", "f_gone": "stamp", "fix_q": "whoosh", "fix_papss": "boom", "fix_ft": "tick", "tips": "boom", "tips_bar": "click",
         "tp1": "pop", "tp2": "pop", "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "same": "pop", "moves": "boom", "c_a": "whoosh", "c_b": "stamp"}
EPROLL = {"t_title", "tips", "th3", "fix_papss"}
for t_, n_ in ((t_wel, "w0"), (t_prob, "w1"), (t_slow, "w2"), (t_d - 0.5, "w3"), (t_cb - 0.5, "w4"), (t_fx - 0.5, "w5"), (t_who, "w6"), (t_tips, "w7"), (t_back, "w8"), (t_rem, "w9")): trans(t_, n_)
