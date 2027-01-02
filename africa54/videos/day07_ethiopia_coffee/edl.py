"""Day 7 Ethiopia: edit list for a54_final.py (raw take ethiopia.mp4 from Drive 07 Ethiopia)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day07_Ethiopia_Coffee"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("ethiopia.mp4", "ethiopia.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"beans": ("footage/mk_4982.mp4", 1.0), "roaster": ("footage/mk_26702.mp4", 1.0), "sewing": ("footage/mk_12527.mp4", 1.0),
         "cattle": ("footage/mk_9912.mp4", 1.0)}.items()}
K = "Ethiopia"
EDL = [
 dict(src="a", r=[(0.92, 6.96)], shot="A", sfx=["boom"], top=("Coffee was born in Ethiopia", "still Africa's biggest producer")),
 dict(src="a", r=[(7.44, 10.84)], shot="A", sfx=["pop"], top=("130M+ people", "")),
 dict(src="a", r=[(14.54, 18.96)], shot="V", foot="beans", label="ETHIOPIA", sfx=["ka_ching"], top=("~$1.4B", "of coffee exports a year")),
 dict(src="a", r=[(20.58, 25.74)], shot="A", sfx=["whoosh"], top=("Shipped as green beans", "the roasting money is made elsewhere")),
 dict(src="a", r=[(26.3, 33.3)], shot="A", sfx=["riser"], top=("3 ways in", "#3 walks on four legs")),
 dict(src="a", r=[(33.44, 40.06)], shot="V", foot="roaster", label="GULF · ASIA · DIASPORA", sfx=["pop", "whoosh"], progress=(1, 3),
      top=("1. Roasted & specialty coffee", "packed in Ethiopia")),
 dict(src="a", r=[(40.48, 46.82)], shot="V", foot="sewing", label="INDUSTRIAL PARKS", sfx=["pop", "whoosh"], progress=(2, 3),
      top=("2. Garments & textiles", "from Ethiopia's industrial parks")),
 dict(src="a", r=[(47.16, 49.06)], shot="A", sfx=["pop", "whoosh"], progress=(3, 3), top=("3. Leather", "")),
 dict(src="a", r=[(52.8, 62.52)], shot="V", foot="cattle", label="SHOES · BAGS · GLOVES", progress=(3, 3),
      top=("One of Africa's biggest herds", "shoes, bags & gloves")),
 dict(src="a", r=[(62.82, 78.46)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("Ethiopian Coffee & Tea Authority", "Export licence, before anything else", "ecta.gov.et"),
                                          ("Ethiopian Investment Commission", "Support to set up and export", "invest-ethiopia.com")], None, "Full links in the caption")),
 dict(src="a", r=[(86.8, 97.36)], shot="C", sfx=["ka_ching"],
      card=("list", K, "Export finance", [("Development Bank of Ethiopia", "Export & manufacturing finance", "dbe.com.et"),
                                          ("Commercial Bank of Ethiopia", "Pre-export finance", "combanketh.et")], None, "Ask your bank what they offer")),
 dict(src="a", r=[(102.7, 119.5)], shot="C", sfx=["riser", "pop"],
      caption="The tip of the day: selling coffee to Europe? The EU deforestation rule means you must prove where every bag was grown. Keep your farm GPS data. That GPS data is a gold mine when you ship from Ethiopia to Europe.",
      card=("docs", K, "Tip of the day: selling coffee to Europe", [
        ("EU deforestation rule (EUDR)", "covers coffee sold in the EU"), ("Prove where every bag was grown", "farm location for every lot"),
        ("Keep farm GPS data", "plot coordinates for every farm"), ("Keep the paper trail", "farm, washing station, exporter"),
        ("Share it with your EU buyer", "they file the due-diligence statement"), ("Ask ECTA and your buyer", "what proof they need")],
        "Screenshot this, or comment GPS for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(120.02, 127.16)], shot="B", card=("word", "Ethiopia doesn't need more beans.", "It needs more roasters.")),
 dict(src="a", r=[(127.56, 129.78)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Morocco")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 7, "Morocco", "GPS", "Comment", "and I'll send you the checklist")),
]
FIX = {"lives": "leaves", "forelegs.": "four legs.", "government": "garments", "natural": "industrial", "textile": "textiles",
       "the Africa's": "Africa's", "crumb.": "grown.", "bins.": "beans.", "license": "licence"}
