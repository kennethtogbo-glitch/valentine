# Episode 8 – What if your buyer never pays? Trade credit insurance
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
SRC_BU = "Source: Berne Union (export credit & investment insurers), H1 2022 data"
series()
# 1. hook
t_sil = ph("silence"); t_nopay = ph("your buyer does not pay"); t_what = ph("what now"); t_wel = ph("welcome back")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 400), radius=26, fill=(255, 255, 255, 245))
d.text((110, 175), "Goods shipped", font=INTER(50), fill=INK); d.text((110, 250), "Invoice sent", font=INTER(50), fill=INK)
d.text((560, 200), "DAY 1", font=ANTON(110), fill=(22, 130, 60))
add(0.05, t_sil - 0.05, save(im, "h_ship"))
add(t_sil, t_nopay - 0.05, giant("…SILENCE", "h_sil", WHITE, 170))
T_DIE = t_nopay + 0.4
stamp("h_unpaid", "NOT PAID", T_DIE, t_what - 0.05, 300, 120)
add(t_what, t_wel - 0.05, giant("WHAT NOW?", "h_what", WHITE, 190))
# 2. welcome, recap, title
t_last = ph("in the last"); t_today = ph("today"); t_called = ph("it is called"); t_idea = ph("here is the idea")
welcome(t_wel, t_last - 0.02)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 7 RECAP", font=INTERB(34), fill=CREAM)
d.text((90, 190), "GET PAID EARLY", font=ANTON(120), fill=WHITE); d.text((96, 330), "with factoring", font=CAV(64), fill=GOLD)
add(t_last, t_today - 0.05, save(im, "r_ep7"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "IF YOUR BUYER", font=ANTON(120), fill=WHITE); d.text((90, 260), "NEVER PAYS", font=ANTON(120), fill=GOLD)
add(t_today, t_called - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "TRADE CREDIT", font=ANTON(130), fill=WHITE); boxword(d, 96, 290, "INSURANCE", ANTON(130), WHITE, RED)
add(t_called, t_idea - 0.05, save(im, "t_title2"))
# 3. the idea
t_if = ph("if your buyer", t_idea); t_ins = ph("insurance companies")
card("i_a", ["Insure your invoices", "like your car or your house"], t_idea, t_if - 0.05, 170, 48, "same idea")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 430), radius=26, fill=(255, 255, 255, 245))
d.text((110, 170), "Buyer does not pay?", font=INTER(48), fill=INK); d.text((110, 240), "THE INSURER PAYS", font=ANTON(96), fill=(22, 130, 60))
d.text((112, 360), "most of the money", font=CAV(54), fill=RED)
add(t_if, t_ins - 0.05, save(im, "i_b"))
# 4. two risks
t_r1 = ph("one"); t_r2 = ph("two", t_r1); t_who = ph("so who are")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "2 RISKS", font=ANTON(140), fill=WHITE); d.text((96, 310), "insurers usually cover", font=CAV(64), fill=GOLD)
add(t_ins, t_r1 - 0.05, save(im, "rk"))
nheader("rk1", "RISK", 1, "COMMERCIAL", t_r1, t_r2 - 0.05, "buyer goes bankrupt or refuses to pay", 120)
nheader("rk2", "RISK", 2, "POLITICAL", t_r2, t_who - 0.05, "war · coup · a rule that blocks payment", 120)
# 5. who are the insurers
t_p1 = ph("we have private"); t_p2 = ph("we have export"); t_p3 = ph("pan-african"); t_big = ph("this market")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "WHO ARE", font=ANTON(120), fill=WHITE); d.text((90, 270), "THE INSURERS?", font=ANTON(120), fill=GOLD)
add(t_who, t_p1 - 0.05, save(im, "who"))
def players(name, n, t0, t1):
    im = canvas(); d = ImageDraw.Draw(im); items = [("Private credit insurers", None), ("Export credit agencies", "government-backed"), ("Pan-African insurers", "trade & investment risk")]
    y = 130
    for k, (a, b) in enumerate(items[:n]):
        d.rounded_rectangle((70, y, 1010, y + 120), radius=22, fill=(255, 255, 255, 245)); d.ellipse((95, y + 22, 171, y + 98), fill=RED)
        d.text((119, y + 22), str(k + 1), font=ANTON(58), fill=WHITE); d.text((195, y + 18 if b else y + 34), a, font=INTER(46), fill=INK)
        if b: d.text((197, y + 72), b, font=CAV(40), fill=RED)
        y += 140
    add(t0, t1, save(im, name), "slide" if n == 1 else None)
players("pl1", 1, t_p1, t_p2 - 0.05); players("pl2", 2, t_p2, t_p3 - 0.05); players("pl3", 3, t_p3, t_big - 0.05)
# 6. the market
t_bonus = ph("here's the bonus")
stat("s_40", "$40bn", "OF TRADE & INVESTMENT COVERED", "Sub-Saharan Africa · first half of 2022", SRC_BU, t_big, t_bonus - 0.05, ph("forty"))
# 7. the bonus
t_unl = ph("it can also"); t_bank = ph("a bank is"); t_rem = ph("remember"); t_easy = ph("an insured invoice", t_rem); t_tips = ph("now here are")
tag("b_tag", "THE BONUS", t_bonus, t_unl - 0.05)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "INSURANCE", font=ANTON(120), fill=WHITE); d.text((90, 270), "UNLOCKS FINANCE", font=wide(d, "UNLOCKS FINANCE", 120, W - 180), fill=GOLD)
add(t_unl, t_bank - 0.05, save(im, "b_unl"))
card("b_a", ["Insured invoice =", "bank more comfortable to finance"], t_bank, t_rem - 0.05, 170, 46)
card("b_b", ["Insured invoice =", "easier to sell (factoring)"], t_rem, t_tips - 0.05, 170, 46, "remember episode 7")
# 8. tips
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back")
tips_intro(t_tips, t_tip1, "PROTECT YOUR INVOICES")
tips_bar(t_tip1, t_back - 0.1)
qcard("1", ["Check your buyer:", "references, payment history,", "and set a credit limit"], None, "tp1", t_tip1, t_tip2 - 0.05, 44)
qcard("2", ["Ask your bank or broker:", "\"Can I insure my receivables,", "and will you finance them?\""], None, "tp2", t_tip2, t_back - 0.1, 44)
# 9. back to the exporter
t_so = ph("so he insures"); t_hb = ph("his bank"); t_90 = ph("90 days later"); t_had = ph("if he had"); t_same = ph("same exporter"); t_moves = ph("the deal moves"); t_rm = ph("so remember")
route("rt", ("EXPORTER", "Côte d'Ivoire"), None, ("NEW BUYER · 90 DAYS", "Morocco"), None, t_back, t_had - 0.05, "cashew")
greens("rt", [("Insures the invoice", "so he insures"), ("His bank finances the shipment", "his bank"), ("Day 90: the buyer pays", "90 days later")], t_back, t_had - 0.05)
card("rt_if", ["If the buyer had not paid:", "the insurer would have paid"], t_had, t_same - 0.05, 170, 46)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("NEW BUYER", WHITE), ("LESS RISK", GOLD))):
    d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(t_same, t_moves - 0.05, save(im, "same"))
bigline("moves", "THE DEAL MOVES", t_moves, t_rm - 0.05)
# 10. close
t_crash = ph("you will crash"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "CREDIT WITHOUT INSURANCE", font=wide(d, "CREDIT WITHOUT INSURANCE", 110, W - 180), fill=WHITE)
d.text((96, 255), "= driving without a seat belt", font=CAV(66), fill=CREAM)
add(t_rm, t_next - 0.05, save(im, "c_a"))
stamp("c_crash", "CRASH", t_crash, t_next - 0.05, 340, 110)
endcard(["NEXT EPISODE:", "THE AfCFTA: HOW", "SMALL EXPORTERS USE IT"])
EPKEY = {"silence", "pay", "insurance", "insurer", "commercial", "political", "insurers", "40", "forty", "bonus", "finance", "moves", "crash", "belt"}
EPDROPS = [(T_DIE - 0.05, t_wel - 0.1)]
EPRISERS = [(t_r1, 1.2), (t_r2, 1.2), (t_p1, 1.2)]
EPCUE = {"h_ship": "pop", "h_sil": "whoosh", "h_unpaid": "stamp", "fx_redflash": "nope", "h_what": "boom", "g05_welcome": "whoosh", "r_ep7": "pop",
         "t_title": "boom", "t_title2": "stamp", "i_a": "pop", "i_b": "boom", "rk": "boom", "rk1": "whoosh", "rk2": "whoosh",
         "who": "boom", "pl1": "pop", "pl2": "pop", "pl3": "pop", "s_40": "whoosh", "s_40_n": "boom", "s_40_s": "click",
         "b_tag": "whoosh", "b_unl": "boom", "b_a": "pop", "b_b": "pop", "tips": "boom", "tips_bar": "click", "tp1": "pop", "tp2": "pop",
         "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick", "rt_if": "pop", "same": "pop", "moves": "boom", "c_a": "whoosh", "c_crash": "stamp"}
EPROLL = {"t_title2", "tips", "rk", "who"}
for t_, n_ in ((t_wel, "w0"), (t_idea, "w1"), (t_ins, "w2"), (t_who, "w3"), (t_big, "w4"), (t_bonus, "w5"), (t_tips, "w6"), (t_back, "w7"), (t_rm, "w8")): trans(t_, n_)
