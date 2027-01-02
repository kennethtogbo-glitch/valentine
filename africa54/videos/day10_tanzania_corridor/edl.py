"""Day 10 Tanzania: edit list for a54_final.py (raw take tanzania.mp4 from Drive 10 Tanzania)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day10_Tanzania_Corridor"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("tanzania.mp4", "tanzania.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"port": ("footage/mk_4450.mp4", 5.0), "trucks": ("footage/mk_36293.mp4", 1.0), "cashew": ("footage/mk_14323.mp4", 1.0),
         "avocado": ("footage/mk_3692.mp4", 1.0)}.items()}
K = "Tanzania"
EDL = [
 dict(src="a", r=[(0.92, 6.04)], shot="A", sfx=["boom"], top=("Dar es Salaam port", "serves 6 landlocked neighbours")),
 dict(src="a", r=[(6.56, 11.2)], shot="A", sfx=["pop"], top=("Zambia · Malawi · Rwanda", "Burundi · Uganda · DR Congo")),
 dict(src="a", r=[(11.7, 13.1), (16.6, 20.16)], exact=True, shot="V", foot="port", label="DAR ES SALAAM", sfx=["paper_rip"],
      top=("Millions of tonnes", "of their trade, every year")),
 dict(src="a", r=[(20.74, 25.32)], shot="A", sfx=["ka_ching"], top=("Move it, store it, finance it", "and you win")),
 dict(src="a", r=[(25.82, 33.72)], shot="A", sfx=["riser"], top=("3 ways in", "#3 is green & very popular in India")),
 dict(src="a", r=[(34.1, 39.7)], shot="V", foot="trucks", label="CENTRAL CORRIDOR", sfx=["pop", "whoosh"], progress=(1, 3),
      top=("1. Logistics", "warehouses, trucks & clearing")),
 dict(src="a", r=[(40.4, 44.28)], shot="V", foot="cashew", label="PROCESS BEFORE EXPORT", sfx=["pop", "whoosh"], progress=(2, 3),
      top=("2. Cashew & sesame", "processed before export")),
 dict(src="a", r=[(44.98, 53.18)], shot="V", foot="avocado", label="EUROPE · INDIA", sfx=["pop", "whoosh"], progress=(3, 3),
      top=("3. Avocados", "exports growing fast")),
 dict(src="a", r=[(53.58, 66.08)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("TanTrade", "Export support (Tanzania Trade Development Authority)", "tantrade.go.tz"),
                                          ("Tanzania Investment Centre", "Register your business", "tic.go.tz")], None, "Full links in the caption")),
 dict(src="a", r=[(66.54, 78.16)], shot="C", sfx=["ka_ching"],
      card=("list", K, "Finance", [("Tanzania Agricultural Development Bank", "Agribusiness loans", "tadb.co.tz"),
                                   ("CRDB Bank", "Export financing solutions", "crdbbank.co.tz")], None, "Ask your bank what they offer")),
 dict(src="a", r=[(85.54, 96.96)], shot="C", sfx=["riser", "pop"],
      card=("docs", K, "Tip of the day: fresh produce", [
        ("Phytosanitary certificate", "needed for every fresh produce shipment"), ("Issued by TPHPA", "Tanzania Plant Health & Pesticides Authority"),
        ("Without it, nothing leaves", "your avocados stay at the port"), ("Register your farm & packhouse", "before the season starts"),
        ("Check the buyer's rules", "EU and India have their own standards"), ("Book the inspection early", "before the truck leaves the farm")],
        "Screenshot this, or comment FRESH for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(98.28, 101.26)], shot="B", card=("word", "Tanzania isn't just a country.", "It's a corridor.")),
 dict(src="a", r=[(101.8, 107.48)], shot="A", sfx=["ka_ching"], top=("The corridor opportunity", "Africa's next decade")),
 dict(src="a", r=[(107.88, 110.1)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Angola")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 10, "Angola", "FRESH", "Comment", "and I'll send you the checklist")),
]
FIX = {"Thalesalam": "Dar es Salaam", "neighbors,": "neighbours,", "Deer": "DR", "tons": "tonnes", "pass": "pass", "-through": "through", "To": "To",
       "Tantrade": "TanTrade", "Center": "Centre", "product": "produce", "needs": "needs a", "Angol.": "Angola."}
