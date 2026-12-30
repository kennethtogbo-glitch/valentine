import json, datetime, csv
P = json.load(open("posts_360.json"))
BODY = {
 "Market": ["Big market. Small reach.\n\nMost African businesses never sell beyond their own city, let alone their country. The ones that grow are the ones that think regional from day one.",
            "Africa doesn't lack resources. It lacks the steps in between: processing, packaging, logistics and finance.\n\nWhoever builds those steps keeps the money."],
 "Paradox": ["Read that again.\n\nThis is the paradox: the numbers are big, but the value stays small. The opportunity is in the gap, and that's where smart businesses are moving.",
             "Nobody is coming to fix this for us.\n\nThe businesses that process, brand and sell across Africa will write the next chapter."],
 "Finance": ["A bank doesn't say no to you. It says no to your file.\n\nBusiness account. Clean records. Confirmed orders. Then ask for trade finance, not a general loan. That's how you get a yes.",
             "Good businesses don't die from bad ideas. They die from no cash at the wrong time.\n\nTrade finance exists for exactly that moment."],
 "Trade": ["Exports are dollars, jobs and growth.\n\nBut every export needs 3 things first: a buyer, the right documents and finance. Start with one confirmed order.",
           "Depending on one product is not a strategy. It's a gamble.\n\nThe winners will be the ones who add a second, third and fourth product to the list."],
 "Digital": ["Online is not the future. It's the present.\n\nMobile money, digital invoices, WhatsApp catalogues. The first businesses to go digital reach the regional market first.",
             "Every phone is a shop window.\n\nIf your customers are online and you're not, someone else is selling to them."],
 "Bloc": ["Your market is bigger than your border.\n\nRegional blocs and the AfCFTA cut tariffs and paperwork. But they only help the businesses that learn the rules: rules of origin, certificates and trade finance.",
          "The map has changed. Most business plans haven't.\n\nThink regional. Sell regional. Finance regional."],
}
Q = {"Market": "What would you sell there?", "Paradox": "Agree or disagree? Tell me why 👇",
     "Finance": "Has a bank ever said no to you? What reason did they give?", "Trade": "What should {c} sell more of?",
     "Digital": "Do you sell online yet? Yes or no 👇", "Bloc": "Have you ever used a regional trade agreement? 👇"}
TAGS = {"Market": "#AfricanBusiness #Export", "Paradox": "#ValueAddition #MadeInAfrica", "Finance": "#SMEFinance #TradeFinance",
        "Trade": "#Export #TradeFinance", "Digital": "#Fintech #DigitalTrade", "Bloc": "#RegionalIntegration #AfCFTA"}
BL = {"AfCFTA","ECOWAS","AES","WAEMU","CEMAC","ECCAS","EAC","SADC","SACU","COMESA","IGAD","AMU"}
start = datetime.date(2027, 1, 1); rows = []
for i, p in enumerate(P, 1):
    c = p["country"]; tagc = "#" + "".join(ch for ch in c.replace("'", "") if ch.isalnum())
    cap = (p["hook"].replace("\n", " ") + "\n\n" + BODY[p["kind"]][i % 2] + "\n\n" +
           (f"🎥 Watch my 90-second episode on {c}: link in bio.\n" if p["iso"] not in BL else "") +
           "💬 " + Q[p["kind"]].format(c=c) + "\n🔁 Share this with a business owner who needs it.\n\n" + (p["src"] + "\n\n" if p["src"] else "") +
           f"{tagc} {TAGS[p['kind']]} #Africa #TradeTalks #AfricaIn54")
    d = start + datetime.timedelta(days=i - 1)
    p.update(day=i, date=d.isoformat(), month=d.strftime("%m-%B"), caption=cap)
    rows.append([i, d.isoformat(), d.strftime("%A"), c, p["kind"], p["hook"].replace("\n", " "), p["src"], p["file"], cap])
json.dump(P, open("posts_360.json", "w"), ensure_ascii=False, indent=1)
with open("Africa_in_54_360_Posts_Calendar_2027.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["Day", "Date", "Weekday", "Country / Bloc", "Type", "Hook (on card)", "Source", "Image file", "Caption"]); w.writerows(rows)
with open("Africa_in_54_360_Captions_2027.txt", "w", encoding="utf-8") as f:
    for r in rows: f.write(f"===== DAY {r[0]:03d} · {r[1]} · {r[3]} · {r[7]} =====\n{r[8]}\n\n")
print(rows[0][8]); print(rows[-1][1])
