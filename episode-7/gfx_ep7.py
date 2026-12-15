# Episode 7 – Get paid early: factoring
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
SRC_FCI = "Source: FCI (global factoring association), 2024 data"
series()
# 1. hook
t_but = ph("but your workers"); t_what = ph("what do you do"); t_wel = ph("welcome back")
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 420), radius=26, fill=(255, 255, 255, 245))
d.text((110, 170), "Goods delivered", font=INTER(46), fill=INK); d.text((110, 235), "Buyer pays in", font=INTER(46), fill=INK)
d.text((460, 215), "90 DAYS", font=ANTON(100), fill=RED); d.text((110, 330), "invoice sent", font=CAV(56), fill=(22, 130, 60))
add(ph("you deliver"), t_but - 0.05, save(im, "h_90"))
im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 420), radius=26, fill=(255, 255, 255, 245))
d.text((110, 170), "Workers want pay", font=INTER(46), fill=INK); d.text((110, 235), "THIS WEEK", font=ANTON(100), fill=RED)
add(t_but, t_what - 0.05, save(im, "h_week"))
T_DIE = ph("week")
stamp("h_gap", "CASH GAP", T_DIE, t_what - 0.05, 430, 76)
add(t_what, t_wel - 0.05, giant("WHAT DO YOU DO?", "h_what", WHITE, 190))
# 2. welcome, recap, title
t_last = ph("in the last"); t_today = ph("today"); t_how = ph("here is how")
welcome(t_wel, t_last - 0.02)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "EPISODE 6 RECAP", font=INTERB(34), fill=CREAM)
d.text((90, 190), "PAID ACROSS BORDERS", font=wide(d, "PAID ACROSS BORDERS", 110, W - 180), fill=WHITE); d.text((96, 330), "PAPSS · local currency", font=CAV(60), fill=GOLD)
add(t_last, t_today - 0.05, save(im, "r_ep6"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "GET PAID EARLY", font=ANTON(130), fill=WHITE)
add(t_today, ph("it is called") - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "GET PAID EARLY", font=ANTON(130), fill=WHITE); boxword(d, 96, 290, "FACTORING", ANTON(130), WHITE, RED)
add(ph("it is called"), t_how - 0.05, save(im, "t_title2"))
# 3. how it works
t_s1 = ph("step one"); t_s2 = ph("step two"); t_s3 = ph("step three"); t_when = ph("when the buyer pays"); t_inv = ph("your invoice becomes"); t_key = ph("here is the key")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "HOW IT WORKS", font=ANTON(120), fill=WHITE); d.text((96, 280), "in 3 steps", font=CAV(64), fill=GOLD)
add(t_how, t_s1 - 0.05, save(im, "hw"))
def stepcard(name, n, lines, t0, t1, accent=None):
    im = canvas(); d = ImageDraw.Draw(im); d.rounded_rectangle((70, 150, 1010, 430), radius=26, fill=(255, 255, 255, 245))
    d.rectangle((70, 150, 260, 430), fill=RED); d.text((100, 160), "STEP", font=ANTON(48), fill=CREAM); d.text((120, 210), str(n), font=ANTON(170), fill=WHITE)
    y = 185
    for ln in lines: d.text((295, y), ln, font=INTER(46), fill=INK); y += 64
    if accent: d.text((295, y + 6), accent, font=CAV(54), fill=RED)
    add(t0, t1, save(im, name), "slide")
stepcard("s1", 1, ["Deliver the goods", "+ send the invoice"], t_s1, t_s2 - 0.05, "to your buyer")
stepcard("s2", 2, ["Sell the invoice to a", "bank or factoring company"], t_s2, t_s3 - 0.05)
stepcard("s3", 3, ["They pay you now:", "up to 80–90%"], t_s3, t_when - 0.05, "right up front")
card("s4", ["Day 90: buyer pays", "You get the rest, minus a fee"], t_when, t_inv - 0.05, 170, 46)
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "INVOICE", font=ANTON(120), fill=WHITE); d.text((540, 140), "=", font=ANTON(120), fill=GOLD)
boxword(d, 620, 140, "CASH", ANTON(120), WHITE, RED); d.text((96, 300), "today", font=CAV(70), fill=CREAM)
add(t_inv, t_key - 0.05, save(im, "inv_cash"))
# 4. the key: buyer's strength
t_sell = ph("if you sell"); t_sc = ph("there is also"); t_big = ph("a big buyer"); t_why = ph("so why is factoring")
tag("k_tag", "THE KEY", t_key, t_sell - 0.05)
chip("k_a", "The factor looks at your BUYER", 90, 260, ph("the factor looks"), t_sell - 0.05, "tick", size=44, w=820)
card("k_b", ["Strong, well-known buyer", "= small business financed"], t_sell, t_sc - 0.05, 170, 48, "on the buyer's reputation")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "SUPPLY CHAIN", font=ANTON(120), fill=WHITE); d.text((90, 270), "FINANCE", font=ANTON(120), fill=GOLD)
add(t_sc, t_big - 0.05, save(im, "sc"))
card("sc_b", ["Big buyer + its bank", "= all suppliers paid early"], t_big, t_why - 0.05, 170, 48, "at a lower cost")
# 5. Africa numbers
t_acc = ph("according to fci"); t_only = ph("that is only"); t_most = ph("and most of it"); t_small = ph("why so small")
im = canvas(); d = ImageDraw.Draw(im); f = wide(d, "WHY ISN'T FACTORING", 110, W - 180)
d.text((90, 140), "WHY ISN'T FACTORING", font=f, fill=WHITE); d.text((90, 270), "EVERYWHERE IN AFRICA?", font=wide(d, "EVERYWHERE IN AFRICA?", 110, W - 180), fill=GOLD)
add(t_why, t_acc - 0.05, save(im, "why"))
stat("s_50", "€50bn", "AFRICA'S FACTORING VOLUME, 2024", "about $54bn", SRC_FCI, t_acc, t_only - 0.05, ph("50"))
stat("s_1", "~1%", "OF THE WORLD'S FACTORING", "just over 1%", SRC_FCI, t_only, t_most - 0.05, ph("1%") if "1%" in NW else t_only + 0.6)
card("s_sa", ["Most of it in one country:"], t_most, t_small - 0.05, 170, 48, "South Africa")
# 6. why so small: 3 reasons
t_r1 = ph("many countries"); t_r2 = ph("there are few"); t_r3 = ph("many businesses"); t_tips = ph("now here are")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "WHY SO SMALL?", font=ANTON(130), fill=WHITE); d.text((96, 290), "3 reasons", font=CAV(64), fill=GOLD)
add(t_small, t_r1 - 0.05, save(im, "r3"))
nheader("r1", "REASON", 1, "NO CLEAR LAWS", t_r1, t_r2 - 0.05, "on selling invoices", 120)
nheader("r2", "REASON", 2, "FEW REGISTRIES", t_r2, t_r3 - 0.6, "was this invoice already sold?", 120)
nheader("r3b", "REASON", 3, "NOBODY KNOWS IT", t_r3 - 0.5, t_tips - 0.1, "many businesses don't know it exists", 120)
# 7. tips
t_tip1 = ph("tip one"); t_tip2 = ph("tip two"); t_back = ph("let's go back"); t_never = ph("many big buyers")
tips_intro(t_tips, t_tip1, "ASK FOR EARLY CASH")
tips_bar(t_tip1, t_back - 0.1)
qcard("1", ["Ask your bank: \"Do you offer", "factoring or invoice", "discounting?\""], None, "tp1", t_tip1, t_tip2 - 0.05, 44)
qcard("2", ["Supplying a big company?", "Ask: \"Do you have a supply", "chain finance programme?\""], None, "tp2", t_tip2, t_back - 0.1, 44)
im = canvas(); d = ImageDraw.Draw(im); d.text((215, 440), "many big buyers do… suppliers never ask", font=CAV(48), fill=GOLD)
add(t_never, t_back - 0.1, save(im, "tp2_sub"))
# 8. back to the exporter
t_same = ph("same exporter"); t_moves = ph("the cash moves"); t_rem = ph("so remember")
route("rt", ("EXPORTER", "Côte d'Ivoire"), None, ("BUYER · 90 DAYS", "Egypt"), None, t_back, t_same - 0.05, "cashew")
greens("rt", [("Sells the invoice to his bank", "he sells"), ("Most of the money in a few days", "gets most"), ("Pays farmers, ships again", "he pays")], t_back, t_same - 0.05)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("SAME BUYER", WHITE), ("SAME INVOICE", GOLD))):
    d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(t_same, t_moves - 0.05, save(im, "same"))
bigline("moves", "THE CASH MOVES", t_moves, t_rem - 0.05)
# 9. close
t_can = ph("it can be cash"); t_next = ph("in the next")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "AN UNPAID INVOICE", font=ANTON(110), fill=WHITE); d.text((96, 255), "is not just paper", font=CAV(70), fill=CREAM)
add(t_rem, t_next - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); boxword(d, 90, 350, "IT CAN BE CASH", ANTON(90), WHITE, RED)
add(t_can, t_next - 0.05, save(im, "c_b"))
endcard(["NEXT EPISODE:", "WHAT IF YOUR", "BUYER NEVER PAYS?"])
EPKEY = {"90", "days", "week", "factoring", "invoice", "cash", "key", "buyer", "strength", "reputation", "laws", "registries", "50", "1%", "moves", "today", "fee"}
EPDROPS = [(T_DIE - 0.05, t_wel - 0.1)]
EPRISERS = [(t_s1, 1.2), (t_r1, 1.2), (t_r2, 1.2), (t_r3 - 0.5, 1.2)]
EPCUE = {"h_90": "pop", "h_week": "pop", "h_gap": "stamp", "fx_redflash": "nope", "h_what": "boom", "g05_welcome": "whoosh", "r_ep6": "pop",
         "t_title": "boom", "t_title2": "stamp", "hw": "boom", "s1": "whoosh", "s2": "whoosh", "s3": "whoosh", "s4": "pop", "inv_cash": "boom",
         "k_tag": "whoosh", "k_a": "tick", "k_b": "pop", "sc": "whoosh", "sc_b": "pop", "why": "whoosh", "s_50": "whoosh", "s_50_n": "boom", "s_50_s": "click",
         "s_1": "whoosh", "s_1_n": "boom", "s_sa": "pop", "r3": "boom", "r1": "whoosh", "r2": "whoosh", "r3b": "whoosh",
         "tips": "boom", "tips_bar": "click", "tp1": "pop", "tp2": "pop", "tp2_sub": "click", "rt": "whoosh", "rt_0": "tick", "rt_1": "tick", "rt_2": "tick",
         "same": "pop", "moves": "boom", "c_a": "whoosh", "c_b": "stamp"}
EPROLL = {"t_title2", "tips", "hw", "r3"}
for t_, n_ in ((t_wel, "w0"), (t_how, "w1"), (t_key, "w2"), (t_why, "w3"), (t_small, "w4"), (t_tips, "w5"), (t_back, "w6"), (t_rem, "w7")): trans(t_, n_)
