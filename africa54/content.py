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


import statistics
def demo(c):
    n = nm(c); return {"NGA":"Nigerians","EGY":"Egyptians","ZAF":"South Africans","KEN":"Kenyans","GHA":"Ghanaians","ETH":"Ethiopians","SEN":"Senegalese","MAR":"Moroccans"}.get(c, f"people in {n}")
CRMED = statistics.median(data[c]["FS.AST.PRVT.GD.ZS"][0] for c in ORDER if "FS.AST.PRVT.GD.ZS" in data[c])

def p1(c, k):
    n = nm(c); pop, py = v(c, "SP.POP.TOTL"); gdp, gy = v(c, "NY.GDP.MKTP.CD"); e = EXP[c]
    V = [f"{people(pop)} customers.\nMost businesses in {n} still sell to one city.",
         f"{n} is not poor.\nIt ships out {e}, then buys the value back.",
         f"{people(pop)} people. Top export: {e}.\nImagine what happens when they start processing it.",
         f"Everyone talks about {e} in {n}.\nSmart money talks about what comes after."]
    if gdp: V.append(f"{n} is a {money(gdp)} economy.\nAnd most of it never crosses a border.")
    return dict(kind="Market", hook=V[k % len(V)], src=f"{SRC}, {max(y for y in [py, gy] if y)}")

def p2(c, k):
    n = nm(c); cands = []
    u, uy = v(c, "SP.POP.0014.TO.ZS"); r, ry = v(c, "BX.TRF.PWKR.CD.DT"); gdp, _ = v(c, "NY.GDP.MKTP.CD")
    fu, fy = v(c, "TX.VAL.FUEL.ZS.UN"); mm, my = v(c, "TX.VAL.MMTL.ZS.UN"); fo, foy = v(c, "TX.VAL.FOOD.ZS.UN"); g, gy = v(c, "NY.GDP.MKTP.KD.ZG")
    ag, agy = v(c, "NV.AGR.TOTL.ZS")
    if r and gdp and (r / gdp > 0.05 or r > 2e9): cands.append((3, f"The diaspora sends {n} {money(r)} a year.\nWe spend it. We could build with it.", ry))
    if fu and fu >= 60: cands.append((3, f"{pct(fu)} of {n}'s exports are fuel.\nWhen oil sneezes, {n} catches a cold.", fy))
    if mm and mm >= 40: cands.append((3, f"{n} digs it up. Ships it out. Buys it back.\n{pct(mm)} of its exports are raw ores and metals.", my))
    if fo and fo >= 50: cands.append((2, f"{pct(fo)} of {n}'s exports are food.\nRaw. Unbranded. Someone else's logo makes the money.", foy))
    if g and g >= 5: cands.append((2, f"{n} grew {g:.1f}% in {gy}.\nYour bank still asks you for a land title.", gy))
    if u and u >= 40: cands.append((2, f"{pct(u)} of {demo(c)} are under 15.\nIn 10 years they're your customers. Are you ready?", uy))
    if ag and ag >= 25: cands.append((1, f"Farming is {pct(ag)} of {n}'s economy.\nThe farmer works the hardest. And earns the least.", agy))
    if u: cands.append((0, f"{pct(u)} of {demo(c)} are under 15.\nThe next big brand there hasn't been built yet.", uy))
    cands.sort(key=lambda t: -t[0]); pick = cands[k % min(2, len(cands))] if len(cands) > 1 else cands[0]
    return dict(kind="Paradox", hook=pick[1], src=f"{SRC}, {pick[2]}")

def p3(c, k):
    n = nm(c); cr, cy = v(c, "FS.AST.PRVT.GD.ZS"); ac, ay = v(c, "FX.OWN.TOTL.ZS")
    if c != "ZAF" and cr and cr < 35:
        V = [f"Bank credit in {n}: {pct(cr)} of GDP.\nIn South Africa: 85%. Same continent. Different game.",
             f"Banks in {n} lend just {pct(cr)} of GDP to the private sector.\nYour idea isn't the problem. Your file is."]
        return dict(kind="Finance", hook=V[k % 2], src=f"{SRC}, {cy}")
    if ac and ac < 65:
        no = 100 - ac
        return dict(kind="Finance", hook=f"{pct(no)} of adults in {n} have no account.\nNo account. No history. No loan.", src=f"{SRC} (Global Findex), {ay}")
    if cr:
        return dict(kind="Finance", hook=f"Banks in {n} lend {pct(cr)} of GDP.\nThe money is there. So why can't you get it?", src=f"{SRC}, {cy}")
    ur, uy = v(c, "SP.URB.TOTL.IN.ZS")
    return dict(kind="Finance", hook=f"{100-ur:.0f}% of {demo(c)} live outside cities.\nThe bank rarely goes where the farmers are.", src=f"{SRC}, {uy}")

def p4(c, k):
    n = nm(c); ex, ey = v(c, "NE.EXP.GNFS.ZS")
    if not ex:
        fu, fy = v(c, "TX.VAL.FUEL.ZS.UN"); fo, foy = v(c, "TX.VAL.FOOD.ZS.UN")
        if fu and fu > 30: return dict(kind="Trade", hook=f"{pct(fu)} of {n}'s goods exports are fuel.\nOne product. One price. One big risk.", src=f"{SRC}, {fy}")
        if fo and fo > 30: return dict(kind="Trade", hook=f"{pct(fo)} of {n}'s goods exports are food.\nFeed the region before you feed the world.", src=f"{SRC}, {foy}")
        pop, py = v(c, "SP.POP.TOTL")
        return dict(kind="Trade", hook=f"{people(pop)} people in {n}.\nAlmost no data on what it exports. Risky? Or wide open?", src=f"{SRC}, {py}")
    if ex < 20: h = f"Only {pct(ex)} of {n}'s economy is exports.\nThe world is a customer {n} barely serves."
    elif ex > 40: h = f"{pct(ex)} of {n}'s economy is exports.\nOne price drop, and everything shakes."
    else: h = f"Exports: {pct(ex)} of {n}'s economy.\nEvery new exporter is a new job factory."
    return dict(kind="Trade", hook=h, src=f"{SRC}, {ey}")

def p5(c, k):
    n = nm(c); it, iy = v(c, "IT.NET.USER.ZS"); ur, uy = v(c, "SP.URB.TOTL.IN.ZS")
    if it and it < 40: return dict(kind="Digital", hook=f"Only {pct(it)} of {demo(c)} are online.\nThat's not a problem. That's an empty market.", src=f"{SRC}, {iy}")
    if it: return dict(kind="Digital", hook=f"{pct(it)} of {demo(c)} are online.\nIs your business?", src=f"{SRC}, {iy}")
    return dict(kind="Digital", hook=f"{pct(ur)} of {demo(c)} live in cities.\nThe next market is being born there.", src=f"{SRC}, {uy}")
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

BFACT = {"AfCFTA": "54 countries signed up to trade freely.\nMost small businesses have never used it.",
 "ECOWAS": "Free movement across West Africa.\nOn paper. Ask any truck driver at the border.",
 "AES": "Three landlocked countries walked out of ECOWAS.\nTrade doesn't stop at politics. Neither should you.",
 "WAEMU": "8 countries. 1 currency.\nAnd they still trade more with Europe than with each other.",
 "CEMAC": "6 countries share one currency.\nSo why is it still so hard to trade between them?",
 "ECCAS": "Central Africa has forests, oil and minerals.\nWhat it's missing is roads between neighbours.",
 "EAC": "East Africa built a common market.\nNow it needs businesses brave enough to use it.",
 "SADC": "16 countries from Cape Town to Kinshasa.\nOne of the biggest opportunities nobody talks about.",
 "SACU": "The world's oldest customs union is African.\nFounded in 1910. Still running.",
 "COMESA": "21 countries, from Tunisia to Eswatini.\nMost exporters only know one of them.",
 "IGAD": "The Horn of Africa sits on the world's busiest sea route.\nWho is capturing that trade?",
 "AMU": "North Africa shares a language, a coast and a history.\nYet its countries barely trade with each other."}
def bstats(m):
    pop = sum(data[c]["SP.POP.TOTL"][0] for c in m); gdp = sum(data[c]["NY.GDP.MKTP.CD"][0] for c in m if "NY.GDP.MKTP.CD" in data[c])
    big = max((c for c in m if "NY.GDP.MKTP.CD" in data[c]), key=lambda c: data[c]["NY.GDP.MKTP.CD"][0])
    return pop, gdp, big, data[big]["NY.GDP.MKTP.CD"][0] / gdp * 100
def memberof(c): return [b for b in BLOCS if b != "AfCFTA" and c in BLOCS[b][1]]
def p6(c, k):
    n = nm(c); bl = memberof(c); pop, _ = v(c, "SP.POP.TOTL")
    if not bl: return dict(kind="Bloc", hook=f"{n} sits outside the big regional blocs.\nThe AfCFTA just gave it 53 new doors.", src="")
    best = max(bl, key=lambda b: bstats(BLOCS[b][1])[0]); bp = bstats(BLOCS[best][1])[0]
    return dict(kind="Bloc", hook=f"{n}'s market isn't {people(pop)} people.\nThanks to {best}, it's {people(bp)}.", src="Source: World Bank population data, 2024")
def bloc_posts(b):
    full, m, fact = BLOCS[b]; pop, gdp, big, share = bstats(m)
    return [dict(kind="Bloc", hook=f"{people(pop)} people. {len(m)} countries. One bloc: {b}.\nMost businesses still sell to one city.", src="Source: World Bank, 2024"),
            dict(kind="Bloc", hook=(f"{nm(big)} is {share:.0f}% of {b}'s economy.\nEveryone else is fighting for the rest." if share >= 30 else
                 f"Africa's biggest economy, {nm(big)}, is only {share:.0f}% of the {b}.\nNo single giant. Room for everyone."), src="Source: World Bank, 2024"),
            dict(kind="Bloc", hook=BFACT[b], src="")]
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
