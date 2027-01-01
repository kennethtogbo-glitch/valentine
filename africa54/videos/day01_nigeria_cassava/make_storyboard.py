import os, textwrap
from PIL import Image, ImageDraw, ImageFont
from rows import ROWS
FD = "/home/user/valentine/tools/fonts"; F = lambda n, s: ImageFont.truetype(os.path.join(FD, n), s)
NAMES = dict(A="ON CAMERA", B="WORD CARD", C="ILLUSTRATION", V="REAL FOOTAGE", E="END CARD")
cw, ch, cols = 270, 480, 6; rows_n = (len(ROWS) + cols - 1) // cols; cellh = ch + 190
sheet = Image.new("RGB", (cols * (cw + 20) + 20, rows_n * cellh + 110), (245, 245, 245)); d = ImageDraw.Draw(sheet)
d.text((20, 25), "Africa in 54 · Day 1 · Nigeria cassava · 55 s storyboard", font=F("Montserrat-ExtraBold.ttf", 44), fill=(17, 17, 17))
t = 0.0
for i, (shot, key, words, sfx, dur) in enumerate(ROWS):
    x, y = 20 + (i % cols) * (cw + 20), 100 + (i // cols) * cellh
    fr = Image.open(f"_anim/{i:02d}.png").resize((cw, ch)) if os.path.exists(f"_anim/{i:02d}.png") else Image.new("RGB", (cw, ch), (80, 80, 80))
    sheet.paste(fr, (x, y))
    d.text((x, y + ch + 6), f"{i+1} · {t:.1f}–{t+dur:.1f}s · {NAMES[shot]}", font=F("Inter-ExtraBold2.ttf", 20), fill=(17, 17, 17))
    for k, l in enumerate(textwrap.wrap(words or "(no voice)", 30)[:4]): d.text((x, y + ch + 34 + k * 24), l, font=F("Inter-Bold2.ttf", 19), fill=(60, 60, 60))
    d.text((x, y + ch + 134), "SFX: " + ", ".join(sfx or ["–"]), font=F("Inter-Bold2.ttf", 17), fill=(0, 120, 70))
    t += dur
sheet.save("Day01_Nigeria_Cassava_Storyboard.png"); print(sheet.size)
