"""Day 8 Morocco: edit list for a54_final.py (raw take morocco.mp4 from Drive 08 Morocco)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day08_Morocco_Bridge"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("morocco.mp4", "morocco.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"port": ("footage/mk_4450.mp4", 5.0), "parts": ("footage/mk_49346.mp4", 1.0), "farm": ("footage/mk_8176.mp4", 1.0)}.items()}
K = "Morocco"
EDL = [
 dict(src="a", r=[(0.0, 7.98)], shot="A", sfx=["boom"], top=("14 km from Europe", "one of Africa's biggest car exporters")),
 dict(src="a", r=[(22.94, 28.4)], shot="V", foot="port", label="TANGER MED", sfx=["paper_rip"], top=("Tanger Med", "one of Africa's largest ports")),
 dict(src="a", r=[(29.24, 35.38)], shot="A", sfx=["ka_ching"], top=("~70%", "of the world's phosphate reserves")),
 dict(src="a", r=[(36.38, 41.66)], shot="A", sfx=["pop"], top=("Factories, fertiliser & freight", "all in one country")),
 dict(src="a", r=[(42.02, 53.1)], shot="A", sfx=["riser"], top=("3 ways in", "#3 feeds half of Africa's farms")),
 dict(src="a", r=[(53.1, 59.32)], shot="V", foot="parts", label="TANGIER · KENITRA", sfx=["pop", "whoosh"], progress=(1, 3),
      top=("1. Auto parts & cables", "for the car factories")),
 dict(src="a", r=[(68.58, 77.68)], shot="C", sfx=["pop", "whoosh"], progress=(2, 3),
      card=("way", K, 2, 3, "Use Morocco as a hub", "Free zones at Tanger Med: assemble, then ship to Europe and West Africa.", "ship", ("Europe", "West Africa"))),
 dict(src="a", r=[(77.68, 84.6)], shot="V", foot="farm", label="AFRICAN SOILS", sfx=["pop", "whoosh"], progress=(3, 3),
      top=("3. Blended fertiliser", "for African soils & farmers")),
 dict(src="a", r=[(94.56, 102.42)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("Morocco Foreign Trade", "Export support (Ministry of Industry & Trade)", "mcinet.gov.ma"),
                                          ("Tanger Med Zones", "Free zone setup", "tangermedzones.com")], None, "Full links in the caption")),
 dict(src="a", r=[(102.96, 111.58)], shot="C", sfx=["ka_ching"],
      card=("list", K, "Export finance", [("Attijariwafa bank", "Export & trade finance", "attijariwafabank.com"),
                                          ("Bank of Africa (BMCE)", "Export & trade finance", "bankofafrica.ma")], None, "Full links in the caption")),
 dict(src="a", r=[(112.16, 127.12)], shot="C", sfx=["riser", "pop"],
      card=("docs", K, "Tip of the day: use the free zone", [
        ("Import inputs duty-free", "inside a Moroccan free zone"), ("Re-export the finished product", "that's the condition"),
        ("Ask about the free zone regime", "before you build anything"), ("Check the rules of origin", "for EU & AfCFTA duty-free entry"),
        ("Keep your customs records", "every input in, every product out"), ("Ask your bank", "about trade finance for the zone")],
        "Screenshot this, or comment ZONE for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(131.46, 132.35), (133.85, 138.46)], exact=True, shot="B", card=("word", "Morocco is not on the edge of Africa.", "It is the bridge.")),
 dict(src="a", r=[(138.72, 140.8)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Senegal")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 8, "Senegal", "ZONE", "Comment", "and I'll send you the checklist")),
]
FIX = {"Tangé": "Tanger", "Mead": "Med", "the Africa's": "Africa's", "farm": "farms", "cable": "cables", "signing": "Senegal.", "off.": "",
       "fertilizer": "fertiliser", "fertilizer.": "fertiliser.", "as hub.": "as a hub."}
