import sys, json, datetime, importlib, os, zipfile, hashlib, subprocess
sys.path.insert(0, "months")
mod, mnum, startday = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
POSTS = importlib.import_module(mod).POSTS if mod != "rest" else importlib.import_module("rest").month(mnum)
BLOCS = {"AfCFTA","ECOWAS","AES","WAEMU","CEMAC","ECCAS","EAC","SADC","SACU","COMESA","IGAD","AMU"}
d0 = datetime.date(2027, mnum, 1); mname = d0.strftime("%m-%B")
out = f"out/{mname}"; os.makedirs(out, exist_ok=True)
items = []
for k, (country, iso, hook, more, q, src) in enumerate(POSTS):
    day = startday + k; d = d0 + datetime.timedelta(days=k)
    tagc = "#" + "".join(ch for ch in country.replace("'", "") if ch.isalnum())
    tags = f"{tagc} #Africa #AfricanBusiness #TradeFinance #AfCFTA #TradeTalks" if country != "Africa" else "#Africa #AfricanBusiness #TradeFinance #AfCFTA #TradeTalks"
    cap = f"{hook.replace(chr(10), ' ')}\n\n{more}\n\n💬 {q}\n🔁 Share this with someone doing business in Africa.\n\n" + (f"{src}\n\n" if src else "") + tags
    items.append(dict(country=country, iso=iso, hook=hook, src=src, day=day, date=d.isoformat(), caption=cap, allblack=True, file=f"{d.isoformat()}_Day{day:03d}_{iso}.png"))
json.dump(items, open(f"{out}/items.json", "w"), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, "make_posts.py", f"{out}/items.json", f"{out}/"], check=True)
items = json.load(open(f"{out}/items.json"))
txt = "\n\n".join(f"===== DAY {p['day']:03d} · {p['date']} · {p['country']} · {p['file']} =====\n{p['caption']}" for p in items)
open(f"{out}/Captions_{mname}_2027.txt", "w").write(txt)
z = f"out/Africa_in_54_Posts_{mname}_2027.zip"
with zipfile.ZipFile(z, "w") as f:
    for p in items: f.write(f"{out}/{p['file']}", p["file"])
    f.writestr(f"Captions_{mname}_2027.txt", txt)
for fn in [z, f"{out}/Captions_{mname}_2027.txt"]: print(os.path.abspath(fn), round(os.path.getsize(fn)/1e6, 2), hashlib.sha256(open(fn, "rb").read()).hexdigest())
print("next day", startday + len(items))
