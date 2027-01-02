"""Day 4 Ghana: edit list for a54_final.py (raw take ghana.mp4 from Drive 04 Ghana)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day04_Ghana_Cocoa"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.25, 0.08
SRC = {"a": ("ghana.mp4", "ghana.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"beans": ("footage/mk_40797.mp4", 1.0), "paste": ("footage/mk_41112.mp4", 1.0), "bars": ("footage/mk_26597.mp4", 2.0),
         "soap": ("footage/mk_2812.mp4", 1.0), "port": ("footage/mk_4450.mp4", 5.0)}.items()}
K = "Ghana"
EDL = [
 dict(src="a", r=[(11.66, 16.92)], shot="A", sfx=["boom"], top=("#2 cocoa producer on Earth", "but the chocolate money is made in Europe")),
 dict(src="a", r=[(18.42, 20.9)], onset=True, shot="V", foot="beans", label="GHANA", sfx=["paper_rip"], top=("771,000 tonnes", "of cocoa this season")),
 dict(src="a", r=[(21.54, 24.62)], shot="A", sfx=["pop"], top=("Only about 1/3", "is processed at home")),
 dict(src="a", r=[(25.31, 29.38)], shot="V", foot="port", label="NEW TARGET", sfx=["ka_ching"], top=("50% processed locally", "starting this season")),
 dict(src="a", r=[(33.54, 43.02)], shot="A", sfx=["riser"], top=("3 ways to ride the wave", "#3 is already in your bathroom")),
 dict(src="a", r=[(74.96, 78.88)], shot="A", sfx=["pop", "whoosh"], progress=(1, 3), top=("1. Cocoa butter, paste & powder", "for food makers")),
 dict(src="a", r=[(79.22, 83.0)], shot="V", foot="paste", label="EGYPT", progress=(1, 3), sfx=["ka_ching"], top=("$12M", "of Ghana cocoa paste")),
 dict(src="a", r=[(84.38, 90.54)], shot="V", foot="bars", label="MADE IN GHANA", progress=(2, 3), sfx=["pop", "whoosh"],
      top=("2. Made-in-Ghana chocolate", "for the diaspora, hotels & airports")),
 dict(src="a", r=[(132.8, 135.52)], shot="A", sfx=["pop", "whoosh"], progress=(3, 3), top=("3. Cocoa waste", "is a gold mine")),
 dict(src="a", r=[(135.74, 141.82)], shot="V", foot="soap", label="BLACK SOAP", progress=(3, 3),
      top=("Pod husks: potash for black soap", "shells: animal feed & fertiliser")),
 dict(src="a", r=[(142.86, 144.5), (146.9, 150.14), (150.46, 153.02)], exact=True, shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("GEPA", "Export support (Ghana Export Promotion Authority)", "gepaghana.org"),
                                          ("COCOBOD", "Ghana Cocoa Board: cocoa licences", "cocobod.gh")], None, "Full links in the caption")),
 dict(src="a", r=[(184.74, 188.66), (195.92, 201.48)], exact=True, shot="C", sfx=["ka_ching"],
      card=("list", K, "Export finance", [("Ghana EXIM Bank", "Pre-export finance & invoice discounting", "eximbankghana.com")], None, "Full links in the caption")),
 dict(src="a", r=[(202.42, 216.0)], shot="C", sfx=["riser", "pop"],
      caption="The tip of the day: please know your Incoterms. FOB means the buyer pays the ship. CIF means you pay the ship and the insurance. Price it right.",
      card=("docs", K, "Tip of the day: know your Incoterms", [
        ("FOB · Free On Board", "the buyer pays the ship"), ("CIF · Cost, Insurance & Freight", "you pay the ship and the insurance"),
        ("Price it right", "add freight + insurance to every CIF quote"), ("Write it in the contract", "e.g. \"FOB Tema, Incoterms 2020\""),
        ("Match your letter of credit", "contract, invoice and LC must agree"), ("Not sure? Ask your bank", "before you send the quote")],
        "Screenshot this, or comment INCOTERMS for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(230.88, 234.38)], shot="B", card=("word", "Ghana doesn't need more beans.", "It needs more processing.")),
 dict(src="a", r=[(234.82, 237.36)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Côte d'Ivoire")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 4, "Côte d'Ivoire", "INCOTERMS", "Comment", "and I'll send you the checklist")),
]
FIX = {"bills.": "beans.", "Kojiwa.": "Côte d'Ivoire.", "Putt": "Pod", "animal": "animals", "tons": "tonnes",
       "pre-esport": "pre-export", "inverse": "invoice", "Eximbank.": "EXIM Bank.", "Eximbank": "EXIM Bank", "board,": "Board,",
       "cocoa board,": "COCOBOD,", "airport.": "airports."}
