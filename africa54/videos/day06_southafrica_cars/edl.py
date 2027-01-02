"""Day 6 South Africa: edit list for a54_final.py (raw take southafrica.mp4 from Drive 06 South Africa)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day06_SouthAfrica_Cars"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("southafrica.mp4", "southafrica.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"parts": ("footage/mk_49346.mp4", 1.0), "mall": ("footage/mk_25516.mp4", 1.0), "citrus": ("footage/mk_3699.mp4", 1.0),
         "truck": ("footage/mk_28787.mp4", 1.0), "port": ("footage/mk_4450.mp4", 5.0)}.items()}
K = "South Africa"
EDL = [
 dict(src="a", r=[(0.62, 8.7)], shot="A", sfx=["boom"], top=("Africa's #1 car maker", "and most are shipped abroad")),
 dict(src="a", r=[(9.28, 13.06)], shot="V", foot="port", label="SOUTH AFRICA", sfx=["paper_rip"], top=("~600,000 vehicles", "every single year")),
 dict(src="a", r=[(13.42, 19.06)], shot="A", sfx=["pop"], top=("Thousands of parts per car", "and many are still imported")),
 dict(src="a", r=[(19.66, 29.0)], shot="A", sfx=["riser"], top=("3 ways into the gap", "#3 is in your fruit bowl")),
 dict(src="a", r=[(29.0, 37.0)], shot="V", foot="parts", label="GAUTENG · EASTERN CAPE", sfx=["pop", "whoosh"], progress=(1, 3),
      top=("1. Car parts", "seats, wiring, rubber, plastics")),
 dict(src="a", r=[(37.68, 44.14)], shot="V", foot="mall", label="SA RETAILERS", sfx=["pop", "whoosh"], progress=(2, 3),
      top=("2. Supply SA retailers", "they need regional suppliers")),
 dict(src="a", r=[(44.62, 50.24)], shot="A", sfx=["pop", "whoosh"], progress=(3, 3), top=("3. Citrus", "SA is a top citrus exporter")),
 dict(src="a", r=[(50.68, 55.48)], shot="V", foot="citrus", label="PACKAGING · COLD CHAIN", progress=(3, 3), top=("It needs packaging,", "cold chain & logistics")),
 dict(src="a", r=[(64.84, 81.06)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("the dtic", "Dept of Trade, Industry & Competition: export help", "thedtic.gov.za"),
                                          ("Wesgro", "Western Cape: trade missions", "wesgro.co.za"),
                                          ("Trade & Investment KwaZulu-Natal", "KZN: trade missions", "tikzn.co.za")], None, "Full links in the caption")),
 dict(src="a", r=[(88.2, 100.86)], shot="C", sfx=["ka_ching"],
      card=("list", K, "Export finance", [("ECIC", "Export credit insurance", "ecic.co.za"),
                                          ("IDC", "Manufacturing finance", "idc.co.za")], None, "Full links in the caption")),
 dict(src="a", r=[(101.6, 114.46)], shot="C", sfx=["riser", "pop"],
      card=("docs", K, "Tip of the day: register with SARS", [
        ("Register with SARS as an exporter", "before your first shipment"), ("Get your customs code", "no code, no export"),
        ("Set up your SARS eFiling profile", "customs & excise"), ("Prepare your documents", "commercial invoice, packing list"),
        ("Certificate of origin", "for duty-free SADC & AfCFTA trade"), ("Ask about export credit insurance", "ECIC covers non-payment risk")],
        "Screenshot this, or comment SARS for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(115.1, 119.44)], shot="B", card=("word", "South Africa doesn't just sell to Africa.", "It buys from Africa too.")),
 dict(src="a", r=[(119.84, 124.12)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Ethiopia")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 6, "Ethiopia", "SARS", "Comment", "and I'll send you the checklist")),
]
FIX = {"Goteng": "Gauteng", "type": "tap", "sport": "export", "West": "Wesgro,", "Grove": "", "Co-Azul": "KwaZulu-",
       "Citrus.": "citrus.", "Citrus": "citrus", "Africa's": "Africa", "custom": "customs", "Everyone": "Every one", "wiring": "wiring,"}
