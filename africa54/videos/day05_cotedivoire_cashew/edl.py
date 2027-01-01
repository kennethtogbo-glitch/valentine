"""Day 5 Côte d'Ivoire: edit list for a54_final.py (raw take cotedivoire.mp4 from Drive 05 Côte d'Ivoire)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day05_CotedIvoire_Cashew"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("cotedivoire.mp4", "cotedivoire.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"cashew": ("footage/mk_14323.mp4", 1.0), "falling": ("footage/mk_26594.mp4", 1.0), "port": ("footage/mk_4450.mp4", 5.0),
         "warehouse": ("footage/mk_23011.mp4", 1.0)}.items()}
K = "Côte d'Ivoire"
EDL = [
 dict(src="a", r=[(0.8, 5.9)], shot="A", sfx=["boom"], top=("#1 raw cashew grower", "more than any country on Earth")),
 dict(src="a", r=[(6.64, 9.18)], shot="V", foot="cashew", label="CÔTE D'IVOIRE", sfx=["paper_rip"], top=("1.5M tonnes", "of raw cashew last year")),
 dict(src="a", r=[(9.9, 16.4)], shot="A", sfx=["ka_ching"], top=("43% processed at home", "up from about 1/5 a few years ago")),
 dict(src="a", r=[(17.1, 23.4)], shot="V", foot="warehouse", label="FACTORIES NEED SUPPLIERS", sfx=["whoosh"], top=("Factories need suppliers", "buyers need kernels")),
 dict(src="a", r=[(23.8, 36.3)], shot="A", sfx=["riser"], top=("3 ways in", "#3 grows on the same tree")),
 dict(src="a", r=[(36.78, 41.78)], shot="A", sfx=["pop", "whoosh"], progress=(1, 3), top=("1. Cashew kernels", "roasted, salted & packed")),
 dict(src="a", r=[(42.24, 46.22)], shot="V", foot="port", label="EUROPE · US · MIDDLE EAST", progress=(1, 3), top=("For export", "Europe, the US & the Middle East")),
 dict(src="a", r=[(57.68, 63.54)], shot="C", sfx=["pop", "whoosh"], progress=(2, 3),
      card=("way", K, 2, 3, "The shell", "Cashew shell oil goes into paints, resins and brake linings.", "factory", ("Paints", "Resins", "Brakes"))),
 dict(src="a", r=[(64.24, 74.14)], shot="C", sfx=["pop", "whoosh"], progress=(3, 3),
      card=("way", K, 3, 3, "The cashew apple", "Juice, jam and drinks from a fruit that mostly rots in the field.", "bulb", ("Juice", "Jam", "Drinks"))),
 dict(src="a", r=[(74.46, 79.12)], shot="V", foot="falling", label="START A BUSINESS", top=("Put it all together", "and start a business")),
 dict(src="a", r=[(80.5, 102.36)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("Conseil du Coton et de l'Anacarde", "Export authorisation & licences", "conseilcotonanacarde.ci"),
                                          ("CEPICI", "Register and set up your company", "cepici.gouv.ci")], None, "Full links in the caption")),
 dict(src="a", r=[(102.94, 109.24)], shot="A", sfx=["ka_ching"], top=("Ask your bank", "warehouse receipt or pre-export finance")),
 dict(src="a", r=[(110.26, 112.18), (118.28, 123.4), (126.72, 142.68)], exact=True, shot="C", sfx=["riser", "pop"],
      caption="Now, the tip of the day. Côte d'Ivoire, like the other francophone countries of West Africa, uses the CFA franc. The CFA franc is pegged to the euro: 655.957 francs equal 1 euro. The tip is to price your contract in euros, and you already eliminate the exchange risk.",
      card=("docs", K, "Tip of the day: price in euros", [
        ("CFA franc = pegged to the euro", "655.957 CFA francs = €1"), ("Price European contracts in euros", "no exchange-rate surprise"),
        ("Same for WAEMU neighbours", "Senegal, Mali, Burkina Faso, Togo…"), ("Write the currency in the contract", "amount, currency, payment date"),
        ("Match the letter of credit", "same currency on contract, invoice and LC"), ("Other currencies? Ask your bank", "about a forward contract")],
        "Screenshot this, or comment EURO for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(144.4, 149.32)], shot="B", card=("word", "Côte d'Ivoire is showing Africa how it's done.", "Grow it. Crack it. Sell it.")),
 dict(src="a", r=[(151.8, 154.74)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: South Africa")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 5, "South Africa", "EURO", "Comment", "and I'll send you the checklist")),
]
FIX = {"Kodivore": "Côte d'Ivoire", "Kodivore,": "Côte d'Ivoire,", "Kodivore.": "Côte d'Ivoire.", "rocker": "raw cashew", "tons": "tonnes",
       "5th": "a fifth", "Dudes,": "Juice,", "Edo": "et de", "Lanakat": "l'Anacarde", "pre-sport": "pre-export", "CPC,": "",
       "front.": "franc.", "front": "franc", "supplies,": "suppliers,"}
