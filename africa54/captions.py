import json, datetime, csv
P = json.load(open("posts_360.json"))
BODY = {
 "Market": "Every country in Africa is a market and a supplier at the same time. The question for business owners is simple: what can you sell there, and what can you buy and process at home?\n\nTrade finance (letters of credit, pre-shipment finance, factoring) is what turns that opportunity into a real deal.",
 "Paradox": "This is the paradox many African economies live with. The numbers are big, but the value stays small when we export raw and import finished.\n\nThe opportunity for SMEs: process locally, sell regionally under the AfCFTA, and finance each order properly.",
 "Finance": "When banks lend little to the private sector, good businesses stay small. Not because the idea is bad, but because the file is not bankable.\n\nTip: keep a business account, clean records and confirmed orders. Then ask your bank for trade finance, not a general loan.",
 "Trade": "Exports bring dollars, jobs and growth. But every export needs three things first: a buyer, the right documents and finance.\n\nIf you export or want to, start with one confirmed order and build from there.",
 "Income": "Income per person tells you how much room there is to grow. Trade is one of the fastest ways to raise it.",
 "Digital": "Internet access is the road for digital trade: online sales, mobile money, digital invoices and faster cross-border payments.\n\nThe businesses that go digital first will reach the regional market first.",
 "Bloc": "Regional blocs and the AfCFTA are designed to make trade between African countries cheaper and faster: lower tariffs, simpler rules, bigger markets.\n\nBut the rules only help the businesses that know how to use them: rules of origin, certificates and the right trade finance.",
}
Q = {"Market": "What would you sell to {c}?", "Paradox": "Do you agree? What should {c} process at home?",
     "Finance": "Has a bank ever said no to your business? Why?", "Trade": "What does {c} export that you'd like to see processed locally?",
     "Income": "What would raise incomes fastest in {c}?", "Digital": "Do you buy or sell online in {c}?",
     "Bloc": "Have you ever used a regional trade agreement for your business?"}
TAGS = {"Market": "#AfricanBusiness #Export", "Paradox": "#ValueAddition #MadeInAfrica", "Finance": "#SMEFinance #TradeFinance",
        "Trade": "#Export #TradeFinance", "Income": "#AfricanEconomy", "Digital": "#Fintech #DigitalTrade", "Bloc": "#RegionalIntegration #AfCFTA"}
BL = {"AfCFTA","ECOWAS","AES","WAEMU","CEMAC","ECCAS","EAC","SADC","SACU","COMESA","IGAD","AMU"}
start = datetime.date(2027, 1, 1); rows = []
for i, p in enumerate(P, 1):
    c = p["country"]; tagc = "#" + "".join(ch for ch in c.replace("'", "") if ch.isalnum())
    cap = (p["hook"].replace("\n", " ") + "\n\n" + BODY[p["kind"]] + "\n\n" +
           (f"🎥 Watch the 90-second episode on {c}: link in bio.\n" if p["iso"] not in BL else "") +
           "💬 " + Q[p["kind"]].format(c=c) + "\n\n" + (p["src"] + "\n\n" if p["src"] else "") +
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
