# Episode 9 – The AfCFTA: how small exporters can use it
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
SRC_UN = "Source: UNCTAD"
SRC_WB = "Source: World Bank, The African Continental Free Trade Area (2020)"
SRC_UN24 = "Source: UNCTAD, Economic Development in Africa Report 2024"
series()
# 1. hook
t_most = ph("most of the small"); t_right = ph("it is right"); t_wel = ph("welcome back")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 120), "54 COUNTRIES", font=ANTON(150), fill=WHITE); d.text((96, 300), "one free trade area", font=CAV(72), fill=GOLD)
add(0.05, t_most - 0.05, save(im, "h_54"))
card("h_most", ["Most small exporters", "have never used it"], t_most, t_right - 0.05, 170, 50)
T_DIE = ph("never") + 0.3
stamp("h_never", "NEVER USED", T_DIE, t_right - 0.05, 400, 80)
add(t_right, t_wel - 0.05, giant("RIGHT HERE IN AFRICA", "h_right", WHITE, 150))
# 2. welcome, recap, title
t_last = ph("in the last"); t_today = ph("today"); t_how = ph("and how a small"); t_first = ph("first")
welcome(t_wel, t_last - 0.02)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 8 RECAP", font=INTERB(34), fill=CREAM)
d.text((90, 190), "TRADE CREDIT INSURANCE", font=wide(d, "TRADE CREDIT INSURANCE", 110, W - 180), fill=WHITE); d.text((96, 330), "if your buyer never pays", font=CAV(60), fill=GOLD)
add(t_last, t_today - 0.05, save(im, "r_ep8"))
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 90, 130, "THE AfCFTA", ANTON(140), WHITE, RED)
d.text((96, 330), "African Continental Free Trade Area", font=CAV(58), fill=CREAM)
add(t_today, t_how - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "HOW SMALL EXPORTERS", font=wide(d, "HOW SMALL EXPORTERS", 120, W - 180), fill=WHITE); d.text((90, 270), "CAN USE IT", font=ANTON(120), fill=GOLD)
add(t_how, t_first - 0.05, save(im, "t_title2"))
# 3. why it matters
t_acc = ph("according to"); t_wb = ph("and the world bank"); t_but = ph("but today"); t_so = ph("so how do")
tag("m_tag", "WHY IT MATTERS", t_first, t_acc - 0.05)
stat("s_34", "$3.4tn", "THE AfCFTA MARKET", "54 countries, one market", SRC_UN, t_acc, t_wb - 0.05, ph("trillion") - 0.4)
stat("s_450", "$450bn", "MORE INCOME FOR AFRICA BY 2035", "+ 30 million people out of extreme poverty", SRC_WB, t_wb, t_but - 0.05, ph("$450") if "450" in NW else ph("could raise"), None, None)
stat("s_16", "~16%", "TRADE BETWEEN AFRICAN COUNTRIES", "share of Africa's total trade, still low", SRC_UN24, t_but, t_so - 0.05, ph("16%") if "16%" in NW else t_but + 1.0)
# 4. three steps
t_s1 = ph("step one"); t_find = ph("find your"); t_s2 = ph("step two"); t_rules = ph("that is called"); t_s3 = ph("step three"); t_lc = ph("letters"); t_theory = ph("a free trade area without"); t_tips = ph("now here are")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "HOW TO USE IT", font=ANTON(120), fill=WHITE); d.text((96, 280), "in 3 steps", font=CAV(64), fill=GOLD)
add(t_so, t_s1 - 0.05, save(im, "hw"))
nheader("st1", "STEP", 1, "CHECK YOUR TARIFF", t_s1, t_find - 0.05, "tariffs fall step by step", 120)
card("st1b", ["Find your product code", "Check the new tariff in your", "buyer's country"], t_find, t_s2 - 0.05, 170, 46)
nheader("st2", "STEP", 2, "PROVE THE ORIGIN", t_s2, t_rules - 0.05, "made in Africa, really", 120)
card("st2b", ["RULES OF ORIGIN", "AfCFTA certificate of origin:", "customs or Chamber of Commerce"], t_rules, t_s3 - 0.05, 170, 46)
nheader("st3", "STEP", 3, "FINANCE THE DEAL", t_s3, t_lc - 0.05, "where this whole series comes together", 120)
def series_list(name, n, t0, t1):
    im = canvas(); d = ImageDraw.Draw(im)
    items = ["Letters of credit", "Pre-shipment finance", "Clean documents", "Factoring", "Credit insurance"]
    y = 120
    for k, a in enumerate(items[:n]):
        d.rounded_rectangle((70, y, 760, y + 76), radius=18, fill=(255, 255, 255, 245)); d.text((100, y + 12), a, font=INTER(42), fill=INK)
        d.text((660, y + 4), f"EP{[2, 2, 4, 7, 8][k]}", font=ANTON(52), fill=RED); y += 88
    add(t0, t1, save(im, name), "slide" if n == 1 else None)
marks = [t_lc, ph("pre-shipment"), ph("clean"), ph("factoring", t_lc), ph("credit insurance", t_lc)]
for k in range(5): series_list(f"sl{k + 1}", k + 1, marks[k], (marks[k + 1] if k < 4 else t_theory) - 0.05)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "FREE TRADE WITHOUT FINANCE", font=wide(d, "FREE TRADE WITHOUT FINANCE", 110, W - 180), fill=WHITE)
boxword(d, 96, 270, "= JUST THEORY", ANTON(110), WHITE, RED)
add(t_theory, t_tips - 0.05, save(im, "theory"))
# 5. tips
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back")
tips_intro(t_tips, t_tip1, "ASK THE RIGHT PEOPLE")
tips_bar(t_tip1, t_back - 0.1)
qcard("1", ["Ask customs or your trade ministry:", "\"Is my country trading under the", "AfCFTA? For which products?\""], None, "tp1", t_tip1, t_tip2 - 0.05, 42)
qcard("2", ["Ask your bank: \"Do you finance", "intra-African trade? Can I pay or", "get paid in local currency?\""], None, "tp2", t_tip2, t_back - 0.1, 42)
# 6. back to the exporter
t_used = ph("he used to"); t_sells = ph("he sells"); t_same = ph("same exporter"); t_moves = ph("the deal moves"); t_rm = ph("so remember")
route("rt0", ("EXPORTER", "Côte d'Ivoire"), None, ("BEFORE: SOLD TO", "Abroad"), None, t_back, t_used - 0.05, "raw cashew")
card("rt_now", ["Before: raw cashew outside Africa", "Now: part processed locally"], t_used, t_sells - 0.05, 170, 46, "more value made at home")
route("rt", ("EXPORTER", "Côte d'Ivoire"), None, ("BUYER", "Ghana"), None, t_sells, t_same - 0.05, "processed cashew · AfCFTA")
greens("rt", [("AfCFTA certificate of origin", "he gets"), ("Buyer pays a lower tariff", "the buyer pays"), ("Bank finances · paid in local currency", "his bank")], t_sells, t_same - 0.05)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("NEW MARKET", WHITE), ("MORE VALUE IN AFRICA", GOLD))):
    d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(t_same, t_moves - 0.05, save(im, "same"))
bigline("moves", "THE DEAL MOVES", t_moves, t_rm - 0.05)
# 7. close
t_tf = ph("trade finance helps"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "THE AfCFTA OPENS THE DOOR", font=wide(d, "THE AfCFTA OPENS THE DOOR", 110, W - 180), fill=WHITE)
add(t_rm, t_next - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); d.text((96, 260), "trade finance helps you walk through it", font=CAV(64), fill=GOLD)
add(t_tf, t_next - 0.05, save(im, "c_b"))
endcard(["SEASON FINALE:", "YOUR TRADE FINANCE", "CHECKLIST"])
EPKEY = {"54", "never", "africa", "trillion", "$450", "billion", "16%", "tariff", "origin", "finance", "theory", "moves", "door"}
EPDROPS = [(T_DIE - 0.05, t_wel - 0.1)]
EPRISERS = [(t_s1, 1.2), (t_s2, 1.2), (t_s3, 1.2)]
EPCUE = {"h_54": "boom", "h_most": "pop", "h_never": "stamp", "fx_redflash": "nope", "h_right": "boom", "g05_welcome": "whoosh", "r_ep8": "pop",
         "t_title": "stamp", "t_title2": "boom", "m_tag": "whoosh", "s_34": "whoosh", "s_34_n": "boom", "s_34_s": "click", "s_450": "whoosh", "s_450_n": "boom", "s_450_s": "click",
         "s_16": "whoosh", "s_16_n": "boom", "s_16_s": "click", "hw": "boom", "st1": "whoosh", "st1b": "pop", "st2": "whoosh", "st2b": "pop", "st3": "whoosh",
         "sl1": "tick", "sl2": "tick", "sl3": "tick", "sl4": "tick", "sl5": "tick", "theory": "stamp", "tips": "boom", "tips_bar": "click", "tp1": "pop", "tp2": "pop",
         "rt0": "whoosh", "rt_now": "pop", "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick", "same": "pop", "moves": "boom", "c_a": "whoosh", "c_b": "click"}
EPROLL = {"t_title", "tips", "hw"}
for t_, n_ in ((t_wel, "w0"), (t_first, "w1"), (t_so, "w2"), (t_theory, "w3"), (t_tips, "w4"), (t_back, "w5"), (t_rm, "w6")): trans(t_, n_)
