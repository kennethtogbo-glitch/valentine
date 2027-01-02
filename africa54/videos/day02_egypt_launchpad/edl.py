"""Day 2 Egypt: edit list for a54_final.py (raw take egypt.mp4 from Drive 02 Egypt)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day02_Egypt_Launchpad"
HDR, SHIFT = False, 400
SRC = {"a": ("egypt.mp4", "egypt.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"cairo": ("footage/mk_45410.mp4", 4.0), "port": ("footage/mk_4450.mp4", 5.0),
         "trucks": ("footage/mk_52430.mp4", 3.0), "industry": ("footage/mk_14631.mp4", 6.0)}.items()}
E = "Egypt"
EDL = [
 dict(src="a", r=[(0.0, 6.74)], shot="A", sfx=["boom"], top=("One factory. Three continents.", "duty-free to Europe, Arab world & Africa")),
 dict(src="a", r=[(7.86, 9.92)], shot="V", foot="cairo", label="CAIRO, EGYPT", sfx=["paper_rip"], top=("116M people", "at home")),
 dict(src="a", r=[(14.98, 21.38)], shot="A", sfx=["paper_rip", "ka_ching"], top=("$48.6B", "record non-oil exports in 2025")),
 dict(src="a", r=[(22.0, 28.66)], shot="A", sfx=["riser"], top=("3 doors. 1 document.", "the document is today's tip")),
 dict(src="a", r=[(29.6, 31.22)], shot="A", sfx=["pop", "whoosh"], progress=(1, 3), top=("1. Europe", "")),
 dict(src="a", r=[(31.86, 36.6)], shot="V", foot="port", label="EGYPT TO EUROPE", progress=(1, 3), top=("Duty-free", "industrial goods into the EU")),
 dict(src="a", r=[(43.72, 49.08)], shot="C", sfx=["pop", "whoosh"], progress=(2, 3),
      card=("way", E, 2, 3, "The Arab world", "Through GAFTA, the Greater Arab Free Trade Area, goods made in Egypt trade duty-free across Arab markets.", "globe", ("Saudi Arabia", "UAE", "Morocco"))),
 dict(src="a", r=[(51.38, 56.36)], pad_end=False, shot="C", sfx=["pop", "whoosh"], progress=(3, 3),
      card=("way", E, 3, 3, "Africa", "Egypt is in COMESA and the AfCFTA: lower tariffs into COMESA partners and a continent of 1.5 billion people.", "truck", ("Kenya", "Ethiopia", "Nigeria"))),
 dict(src="a", r=[(56.86, 62.54)], shot="V", foot="industry", label="SUEZ CANAL ECONOMIC ZONE", sfx=["whoosh"], top=("Where to build: SCZONE", "this is where the gold mine is"), fix={"4.": ""}),
 dict(src="a", r=[(74.66, 82.1)], shot="C", sfx=["click", "whoosh"], fix={"GAFTA": "GAFI"},
      card=("list", E, "Where to start", [("SCZONE", "Land, incentives and ports on the canal", "sczone.eg"), ("GAFI", "Licences, free zones, investor services", "investinegypt.gov.eg")], None, "Full links in the caption")),
 dict(src="a", r=[(90.46, 98.22)], shot="C", sfx=["click", "ka_ching"],
      card=("list", E, "Export finance", [("EBank", "Export Development Bank of Egypt", "ebank.com.eg")], "Ask for pre-export finance", "Or the trade finance desk of your own bank")),
 dict(src="a", r=[(106.58, 118.48)], shot="C", sfx=["riser", "pop"],
      card=("docs", E, "The document that unlocks duty-free", [
        ("EUR.1 movement certificate", "for the EU: duty-free industrial goods"), ("GAFTA certificate of origin", "for Arab markets"),
        ("COMESA certificate of origin", "for COMESA members"), ("AfCFTA certificate of origin", "for AfCFTA partners"),
        ("Commercial invoice", "must match the certificate exactly"), ("Packing list", "same goods, same quantities, same HS code")],
        "No certificate, no duty-free. Comment ORIGIN for the checklist  ·  @kenneth_togbo")),
 dict(src="a", r=[(119.14, 122.92)], shot="B", card=("word", "Egypt isn't just a market.", "It's a launchpad.")),
 dict(src="a", r=[(123.38, 125.4)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Kenya")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 2, "Kenya", "ORIGIN", "Comment", "and I'll send you the origin checklist")),
]
FIX = {"non-esport": "non-export", "pre-esport": "pre-export", "export,": "exports:", "Commessa": "COMESA", "AFCFTA.": "AfCFTA.", "AFCFTA": "AfCFTA", "pod.": "pad.",
       "1.": "One:", "2.": "Two:", "3.": "Three:", "State.": "states.", "market.": "market."}
