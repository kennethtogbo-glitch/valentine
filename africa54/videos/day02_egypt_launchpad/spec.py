NAME = "Day02_Egypt_Launchpad"
TITLE = "Africa in 54 · Day 2 · Egypt, one factory, three continents"
COUNTRY = "Egypt"
FOOT = {"cairo": ("footage/mk_45410.mp4", 4.0), "port": ("footage/mk_4450.mp4", 5.0),
        "trucks": ("footage/mk_52430.mp4", 3.0), "industry": ("footage/mk_14631.mp4", 6.0)}
ROWS = [
 dict(shot="A", dur=4.4, sfx=["boom"], say="Did you know? A factory in Egypt can sell duty-free to Europe, the Arab world and much of Africa.",
      top=("One factory. Three continents.", "Duty-free to Europe, the Arab world and much of Africa")),
 dict(shot="V", dur=2.4, sfx=["paper_rip"], foot="cairo", say="116 million people at home.", top=("116M people", "the biggest population in the Arab world"), label="CAIRO, EGYPT"),
 dict(shot="A", dur=3.2, sfx=["paper_rip", "ka_ching"], say="And record non-oil exports: 48.6 billion dollars in 2025.",
      top=("$48.6B", "record non-oil exports in 2025")),
 dict(shot="A", dur=4.0, sfx=["riser"], say="Egypt opens 3 doors, and one document unlocks all of them. Stay for the tip.",
      top=("3 doors. 1 document.", "the document is today's tip")),
 dict(shot="V", dur=2.0, sfx=["whoosh"], foot="port", say="", label="EGYPT TO THE WORLD", song="MOHAMED RAMADAN · NUMBER ONE"),
 dict(shot="A", dur=3.6, sfx=["pop", "paper_rip"], say="One: Europe. Egyptian industrial goods enter the EU duty-free.", progress=(1, 3),
      top=("1. Europe", "industrial goods enter the EU duty-free")),
 dict(shot="C", dur=3.6, sfx=["pop", "whoosh"], say="Two: the Arab world, duty-free through the GAFTA free trade area.", progress=(2, 3),
      card=("way", "Egypt", 2, 3, "The Arab world", "Through GAFTA, goods made in Egypt trade duty-free across Arab markets, from the Gulf to North Africa.", "globe", ("Saudi Arabia", "UAE", "Morocco"))),
 dict(shot="V", dur=1.2, sfx=["whoosh", "container_clunk"], foot="trucks", say="", label="TO AFRICA", progress=(2, 3)),
 dict(shot="C", dur=3.4, sfx=["pop", "whoosh"], say="Three: Africa, through COMESA and the AfCFTA.", progress=(3, 3),
      card=("way", "Egypt", 3, 3, "Africa", "Egypt is in COMESA and the AfCFTA: lower tariffs into 20 COMESA partners and a continent of 1.5 billion people.", "truck", ("Kenya", "Ethiopia", "Nigeria"))),
 dict(shot="V", dur=2.6, sfx=["whoosh"], foot="industry", say="Where to build? The Suez Canal Economic Zone.", top=("SCZONE", "industrial zones and ports on the Suez Canal"), label="SUEZ CANAL ECONOMIC ZONE"),
 dict(shot="C", dur=3.8, sfx=["click", "click"], say="To start: talk to SCZONE, and to GAFI for licences and free zones.",
      card=("list", "Egypt", "Where to start", [("SCZONE", "Land, incentives and ports on the canal", "sczone.eg"), ("GAFI", "Licences, free zones, investor services", "investinegypt.gov.eg")], None, "Full links in the caption")),
 dict(shot="C", dur=3.6, sfx=["click", "ka_ching"], say="For finance: the Export Development Bank of Egypt. Ask for pre-export finance.",
      card=("list", "Egypt", "Export finance", [("EBank", "Export Development Bank of Egypt", "ebank.com.eg")], "Ask for pre-export finance", "Or the trade finance desk of your own bank")),
 dict(shot="C", dur=6.6, sfx=["riser", "pop"], say="Tip of the day: the certificate of origin. EUR.1 for Europe, GAFTA for Arab markets, COMESA or AfCFTA for Africa. Screenshot this.",
      card=("docs", "Egypt", "The document that unlocks duty-free", [
        ("EUR.1 movement certificate", "for the EU: duty-free industrial goods"), ("GAFTA certificate of origin", "for Arab markets"),
        ("COMESA certificate of origin", "for COMESA members"), ("AfCFTA certificate of origin", "for AfCFTA partners"),
        ("Commercial invoice", "must match the certificate exactly"), ("Packing list", "same goods, same quantities, same HS code")],
        "No certificate, no duty-free. Comment ORIGIN for the checklist  ·  @kenneth_togbo")),
 dict(shot="B", dur=2.6, sfx=["boom"], say="Egypt isn't just a market. It's a launchpad.", card=("word", "Egypt isn't just a market.", "It's a launchpad.")),
 dict(shot="E", dur=2.2, sfx=["pop"], say="Follow me. Tomorrow: Kenya.", card=("end", 2, "Kenya", "ORIGIN", "Comment", "and I'll send you the origin checklist"),
      song="AMR DIAB · NOUR EL AIN", song_len=1.0, song_off=1.2),
]
