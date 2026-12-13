# Builds TikTok (1080x1920) slides and LinkedIn PDFs from the rendered 1080x1350 slides.
import glob, os
from PIL import Image, ImageFilter, ImageEnhance
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
for d in sorted(glob.glob('[0-9][0-9]-*/')):
    d = d.rstrip('/')
    slides = sorted(glob.glob(f'{d}/*-slide-*.jpg'))
    tk = f'tiktok/{d}'; os.makedirs(tk, exist_ok=True)
    for old in glob.glob(f'{tk}/*.jpg'): os.remove(old)
    pages = []
    for s in slides:
        im = Image.open(s).convert('RGB'); pages.append(im)
        bg = im.resize((1536, 1920)).crop((228, 0, 1308, 1920)).filter(ImageFilter.GaussianBlur(60))
        bg = ImageEnhance.Brightness(bg).enhance(0.45)
        bg.paste(im, (0, 150))   # slide sits high; bottom 420px stays clear of TikTok's caption UI
        bg.save(f'{tk}/{os.path.basename(s)}', quality=92)
    os.makedirs('linkedin', exist_ok=True)
    pages[0].save(f'linkedin/{d}.pdf', save_all=True, append_images=pages[1:], resolution=144)
    print(d, len(slides))
