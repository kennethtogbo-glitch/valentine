# Simple flat icons drawn with PIL, so no icon licence is needed. icon(name, size, color) returns an RGBA image.
from PIL import Image, ImageDraw
import math, re

def _c(s): return Image.new("RGBA", (s, s), (0, 0, 0, 0))

def icon(name, s=120, col=(179, 23, 0), bg=None, inner=(255, 255, 255, 255)):
    if bg:
        im = _c(s); ImageDraw.Draw(im).ellipse((0, 0, s - 1, s - 1), fill=bg)
        k = int(s * 0.6); ic = icon(name, k, col, None, tuple(bg) + (255,) if len(bg) == 3 else bg)
        if ic is None: return None
        im.alpha_composite(ic, ((s - k) // 2, (s - k) // 2)); return im
    im = _c(s); d = ImageDraw.Draw(im); u = s / 100.0; w = max(3, int(7 * u))
    P = lambda *a: [v * u for v in a]
    if name == "bank":
        d.polygon(P(50, 12, 90, 34, 10, 34), fill=col); d.rectangle(P(14, 78, 86, 88), fill=col)
        for x in (20, 40, 60, 76): d.rectangle(P(x, 40, x + 8, 74), fill=col)
    elif name == "ship":
        d.polygon(P(8, 58, 92, 58, 78, 82, 22, 82), fill=col); d.rectangle(P(24, 38, 46, 56), fill=col); d.rectangle(P(50, 30, 72, 56), fill=col)
        d.rectangle(P(56, 18, 64, 30), fill=col)
        d.arc(P(4, 82, 36, 96), 180, 360, fill=col, width=w // 2); d.arc(P(34, 82, 66, 96), 180, 360, fill=col, width=w // 2); d.arc(P(64, 82, 96, 96), 180, 360, fill=col, width=w // 2)
    elif name == "doc":
        d.polygon(P(22, 8, 64, 8, 80, 24, 80, 92, 22, 92), outline=col, width=w); d.line(P(64, 8, 64, 24, 80, 24), fill=col, width=w // 2)
        for y in (38, 52, 66): d.line(P(32, y, 70, y), fill=col, width=w // 2)
        d.line(P(32, 80, 52, 80), fill=col, width=w // 2)
    elif name == "money":
        d.rounded_rectangle(P(6, 26, 94, 74), radius=int(8 * u), outline=col, width=w); d.ellipse(P(38, 36, 62, 64), outline=col, width=w // 2)
        d.ellipse(P(14, 44, 22, 52), fill=col); d.ellipse(P(78, 44, 86, 52), fill=col)
    elif name == "coins":
        for k, (x, y) in enumerate(((10, 52), (36, 36), (56, 56))):
            d.ellipse(P(x, y, x + 36, y + 36), fill=col); d.ellipse(P(x + 9, y + 9, x + 27, y + 27), outline=inner, width=max(2, w // 3))
    elif name == "shield":
        d.polygon(P(50, 6, 88, 20, 84, 56, 50, 94, 16, 56, 12, 20), fill=col)
        d.line(P(32, 50, 46, 64, 70, 36), fill=inner, width=w, joint="curve")
    elif name == "globe":
        d.ellipse(P(8, 8, 92, 92), outline=col, width=w); d.ellipse(P(30, 8, 70, 92), outline=col, width=w // 2)
        d.line(P(8, 50, 92, 50), fill=col, width=w // 2); d.line(P(16, 28, 84, 28), fill=col, width=w // 2); d.line(P(16, 72, 84, 72), fill=col, width=w // 2)
    elif name == "clock":
        d.ellipse(P(8, 8, 92, 92), outline=col, width=w); d.line(P(50, 50, 50, 24), fill=col, width=w); d.line(P(50, 50, 70, 60), fill=col, width=w)
    elif name == "truck":
        d.rectangle(P(6, 30, 62, 70), fill=col); d.polygon(P(64, 42, 82, 42, 94, 56, 94, 70, 64, 70), fill=col)
        for x in (22, 78): d.ellipse(P(x - 10, 64, x + 10, 84), fill=inner, outline=col, width=w)
    elif name == "people":
        for x, r in ((32, 13), (68, 13)):
            d.ellipse(P(x - r, 16, x + r, 16 + 2 * r), fill=col); d.pieslice(P(x - 24, 48, x + 24, 96), 180, 360, fill=col)
    elif name == "chart":
        d.line(P(10, 90, 90, 90), fill=col, width=w); d.line(P(10, 90, 10, 10), fill=col, width=w)
        for k, h in enumerate((24, 40, 58)): d.rectangle(P(22 + k * 22, 86 - h, 36 + k * 22, 86), fill=col)
        d.line(P(20, 54, 44, 38, 60, 46, 86, 16), fill=col, width=w // 2); d.polygon(P(86, 10, 92, 24, 78, 20), fill=col)
    elif name == "down":
        d.line(P(10, 90, 90, 90), fill=col, width=w); d.line(P(12, 20, 38, 46, 56, 34, 86, 70), fill=col, width=w, joint="curve"); d.polygon(P(92, 78, 74, 74, 88, 60), fill=col)
    elif name == "bulb":
        d.ellipse(P(22, 6, 78, 62), fill=col); d.rectangle(P(36, 56, 64, 74), fill=col)
        d.line(P(36, 80, 64, 80), fill=col, width=w // 2); d.line(P(40, 88, 60, 88), fill=col, width=w // 2)
    elif name == "phone":
        d.rounded_rectangle(P(28, 6, 72, 94), radius=int(9 * u), outline=col, width=w); d.ellipse(P(45, 80, 55, 90), fill=col)
        d.line(P(42, 14, 58, 14), fill=col, width=w // 2)
    elif name == "check":
        d.ellipse(P(4, 4, 96, 96), fill=col); d.line(P(28, 52, 44, 68, 74, 34), fill=inner, width=int(w * 1.4), joint="curve")
    elif name == "cross":
        d.ellipse(P(4, 4, 96, 96), fill=col); d.line(P(32, 32, 68, 68), fill=inner, width=int(w * 1.4)); d.line(P(32, 68, 68, 32), fill=inner, width=int(w * 1.4))
    elif name == "warning":
        d.polygon(P(50, 6, 96, 90, 4, 90), fill=col); d.rectangle(P(46, 34, 54, 64), fill=inner); d.ellipse(P(45, 72, 55, 82), fill=inner)
    elif name == "exchange":
        d.line(P(14, 34, 80, 34), fill=col, width=w); d.polygon(P(92, 34, 74, 20, 74, 48), fill=col)
        d.line(P(86, 66, 20, 66), fill=col, width=w); d.polygon(P(8, 66, 26, 52, 26, 80), fill=col)
    elif name == "factory":
        d.polygon(P(6, 92, 6, 50, 30, 36, 30, 50, 54, 36, 54, 50, 78, 36, 78, 14, 90, 14, 94, 92), fill=col)
        for x in (16, 40, 64): d.rectangle(P(x, 62, x + 10, 72), fill=inner)
    elif name == "search":
        d.ellipse(P(8, 8, 66, 66), outline=col, width=w); d.line(P(58, 58, 90, 90), fill=col, width=int(w * 1.5))
    elif name == "handshake":
        d.polygon(P(4, 40, 30, 30, 52, 44, 40, 56, 22, 60), fill=col); d.polygon(P(96, 40, 70, 30, 44, 40, 62, 66, 78, 60), fill=col)
        for k in range(3): d.ellipse(P(36 + k * 9, 56 + k * 4, 46 + k * 9, 66 + k * 4), fill=col)
    elif name == "calendar":
        d.rounded_rectangle(P(8, 16, 92, 92), radius=int(8 * u), outline=col, width=w); d.rectangle(P(8, 16, 92, 36), fill=col)
        for x in (28, 72): d.line(P(x, 6, x, 24), fill=col, width=w)
        for y in (50, 70):
            for x in (24, 44, 64): d.rectangle(P(x, y, x + 10, y + 10), fill=col)
    elif name == "lock":
        d.arc(P(26, 8, 74, 58), 180, 360, fill=col, width=w); d.line(P(26, 33, 26, 46), fill=col, width=w); d.line(P(74, 33, 74, 46), fill=col, width=w)
        d.rounded_rectangle(P(16, 44, 84, 94), radius=int(8 * u), fill=col)
    else:
        return None
    return im

KEYS = [  # first match wins
    ("cross", r"\b(no|refus\w*|dead|dies|fails?|not paid|unpaid|never)\b"),
    ("check", r"\b(yes|ok|approved|paid early|deal moves)\b"),
    ("bulb", r"\b(tips?|ask|idea|key|bonus)\b"),
    ("shield", r"\b(insur\w*|guarantee\w*|protect\w*|risk\w*|secure\w*|confirm\w*)\b"),
    ("doc", r"\b(invoice\w*|document\w*|paper\w*|certificate\w*|letter\w*|bill\w*|records?|statements?|contract\w*|registration|rules)\b"),
    ("exchange", r"\b(currenc\w*|fx|dollars?|euros?|exchange|convert\w*|papss|settle\w*)\b"),
    ("bank", r"\b(banks?|bankable|dfis?|lenders?|loans?|credit lines?)\b"),
    ("phone", r"\b(fintech\w*|digital|data|mobile|online)\b"),
    ("ship", r"\b(ship\w*|port|export\w*|goods|deliver\w*|cashew\w*)\b"),
    ("truck", r"\b(trucks?|transport)\b"),
    ("clock", r"\b(days?|weeks?|time|early|later|wait\w*|delay\w*|hours?)\b"),
    ("globe", r"\b(africa\w*|countr\w*|borders?|markets?|world|afcfta|continent\w*|abroad)\b"),
    ("chart", r"(%|\bgap\b|\bgrow\w*|tariff\w*|\bnumbers?\b|\bvolume\b)"),
    ("money", r"(\$|€|\bcash\b|\bmoney\b|\bpay\w*\b|\bfinanc\w*\b|\bfees?\b|\bprice\w*\b|\bcapital\b)"),
    ("people", r"\b(buyers?|sellers?|businesses|smes?|people|owners?|suppliers?|farmers?|workers?)\b"),
    ("factory", r"\b(process\w*|made|produc\w*|factory|value)\b"),
]
def pick(text):
    t = text.lower()
    for name, rx in KEYS:
        if re.search(rx, t): return name
    return None
