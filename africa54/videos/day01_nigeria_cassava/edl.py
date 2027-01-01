"""Day 1 Nigeria: edit list for a54_final.py (raw takes IMG_3499, IMG_3500, IMG_3503)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day01_Nigeria_Cassava"
HDR, SHIFT = True, 340
SRC = {"a": ("IMG_3499.MOV", "IMG_3499.json"), "b": ("IMG_3500.MOV", "IMG_3500.json"), "c": ("IMG_3503.MOV", "a.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"farm": ("footage/mk_35920.mp4", 3.0), "ship": ("footage/mk_35869.mp4", 6.0),
         "shop": ("footage/mk_6029.mp4", 4.0), "factory": ("footage/mk_21795.mp4", 3.0)}.items()}
N = "Nigeria"
EDL = [
 dict(src="a", r=[(2.45, 9.35)], shot="A", sfx=["boom"], top=("#1 cassava producer on Earth", "and it exports almost none")),
 dict(src="a", r=[(9.85, 13.22)], shot="V", foot="farm", label="NIGERIA", sfx=["paper_rip"], top=("63M tonnes", "of cassava a year")),
 dict(src="a", r=[(13.6, 16.25)], shot="A", sfx=["boom"], top=("Only 1%", "is exported")),
 dict(src="a", r=[(16.2, 18.52), (20.16, 26.85)], exact=True, shot="A", sfx=["paper_rip", "ka_ching"], top=("$3B+", "Thailand earns, with half the harvest")),
 dict(src="a", r=[(30.48, 34.64)], shot="A", sfx=["riser"], top=("4 ways to turn cassava into dollars", "#4 surprises most people")),
 dict(src="a", r=[(36.02, 44.3)], shot="A", sfx=["pop"], top=("+ 12 export documents", "you need to be ready")),
 dict(src="a", r=[(45.7, 50.04)], shot="A", sfx=["pop", "whoosh"], progress=(1, 4), top=("1. Chips & starch for China", "")),
 dict(src="a", r=[(50.04, 56.4)], shot="V", foot="ship", label="LAGOS TO CHINA", progress=(1, 4), top=("$1.7B a year", "China's cassava imports")),
 dict(src="a", r=[(56.9, 57.5), (65.3, 69.42)], shot="C", sfx=["pop", "whoosh"], progress=(2, 4),
      card=("way", N, 2, 4, "Garri & cassava flour", "For millions of Nigerians abroad who already buy it every week.", "people", ("UK", "US", "Canada"))),
 dict(src="a", r=[(69.6, 71.7)], shot="V", foot="shop", label="UK · US · CANADA", progress=(2, 4)),
 dict(src="a", r=[(72.4, 75.7)], shot="C", sfx=["pop", "whoosh"], progress=(3, 4),
      card=("way", N, 3, 4, "Starch for African factories", "Food, paper, textile and pharma factories across Africa need starch.", "factory", ("Food", "Paper", "Textiles", "Pharma"))),
 dict(src="a", r=[(83.5, 91.98)], pad_start=False, caption="This is an exceptional opportunity for any good exporter to benefit from lower AfCFTA tariffs because of intra-African trade.", shot="V", foot="factory", label="FACTORIES ACROSS AFRICA", progress=(3, 4), top=("Lower AfCFTA tariffs", "for trade inside Africa")),
 dict(src="a", r=[(92.25, 102.55)], shot="A", sfx=["boom"], progress=(4, 4), top=("4. Ethanol", "Nigeria imports most of it. Cassava can make it.")),
 dict(src="b", r=[(18.0, 29.1)], shot="A", sfx=["click"], top=("Step 1: NEPC", "take the export readiness check")),
 dict(src="b", r=[(29.5, 31.8), (34.36, 39.6)], exact=True, shot="C", sfx=["click", "whoosh"],
      card=("list", N, "Where to start", [("NEPC", "Check if you are export-ready", "nepc.gov.ng"), ("NACCIMA", "Trade missions & exhibitions", "naccima.com")], None, "Full links in the caption")),
 dict(src="b", r=[(41.38, 53.95)], shot="C", sfx=["click", "ka_ching"],
      card=("list", N, "3 export banks", [("Fidelity Bank", "Export Management Programme", "fidelitybank.ng"),
            ("Wema Bank", "Export Processing Services", "wemabank.com"), ("NEXIM Bank", "Direct Lending Facility", "neximbank.com.ng")], "Ask for pre-shipment finance", "Full links in the caption")),
 dict(src="b", r=[(54.65, 60.25), (65.35, 68.35)], shot="C", sfx=["riser", "pop"],
      card=("docs", N, "12 documents to export from Nigeria", [
        ("CAC registration", "your company certificate"), ("TIN", "tax identification number"), ("NEPC exporter certificate", "nepc.gov.ng"),
        ("Form NXP", "opened through your bank"), ("Buyer's order / proforma invoice", "what, how much, at what price"),
        ("Commercial invoice", "the final bill to the buyer"), ("Packing list", "what is in each bag or carton"),
        ("Certificate of origin", "NACCIMA or chamber of commerce"), ("Phytosanitary certificate", "NAQS, for farm products"),
        ("NAFDAC export permit", "for garri, flour, starch"), ("Single Goods Declaration", "filed with Nigeria Customs"),
        ("Bill of lading / airway bill", "from your shipping line")], "or comment EXPORT and I'll send you the list  ·  @kenneth_togbo")),
 dict(src="b", r=[(73.9, 77.02)], pad_end=False, shot="A", sfx=["boom"], top=("Not more cassava", "")),
 dict(src="b", r=[(77.02, 83.98)], pad_start=False, shot="B", card=("word", "Nigeria doesn't need more cassava.", "It needs more factories.")),
 dict(src="c", r=[(17.75, 21.3)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Egypt")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 1, "Egypt")),
]
FIX = {"ships": "chips", "stars": "starch", "Gary": "garri", "Gary's": "garri", "touch": "starch", "flower": "flour", "Nigeria's": "Nigerians",
       "Nigerian": "Nigerians", "AFCFTA": "AfCFTA", "NACIMA,": "NACCIMA,", "Wemer": "Wema", "Nexim": "NEXIM", "tons": "tonnes"}

