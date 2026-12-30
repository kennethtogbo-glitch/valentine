import json, csv
D = json.load(open("/home/user/valentine/africa54/worldbank_africa54.json")); data, wbn = D["data"], D["names"]
ORDER = "NGA EGY ZAF KEN GHA CIV ETH MAR SEN TZA AGO RWA DZA TUN UGA CMR ZMB MOZ COD BWA NAM ZWE MLI BFA BEN TGO GIN NER MDG MWI SDN LBY TCD GAB COG GNQ MUS SYC CPV STP COM DJI SOM ERI SSD BDI CAF LSO SWZ GMB GNB SLE LBR MRT".split()
NAME = {"COD": "DR Congo", "COG": "Congo-Brazzaville", "EGY": "Egypt", "GMB": "The Gambia", "CIV": "Côte d'Ivoire", "STP": "São Tomé and Príncipe",
        "CPV": "Cabo Verde", "SWZ": "Eswatini", "CAF": "Central African Republic", "GNQ": "Equatorial Guinea", "SSD": "South Sudan", "TZA": "Tanzania", "LBY": "Libya", "SOM": "Somalia"}
EXP = {"DZA": "gas and oil", "AGO": "oil", "BEN": "cotton", "BWA": "diamonds", "BFA": "gold", "BDI": "coffee", "CPV": "fish and tourism", "CMR": "oil, cocoa and timber",
 "CAF": "gold, diamonds and timber", "TCD": "oil", "COM": "vanilla and cloves", "COD": "copper and cobalt", "COG": "oil", "CIV": "cocoa", "DJI": "port and logistics services",
 "EGY": "fuel, fertilisers and food", "GNQ": "oil and gas", "ERI": "gold and base metals", "SWZ": "sugar", "ETH": "coffee", "GAB": "oil and manganese", "GMB": "groundnuts and fish",
 "GHA": "gold and cocoa", "GIN": "bauxite and gold", "GNB": "cashew nuts", "KEN": "tea and flowers", "LSO": "diamonds and textiles", "LBR": "iron ore, gold and rubber",
 "LBY": "oil", "MDG": "vanilla and nickel", "MWI": "tobacco", "MLI": "gold and cotton", "MRT": "iron ore and fish", "MUS": "textiles, sugar and services", "MAR": "cars and phosphates",
 "MOZ": "coal, aluminium and gas", "NAM": "diamonds and uranium", "NER": "uranium and oil", "NGA": "oil", "RWA": "gold, coffee and tea", "STP": "cocoa", "SEN": "gold, fish and oil",
 "SYC": "tuna and tourism", "SLE": "iron ore and diamonds", "SOM": "livestock", "ZAF": "platinum, gold and cars", "SSD": "oil", "SDN": "gold and livestock", "TZA": "gold",
 "TGO": "phosphates", "TUN": "electrical parts and olive oil", "UGA": "gold and coffee", "ZMB": "copper", "ZWE": "gold, tobacco and platinum"}
OPP = ["The money is in processing, not in the raw product.", "Raw out, finished goods back in. That's the trap.", "Whoever adds the value keeps the money.",
       "One product is not an economy. It's a risk.", "The next fortune is in the factory, not the mine or the farm.", "Export the product, but keep the value at home."]
SRC = "Source: World Bank"
def nm(c): return NAME.get(c, wbn[c])
def v(c, k): x = data[c].get(k); return x if x else (None, None)
def money(x):
    if x is None: return "n/a"
    if x >= 1e12: return f"${x/1e12:.1f} trillion"
    if x >= 1e10: return f"${x/1e9:.0f} billion"
    if x >= 1e9: return f"${x/1e9:.1f} billion"
    return f"${x/1e6:.0f} million"
def people(x):
    if x >= 1e9: return f"{x/1e9:.2f} billion"
    if x >= 1e7: return f"{x/1e6:.0f} million"
    if x >= 1e6: return f"{x/1e6:.1f} million"
    return f"{x/1e3:.0f},000"
def pct(x): return f"{x:.0f}%"

def p1(c, k):
    n = nm(c); pop, py = v(c, "SP.POP.TOTL"); gdp, gy = v(c, "NY.GDP.MKTP.CD")
    l1 = f"{n}: {people(pop)} people" + (f", a {money(gdp)} economy." if gdp else ".")
    hook = f"{l1}\nTop exports: {EXP[c]}. {OPP[k % len(OPP)]}"
    yr = max(y for y in [py, gy] if y)
    return dict(kind="Market", hook=hook, src=f"{SRC}, {yr}")

def p2(c, k):
    n = nm(c); cands = []
    u, uy = v(c, "SP.POP.0014.TO.ZS"); r, ry = v(c, "BX.TRF.PWKR.CD.DT"); gdp, _ = v(c, "NY.GDP.MKTP.CD")
    fu, fy = v(c, "TX.VAL.FUEL.ZS.UN"); mm, my = v(c, "TX.VAL.MMTL.ZS.UN"); fo, foy = v(c, "TX.VAL.FOOD.ZS.UN"); g, gy = v(c, "NY.GDP.MKTP.KD.ZG")
    ag, agy = v(c, "NV.AGR.TOTL.ZS")
    if r and gdp and (r / gdp > 0.05 or r > 2e9): cands.append((3, f"{n}'s diaspora sends home {money(r)} a year.\nImagine if part of it financed trade, not just consumption.", ry))
    if fu and fu >= 60: cands.append((3, f"{pct(fu)} of {n}'s goods exports are fuel.\nOne oil price crash away from a crisis.", fy))
    if mm and mm >= 40: cands.append((3, f"{pct(mm)} of {n}'s goods exports are ores and metals.\nDig, ship, repeat. The value is made elsewhere.", my))
    if fo and fo >= 50: cands.append((2, f"{pct(fo)} of {n}'s goods exports are food.\nThe farmer grows it. Someone else brands it.", foy))
    if g and g >= 5: cands.append((2, f"{n}'s economy grew {g:.1f}% in {gy}.\nGrowth means nothing if small businesses can't get finance.", gy))
    if u and u >= 40: cands.append((2, f"{pct(u)} of {n}'s people are under 15.\nThat's tomorrow's biggest consumer market.", uy))
    if ag and ag >= 25: cands.append((1, f"Farming is {pct(ag)} of {n}'s economy.\nAgro-processing is the fastest way to create jobs.", agy))
    if u: cands.append((0, f"{pct(u)} of {n}'s people are under 15.\nThe businesses that serve them will win the next 20 years.", uy))
    cands.sort(key=lambda t: -t[0]); pick = cands[k % min(2, len(cands))] if len(cands) > 1 else cands[0]
    return dict(kind="Paradox", hook=pick[1], src=f"{SRC}, {pick[2]}")

def p3(c, k):
    n = nm(c); cr, cy = v(c, "FS.AST.PRVT.GD.ZS"); ac, ay = v(c, "FX.OWN.TOTL.ZS"); ex, ey = v(c, "NE.EXP.GNFS.ZS"); gp, gpy = v(c, "NY.GDP.PCAP.CD")
    if cr and cr < 35: return dict(kind="Finance", hook=f"In {n}, bank credit to the private sector is only {pct(cr)} of GDP.\nThat's why good businesses can't grow.", src=f"{SRC}, {cy}")
    if ac and ac < 65: return dict(kind="Finance", hook=f"Only {pct(ac)} of adults in {n} have a bank or mobile money account.\nNo account, no history. No history, no loan.", src=f"{SRC} (Global Findex), {ay}")
    if cr: return dict(kind="Finance", hook=f"In {n}, bank credit to the private sector is {pct(cr)} of GDP.\nThe money exists. The question is who gets it.", src=f"{SRC}, {cy}")
    if ex: return dict(kind="Finance", hook=f"Exports are {pct(ex)} of {n}'s economy.\nEvery export needs one thing first: finance.", src=f"{SRC}, {ey}")
    if gp: return dict(kind="Finance", hook=f"{n}'s income per person is ${gp:,.0f} a year.\nTrade is the fastest way to raise it.", src=f"{SRC}, {gpy}")
    ag, agy = v(c, "NV.AGR.TOTL.ZS"); ur, uy = v(c, "SP.URB.TOTL.IN.ZS")
    return dict(kind="Finance", hook=f"{pct(ur)} of {n}'s people live in cities.\nThe rest depend on farming, and farmers rarely get bank finance.", src=f"{SRC}, {uy}")


def p4(c, k):
    n = nm(c); ex, ey = v(c, "NE.EXP.GNFS.ZS")
    if not ex:
        gp, gy = v(c, "NY.GDP.PCAP.CD")
        if not gp:
            pop, py = v(c, "SP.POP.TOTL"); return dict(kind="Trade", hook=f"{people(pop)} people in {n}.\nAlmost no official data on its exports. That alone is a risk for traders.", src=f"{SRC}, {py}")
        return dict(kind="Income", hook=f"{n}'s income per person: ${gp:,.0f} a year.\nTrade is the fastest way to raise it.", src=f"{SRC}, {gy}")
    tail = ("Most of what it produces never leaves the country. Exporting is the next step." if ex < 20 else
            "When world prices move, the whole economy feels it." if ex > 40 else "Every new exporter means more jobs and more dollars.")
    return dict(kind="Trade", hook=f"Exports are {pct(ex)} of {n}'s economy.\n{tail}", src=f"{SRC}, {ey}")

def p5(c, k):
    n = nm(c); it, iy = v(c, "IT.NET.USER.ZS"); ur, uy = v(c, "SP.URB.TOTL.IN.ZS")
    if it:
        tail = "Digital trade is still a blank page." if it < 40 else "Digital payments and e-commerce are the next frontier."
        return dict(kind="Digital", hook=f"{pct(it)} of people in {n} use the internet.\n{tail}", src=f"{SRC}, {iy}")
    return dict(kind="Cities", hook=f"{pct(ur)} of {n}'s people live in cities.\nCities are where new markets are born.", src=f"{SRC}, {uy}")

BLOCS = {
 "AfCFTA": ("the African Continental Free Trade Area", ORDER, "The world's largest free trade area by number of countries."),
 "ECOWAS": ("the Economic Community of West African States", "BEN CPV CIV GMB GHA GIN GNB LBR NGA SEN SLE TGO".split(), "Free movement of people and goods across West Africa."),
 "AES": ("the Alliance of Sahel States", "BFA MLI NER".split(), "Three landlocked countries that left ECOWAS in 2025."),
 "WAEMU": ("the West African Economic and Monetary Union", "BEN BFA CIV GNB MLI NER SEN TGO".split(), "8 countries, 1 currency: the West African CFA franc."),
 "CEMAC": ("the Central African Economic and Monetary Community", "CMR CAF TCD COG GNQ GAB".split(), "6 countries sharing the Central African CFA franc."),
 "ECCAS": ("the Economic Community of Central African States", "AGO BDI CMR CAF TCD COD COG GNQ GAB RWA STP".split(), "Central Africa's widest economic community."),
 "EAC": ("the East African Community", "BDI KEN RWA SSD TZA UGA COD SOM".split(), "A customs union and common market in East Africa."),
 "SADC": ("the Southern African Development Community", "AGO BWA COM COD SWZ LSO MDG MWI MUS MOZ NAM SYC ZAF TZA ZMB ZWE".split(), "16 countries from Cape Town to Kinshasa."),
 "SACU": ("the Southern African Customs Union", "BWA LSO NAM ZAF SWZ".split(), "One of the oldest customs unions in the world, founded in 1910."),
 "COMESA": ("the Common Market for Eastern and Southern Africa", "BDI COM COD DJI EGY ERI SWZ ETH KEN LBY MDG MWI MUS RWA SYC SOM SDN TUN UGA ZMB ZWE".split(), "From Tunisia to Eswatini: 21 member countries."),
 "IGAD": ("the Intergovernmental Authority on Development", "DJI ERI ETH KEN SOM SSD SDN UGA".split(), "The Horn of Africa's regional bloc."),
 "AMU": ("the Arab Maghreb Union", "DZA LBY MRT MAR TUN".split(), "North Africa's union, still one of the least integrated."),
}
def bstats(m):
    pop = sum(data[c]["SP.POP.TOTL"][0] for c in m); gdp = sum(data[c]["NY.GDP.MKTP.CD"][0] for c in m if "NY.GDP.MKTP.CD" in data[c])
    big = max((c for c in m if "NY.GDP.MKTP.CD" in data[c]), key=lambda c: data[c]["NY.GDP.MKTP.CD"][0])
    return pop, gdp, big, data[big]["NY.GDP.MKTP.CD"][0] / gdp * 100
def memberof(c):
    return [b for b in BLOCS if b != "AfCFTA" and c in BLOCS[b][1]]
def p6(c, k):
    n = nm(c); bl = memberof(c)
    if not bl: return dict(kind="Bloc", hook=f"{n} is not in any big regional bloc.\nThe AfCFTA opens 53 other markets.", src="")
    best = max(bl, key=lambda b: bstats(BLOCS[b][1])[0]); pop = bstats(BLOCS[best][1])[0]
    names = " and ".join(bl[:2]) if len(bl) <= 2 else ", ".join(bl[:-1]) + " and " + bl[-1]
    return dict(kind="Bloc", hook=f"{n} is a member of {names}.\nThat's a market of {people(pop)} people next door.", src="Source: World Bank population data, 2024")

def bloc_posts(b):
    full, m, fact = BLOCS[b]; pop, gdp, big, share = bstats(m)
    return [dict(kind="Bloc", hook=f"{b}: {len(m)} countries and {people(pop)} people.\nTogether, about {money(gdp)} in GDP.", src="Source: World Bank, 2024"),
            dict(kind="Bloc", hook=f"{nm(big)} alone is {share:.0f}% of {b}'s economy.\nOne giant, many small markets.", src="Source: World Bank, 2024"),
            dict(kind="Bloc", hook=f"{b} = {full}.\n{fact}", src="")]
posts = []; bl = [p for b in BLOCS for p in bloc_posts(b)]
for p, b in zip(bl, [b for b in BLOCS for _ in range(3)]): p.update(country=b, iso=b)
bi = 0
for i, c in enumerate(ORDER):
    for f in (p1, p2, p3, p4, p5, p6):
        p = f(c, i); p.update(country=nm(c), iso=c); posts.append(p)
        if len(posts) % 10 == 9 and bi < len(bl): posts.append(bl[bi]); bi += 1
posts += bl[bi:]
assert len(posts) == 360, len(posts)
json.dump(posts, open("/home/user/valentine/africa54/posts_360.json", "w"), ensure_ascii=False, indent=1)
for p in posts[:20]: print(p["country"], "|", p["hook"].replace("\n", " / "), "|", p["src"])
for p in bl: print(p["country"], "|", p["hook"].replace("\n", " / "))
