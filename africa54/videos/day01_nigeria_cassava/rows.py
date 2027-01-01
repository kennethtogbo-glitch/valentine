# (shot, overlay/card key(s) joined by "+", words, sfx, duration s)
# A = Kenneth on camera (+ overlay), B = black word card, C = illustration card,
# V = real B-roll footage (stock or own clip, see BROLL) with a label overlay, E = end card
ROWS = [
("A", "hook_title", "Did you know? Nigeria grows the most cassava on Earth, and exports almost none.", ["boom"], 4.0),
("V", "broll_farm+band_63M", "63 million tonnes a year.", ["paper_rip"], 2.2),
("A", "band_1pct", "Less than 1% is exported.", ["boom"], 2.2),
("A", "band_3B", "Thailand grows half as much and earns over 3 billion dollars.", ["paper_rip", "ka_ching"], 3.0),
("A", "open_loop", "4 ways to cash in, number 4 surprises most people. Then the 12 documents you need.", ["riser"], 4.6),
("V", "broll_china", "", ["whoosh", "song_2s"], 2.0),
("A", "badge_1+band_17B", "One: chips and starch for China. It imports about 1.7 billion dollars a year.", ["pop", "paper_rip"], 4.3),
("V", "broll_diaspora", "", ["whoosh", "song_2s"], 2.0),
("C", "illus_garri+badge_2", "Two: branded garri and flour for millions of Nigerians in the UK, US and Canada.", ["pop", "whoosh"], 4.3),
("V", "broll_factory", "", ["whoosh", "container_clunk"], 1.0),
("C", "illus_factory+badge_3", "Three: starch for African factories, with lower AfCFTA tariffs.", ["pop", "whoosh"], 3.4),
("C", "illus_ethanol+badge_4", "Four, the surprise: ethanol. Nigeria imports most of it. We can make it from cassava.", ["boom", "pop"], 4.1),
("C", "start_here", "To start: take NEPC's export readiness check, then join NACCIMA trade missions.", ["click", "click"], 3.6),
("C", "banks", "Then an export bank: Fidelity, Wema or NEXIM. Links in the caption.", ["click", "ka_ching"], 3.8),
("C", "docs12", "Tip of the day: screenshot these 12 export documents. Or comment EXPORT and I'll send you the list.", ["riser", "pop"], 5.2),
("B", "black_factories", "Nigeria doesn't need more cassava. It needs more factories.", ["boom"], 2.8),
("E", "endcard", "Follow me. Tomorrow: Egypt.", ["pop", "song_1s"], 2.2),
]
# Real footage for each V shot: label on screen, what to film or download, stock search terms
BROLL = {
"broll_farm":     ("NIGERIA · 63M TONNES", "Farmers harvesting cassava, pulling roots from the soil; piles of roots on a farm", "cassava harvest Nigeria / cassava farmers Africa"),
"broll_china":    ("LAGOS TO CHINA", "Container ship leaving port, cranes loading containers (Lagos / Apapa if possible)", "container ship port Africa / cargo ship loading"),
"broll_diaspora": ("TO UK · US · CANADA", "African food shop shelves; a shopper picking up a bag of garri or flour", "african grocery store / food shelves supermarket"),
"broll_factory":  ("TO FACTORIES ACROSS AFRICA", "Workers in a food or starch factory, sacks of flour on a production line", "food factory workers Africa / flour sacks production line"),
}
# Tip of the day: the 12 documents (on screen, screenshot-able)
DOCS12 = [
("CAC registration", "your company certificate"),
("TIN", "tax identification number"),
("NEPC exporter certificate", "nepc.gov.ng"),
("Form NXP", "opened through your bank"),
("Buyer's order / proforma invoice", "what, how much, at what price"),
("Commercial invoice", "the final bill to the buyer"),
("Packing list", "what is in each bag or carton"),
("Certificate of origin", "NACCIMA or chamber of commerce"),
("Phytosanitary certificate", "NAQS, for farm products"),
("NAFDAC export permit", "for garri, flour, starch"),
("Single Goods Declaration", "filed with Nigeria Customs"),
("Bill of lading / airway bill", "from your shipping line"),
]
BANKS = [
("Fidelity Bank", "Export Management Programme", "fidelitybank.ng"),
("Wema Bank", "Export Processing Services", "wemabank.com"),
("NEXIM Bank", "Direct Lending Facility", "neximbank.com.ng"),
]

# Song stings: added in Instagram's editor from its licensed music library (not baked into the file).
# key = ROWS index, value = (length s, start offset in the shot s, what it is for)
STINGS = {
5:  (2.0, 0.0, "money / flex song as the ship sails to China"),
7:  (2.0, 0.0, "garri song or sound over the diaspora shop shelves"),
16: (1.0, 1.2, "money song hit on the last second, after 'Tomorrow: Egypt'"),
}
