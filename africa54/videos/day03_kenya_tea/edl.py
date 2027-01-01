"""Day 3 Kenya: edit list for a54_final.py (raw take kenya.mp4 from Drive 03 Kenya)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day03_Kenya_Tea"
HDR, SHIFT = False, 400
SRC = {"a": ("kenya.mp4", "kenya.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"pickers": ("footage/mk_11973.mp4", 4.0), "leaves": ("footage/mk_20824.mp4", 0.5), "pour": ("footage/mk_9267.mp4", 3.0),
         "shelf": ("footage/mk_25438.mp4", 3.0), "port": ("footage/mk_4450.mp4", 5.0)}.items()}
K = "Kenya"
EDL = [
 dict(src="a", r=[(0.0, 8.4)], shot="A", sfx=["boom"], top=("#1 black tea exporter", "and 96% leaves in bulk sacks"), fix={"of": "of it"}),
 dict(src="a", r=[(10.56, 14.0)], shot="V", foot="pickers", label="KENYA", sfx=["paper_rip"], top=("652M kilos", "of tea exported last year")),
 dict(src="a", r=[(14.52, 18.78)], shot="A", sfx=["ka_ching"], top=("KSh 187B", "about $1.4B")),
 dict(src="a", r=[(19.24, 24.28)], shot="V", foot="port", label="SHIPPED IN BULK", sfx=["whoosh"], top=("Blended & branded abroad", "and sold for far more")),
 dict(src="a", r=[(25.0, 35.84)], shot="A", sfx=["riser"], top=("3 ways to keep more of the money", "#3 is the one nobody talks about")),
 dict(src="a", r=[(45.56, 50.92)], shot="A", sfx=["pop", "whoosh"], progress=(1, 3), top=("1. Branded, packaged tea", "for Egypt & Pakistan")),
 dict(src="a", r=[(51.26, 54.34)], shot="V", foot="pour", label="EGYPT · PAKISTAN", progress=(1, 3), top=("Kenya's 2 biggest buyers", "")),
 dict(src="a", r=[(55.18, 64.46)], shot="C", sfx=["pop", "whoosh"], progress=(2, 3),
      card=("way", K, 2, 3, "Specialty tea", "Purple, green and orthodox tea for premium shelves that pay more per kilo.", "globe", ("Europe", "Gulf"))),
 dict(src="a", r=[(64.94, 71.56)], shot="C", sfx=["pop", "whoosh"], progress=(3, 3),
      card=("way", K, 3, 3, "Tea bags & ready-to-drink", "For African supermarkets, with lower AfCFTA tariffs inside Africa.", "factory", ("Tea bags", "Iced tea", "AfCFTA"))),
 dict(src="a", r=[(75.38, 78.54)], shot="V", foot="shelf", label="AFRICAN SUPERMARKETS", sfx=["whoosh"], top=("How to start", "")),
 dict(src="a", r=[(79.1, 96.84)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("Tea Board of Kenya", "Licence to process & export tea", "teaboard.or.ke"), ("KEPROBA", "Packaging & branding support", "makeitkenya.go.ke")], None, "Full links in the caption")),
 dict(src="a", r=[(97.46, 102.34)], shot="A", sfx=["ka_ching"], top=("Pre-export finance", "against a confirmed order")),
 dict(src="a", r=[(102.34, 112.54)], shot="V", foot="leaves", label="TEA EXHIBITIONS", top=("Go to tea exhibitions", "get buyers & confirmed orders")),
 dict(src="a", r=[(122.9, 133.58)], shot="C", sfx=["riser", "pop"],
      card=("docs", K, "Protect your tea brand", [
        ("Register your brand with KIPI", "Kenya Industrial Property Institute"), ("Register before you ship", "not after your first order"),
        ("Register in every country you sell to", "Egypt, Pakistan, the Gulf, Europe"), ("Same name, logo and label", "on every pack and every market"),
        ("Tea Board of Kenya licence", "for processing and export"), ("Confirmed order + pre-export finance", "ask your bank")],
        "Screenshot this, or comment BRAND for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(134.12, 137.7)], shot="B", card=("word", "Kenya doesn't need more tea.", "It needs more brands.")),
 dict(src="a", r=[(138.12, 140.2)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Ghana")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 3, "Ghana", "BRAND", "Comment", "and I'll send you the checklist")),
]
FIX = {"bark": "bulk", "bias.": "buyers.", "bias": "buyers", "Kenyans": "Kenya's", "Kenyan": "Kenya's", "octodos": "orthodox", "FCFT": "AfCFTA",
       "supermarket": "supermarkets", "pre-sport": "pre-export", "K-Proba,": "KEPROBA,", "sport.": "export.", "license": "licensed",
       "exhibition": "exhibitions", "order": "orders"}
