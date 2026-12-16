# Episode 10 – Season finale: your trade finance checklist
exec(open(os.path.join(os.path.dirname(os.path.abspath(CFG["gfx"])), "..", "tools", "gfx_common.py")).read())
series()
# 1. hook
t_how = ph("how do you"); t_wel = ph("welcome to the season"); t_today = ph("today i'm giving")
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, tt) in enumerate((("9 EPISODES", 0.05), ("1 EXPORTER", ph("one exporter")), ("1 QUESTION", ph("one question")))):
    im2 = canvas(); d2 = ImageDraw.Draw(im2)
    for j, s2 in enumerate(["9 EPISODES", "1 EXPORTER", "1 QUESTION"][:k + 1]): d2.text((90, 120 + j * 130), s2, font=ANTON(120), fill=WHITE if j < 2 else GOLD)
    add(tt, t_how - 0.05, save(im2, f"h_{k}"), "pop")
card("h_q", ["How do you turn a good deal", "into a deal that actually moves?"], t_how, t_wel - 0.05, 170, 46)
# 2. welcome + title
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 190, W, 430), fill=RED)
s = "SEASON FINALE"; d.text(((W - text_w(d, s, ANTON(64))) // 2, 205), s, font=ANTON(64), fill=CREAM)
s = "TRADE TALKS"; d.text(((W - text_w(d, s, ANTON(92))) // 2, 285), s, font=ANTON(92), fill=WHITE)
add(t_wel, t_today - 0.05, save(im, "g05_welcome", sh=False), "slide")
t_ten = ph("ten questions"); t_why = ph("let's start")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "YOUR TRADE FINANCE", font=wide(d, "YOUR TRADE FINANCE", 120, W - 180), fill=WHITE)
boxword(d, 90, 290, "CHECKLIST", ANTON(130), WHITE, RED)
add(t_today, t_ten - 0.05, save(im, "t_title"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 120), "10", font=ANTON(240), fill=GOLD); d.text((330, 170), "QUESTIONS", font=ANTON(110), fill=WHITE)
d.text((336, 300), "to ask before your next export", font=CAV(54), fill=CREAM)
add(t_ten, t_why - 0.05, save(im, "t_ten"))
# 3. why it matters
t_acc = ph("according"); t_beh = ph("behind that"); t_so = ph("so here is"); t_n1 = ph("number one")
tag("m_tag", "WHY IT MATTERS", t_why, t_acc - 0.05)
stat("s_gap", "$80–100bn", "AFRICA'S TRADE FINANCE GAP", "between $80 and $100 billion", "Source: African Development Bank", t_acc, t_beh - 0.05, ph("gap", t_acc) - 0.3)
card("s_beh", ["Behind that number:", "real exporters like you"], t_beh, t_so - 0.05, 170, 46, "whose deals never move")
# 4. the checklist
Q = [("Do I have a confirmed order", "from a real buyer?", "EP 2"),
     ("Who carries the risk in the middle?", "Do I need a letter of credit?", "EP 2"),
     ("Can my bank confirm the", "buyer's letter of credit?", "EP 2 · EP 3"),
     ("Can I get pre-shipment finance", "against my confirmed order?", "EP 2"),
     ("Does my bank work with a DFI", "guarantee or trade finance programme?", "EP 3"),
     ("Have I checked every document", "against the letter of credit?", "EP 4"),
     ("Is my file bankable? Business", "account, records, simple statements", "EP 5"),
     ("How will I get paid across borders?", "Which currency? Fix the rate now?", "EP 6"),
     ("Can I get paid early (factoring)?", "Is my invoice insured?", "EP 7 · EP 8"),
     ("Can I use the AfCFTA to reach a new", "market at a lower tariff?", "EP 9")]
NUMS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
t_yes = ph("if you can answer"); marks = [ph("number " + n, t_n1 - 0.1) for n in NUMS] + [t_yes]
im = canvas(); d = ImageDraw.Draw(im); d.rectangle((0, 150, W, 330), fill=RED)
s = "THE CHECKLIST"; d.text(((W - text_w(d, s, ANTON(120))) // 2, 160), s, font=ANTON(120), fill=WHITE)
add(t_so, t_n1 - 0.05, save(im, "cl_head", sh=False), "slide")
def prog(k):   # small progress strip under the question card
    im = canvas(); d = ImageDraw.Draw(im)
    for j in range(10):
        x = 100 + j * 88; d.rounded_rectangle((x, 470, x + 72, 530), radius=14, fill=RED if j == k else ((255, 255, 255, 230) if j < k else (0, 0, 0, 110)))
        d.text((x + 36 - text_w(d, str(j + 1), INTERB(32)) // 2, 478), str(j + 1), font=INTERB(32), fill=WHITE if j >= k else RED)
    return im
for k in range(10):
    a, b, ep = Q[k]
    qcard(str(k + 1) if k < 9 else "10", [a, b], ep, f"q{k + 1}", marks[k], marks[k + 1] - 0.05, 40)
    add(marks[k], marks[k + 1] - 0.05, save(prog(k), f"qp{k + 1}", sh=False), "fade")
t_ifnot = ph("if not"); t_tip = ph("now my one tip"); t_shot = ph("screenshot"); t_back = ph("let's go back")
bigline("ready", "YES TO MOST = READY", t_yes, t_ifnot - 0.05, GREEN, 170, 120)
card("know", ["Now you know exactly what to ask,", "and who to ask"], t_ifnot, t_tip - 0.05, 170, 44)
# 5. tip of the day: screenshot slide (full screen, built to be saved)
tips_intro(t_tip, t_shot, "SCREENSHOT THIS")
im = Image.new("RGBA", (W, H), (239, 230, 218, 255)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W, 250), fill=RED); d.text((70, 50), "MY TRADE FINANCE CHECKLIST", font=wide(d, "MY TRADE FINANCE CHECKLIST", 100, W - 140), fill=WHITE)
d.text((72, 175), "10 questions before your next export", font=CAV(52), fill=CREAM)
y = 300
for k, (a, b, ep) in enumerate(Q):
    d.ellipse((60, y, 130, y + 70), fill=RED); n = str(k + 1); d.text((95 - text_w(d, n, ANTON(48)) // 2, y + 4), n, font=ANTON(48), fill=WHITE)
    d.text((155, y + 2), a, font=INTERB(34), fill=INK); d.text((155, y + 44), b, font=INTER(32), fill=INK)
    d.text((W - 70 - text_w(d, ep, CAV(40)), y + 40), ep, font=CAV(40), fill=RED); y += 152
d.text((70, H - 75), "TRADE TALKS · AFRICA'S FINANCE · Kenneth Togbo", font=INTERB(30), fill=RED)
p_ = os.path.join(G, "checklist.png"); im.save(p_); im.convert("RGB").save(os.path.join(OUT, "Ep10_Checklist_1080x1920.png"))
EV.append((t_shot - 0.05, t_back - 0.05, p_, "slide")); PAGES.append((t_shot, t_back))
# 6. back to the exporter
t_ep2 = ph("in episode 2"); t_died = ph("the deal died"); t_tdy = ph("today he has"); t_same = ph("same exporter"); t_every = ph("but now every"); t_rm = ph("so remember")
route("rt0", ("EXPORTER", "Côte d'Ivoire"), None, ("EPISODE 2", "No finance"), None, t_back, t_tdy - 0.05, "a buyer, a product")
T_DIE = t_died + 0.3
stamp("dead", "DEAL DIED", t_died, t_tdy - 0.05, 400, 110)
def have_list(n, t0, t1):
    items = ["Confirmed order", "Letter of credit", "Pre-shipment finance", "Clean documents", "Bankable file", "Insured invoices", "New market: Ghana"]
    im = canvas(); d = ImageDraw.Draw(im); d.text((90, 110), "TODAY HE HAS", font=ANTON(70), fill=WHITE); y = 210
    for k, a in enumerate(items[:n]):
        d.rounded_rectangle((90, y, 110 + text_w(d, a, INTER(38)) + 90, y + 58), radius=29, fill=GREEN)
        d.text((120, y + 6), "✔" if False else "", font=INTER(38), fill=WHITE); d.text((130, y + 6), a, font=INTER(38), fill=WHITE); y += 68
    add(t0, t1, save(im, f"hv{n}"), "slide" if n == 1 else None)
hk = [t_tdy, ph("letter of credit", t_tdy), ph("pre-shipment", t_tdy), ph("clean", t_tdy), ph("bankable", t_tdy), ph("insured", t_tdy), ph("new market", t_tdy), t_same]
for k in range(7): have_list(k + 1, hk[k], hk[k + 1] - 0.05)
im = canvas(); d = ImageDraw.Draw(im)
for k, (s, col) in enumerate((("SAME EXPORTER", WHITE), ("SAME CASHEW", WHITE))): d.text((90, 120 + k * 120), s, font=ANTON(100), fill=col)
add(t_same, t_every - 0.05, save(im, "same"))
bigline("moves", "EVERY DEAL MOVES", t_every, t_rm - 0.05)
# 7. close
t_with = ph("with the right"); t_thx = ph("thank you"); t_tell = ph("tell me"); t_we = ph("we are going"); t_fol = ph("follow me")
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 130), "TRADE WITHOUT FINANCE", font=wide(d, "TRADE WITHOUT FINANCE", 110, W - 180), fill=WHITE)
boxword(d, 96, 270, "= THEORY", ANTON(110), WHITE, RED); add(t_rm, t_with - 0.05, save(im, "c_a"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 120), "WITH THE RIGHT FINANCE", font=wide(d, "WITH THE RIGHT FINANCE", 100, W - 180), fill=WHITE)
for k, s in enumerate(["growth", "jobs", "value made in Africa"]): d.text((96, 250 + k * 84), "+ " + s, font=CAV(74), fill=GOLD)
add(t_with, t_thx - 0.05, save(im, "c_b"))
im = canvas(); d = ImageDraw.Draw(im); d.text((90, 140), "THANK YOU", font=ANTON(150), fill=WHITE); d.text((96, 330), "for following season 1", font=CAV(60), fill=CREAM)
add(t_thx, t_tell - 0.05, save(im, "thx"))
card("s2", ["Comment below:", "which topic for season 2?"], t_tell, t_we - 0.05, 170, 46)
card("daily", ["Almost every day: the trade and", "economy news, in plain language"], t_we, t_fol - 0.05, 170, 42, "Africa first")
endcard(["SEASON 2", "COMING SOON"])
EPKEY = {"nine", "one", "ten", "gap", "ready", "screenshot", "died", "moves", "theory", "growth", "jobs", "africa", "season"}
EPDROPS = [(t_died - 0.05, t_tdy - 0.1)]
EPRISERS = [(t_n1, 1.2), (t_tip, 1.2)]
EPCUE = {"h_0": "boom", "h_1": "pop", "h_2": "pop", "h_q": "pop", "g05_welcome": "whoosh", "t_title": "stamp", "t_ten": "boom", "m_tag": "whoosh",
         "s_gap": "whoosh", "s_gap_n": "boom", "s_beh": "pop", "cl_head": "boom", "ready": "boom", "know": "pop", "tips": "boom",
         "rt0": "whoosh", "dead": "stamp", "fx_redflash": "nope", "same": "pop", "moves": "boom", "c_a": "stamp", "c_b": "whoosh", "thx": "boom", "s2": "pop", "daily": "pop"}
EPCUE.update({f"q{k}": "pop" for k in range(1, 11)}); EPCUE.update({f"hv{k}": "tick" for k in range(1, 8)})
EPROLL = {"t_title", "tips", "cl_head"}
for t_, n_ in ((t_wel, "w0"), (t_why, "w1"), (t_so, "w2"), (t_yes, "w3"), (t_back, "w4"), (t_rm, "w5")): trans(t_, n_)
