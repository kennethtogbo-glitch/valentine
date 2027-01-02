"""Day 9 Senegal: edit list for a54_final.py (raw take senegal.mp4 from Drive 09 Senegal)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "Day09_Senegal_LocalContent"
HDR, SHIFT = False, 330
ZOOM, ZOOM_Y = 1.2, 0.06
SRC = {"a": ("senegal.mp4", "senegal.json")}
FOOT = {k: os.path.join(HERE, v[0]) + "|" + str(v[1]) for k, v in
        {"port": ("footage/mk_4450.mp4", 5.0), "truck": ("footage/mk_28787.mp4", 1.0), "mango": ("footage/mk_9315.mp4", 1.0),
         "boat": ("footage/mk_30234.mp4", 1.0)}.items()}
K = "Senegal"
EDL = [
 dict(src="a", r=[(0.0, 6.44)], shot="A", sfx=["boom"], top=("Oil in 2024. Gas in 2025.", "Senegal's new energy economy")),
 dict(src="a", r=[(6.44, 10.4)], shot="V", foot="port", label="SENEGAL", sfx=["paper_rip"], top=("Oil from Sangomar", "gas on the Mauritania border")),
 dict(src="a", r=[(10.4, 14.96)], shot="A", sfx=["ka_ching"], top=("By law, a share goes to", "Senegalese companies")),
 dict(src="a", r=[(15.9, 20.94)], shot="A", sfx=["pop"], top=("It's called local content", "most small firms don't know they qualify")),
 dict(src="a", r=[(21.76, 23.24), (27.96, 33.2)], exact=True, shot="A", sfx=["riser"], top=("3 ways in", "#3 comes from the ocean, not oil")),
 dict(src="a", r=[(33.58, 36.02)], shot="A", sfx=["pop", "whoosh"], progress=(1, 3), top=("1. Supply oil & gas", "")),
 dict(src="a", r=[(36.5, 44.56)], shot="V", foot="truck", label="NO DRILLING NEEDED", progress=(1, 3),
      top=("Catering, transport, safety gear", "cleaning & maintenance")),
 dict(src="a", r=[(45.1, 51.95)], shot="V", foot="mango", label="THE REGION · EUROPE", sfx=["pop", "whoosh"], progress=(2, 3),
      top=("2. Processing", "cashew, mango & groundnuts, packed")),
 dict(src="a", r=[(58.5, 65.86)], shot="V", foot="boat", label="FISH", sfx=["pop", "whoosh"], progress=(3, 3),
      top=("3. Fish", "one of West Africa's big fish exporters")),
 dict(src="a", r=[(72.1, 84.6)], shot="C", sfx=["click", "whoosh"],
      card=("list", K, "Where to start", [("ASEPEX", "Export support (Senegal's export promotion agency)", "asepex.sn"),
                                          ("APIX", "Set up your company", "investinsenegal.sn"),
                                          ("Local content committee (CNSCL)", "Register as a supplier", "cnscl.sn")], None, "Full links in the caption")),
 dict(src="a", r=[(107.64, 113.9)], shot="C", sfx=["ka_ching"],
      card=("list", K, "Finance", [("FONGIP", "Guarantees for small businesses", "fongip.sn"),
                                   ("BNDE", "Loans for Senegalese businesses", "bnde.sn")], None, "Full links in the caption")),
 dict(src="a", r=[(114.54, 122.32)], shot="C", sfx=["riser", "pop"],
      card=("docs", K, "Tip of the day: get on the list early", [
        ("Register on the local content supplier list", "do it early, not when a tender opens"), ("Big contracts only go to", "registered companies"),
        ("Company registered in Senegal", "APIX can help you set up"), ("Tax & social security up to date", "keep your certificates ready"),
        ("Know the safety standards", "oil & gas sites are strict"), ("Line up your finance", "FONGIP guarantee + bank loan")],
        "Screenshot this, or comment LOCAL for the list  ·  @kenneth_togbo")),
 dict(src="a", r=[(123.26, 127.74)], shot="B", card=("word", "Senegal's oil is under the sea.", "The opportunity is on the land.")),
 dict(src="a", r=[(128.26, 130.28)], shot="A", sfx=["pop"], top=("Follow for all 54 countries", "Tomorrow: Tanzania")),
 dict(src=None, r=[], shot="E", dur=2.0, sfx=["pop"], card=("end", 9, "Tanzania", "LOCAL", "Comment", "and I'll send you the checklist")),
]
FIX = {"type": "tap", "chairs,": "gear,", "ground": "groundnuts,", "nuts,": "", "coaching": "cooling", "Oils": "oil", "the Mauritanian": "the Mauritanian"}
