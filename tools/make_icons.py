# App icon: navy tile, a bold amber P with three speed lines.
from PIL import Image, ImageDraw, ImageFont
def icon(size, out, pad=0.0):
    S = 1024
    top, bot = (0x2A, 0x4E, 0x8C), (0x14, 0x28, 0x49)
    im = Image.new('RGB', (S, S)); px = im.load()
    for y in range(S):
        for x in range(S):
            t = min(1, max(0, (x * 0.3 + y * 0.7) / S)); px[x, y] = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype('/System/Library/Fonts/SFNSRounded.ttf', 620) if __import__('os').path.exists('/System/Library/Fonts/SFNSRounded.ttf') else ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf', 620)
    try: f.set_variation_by_name('Heavy')
    except Exception: pass
    bb = d.textbbox((0, 0), 'P', font=f); w, h = bb[2] - bb[0], bb[3] - bb[1]
    x0 = (S - w) / 2 - bb[0] + 60
    for i, (yy, ll) in enumerate([(380, 180), (500, 240), (620, 160)]):
        d.rounded_rectangle([x0 - ll - 40, yy, x0 - 50, yy + 46], radius=23, fill='#F2A93B')
    d.text((x0, (S - h) / 2 - bb[1]), 'P', font=f, fill='#F2A93B')
    if pad:
        bg = Image.new('RGB', (S, S), bot); sm = im.resize((int(S * (1 - pad)),) * 2, Image.LANCZOS)
        bg.paste(sm, ((S - sm.width) // 2,) * 2); im = bg
    im.resize((size, size), Image.LANCZOS).save(out)
icon(180, 'icons/apple-touch-icon.png'); icon(192, 'icons/icon-192.png'); icon(512, 'icons/icon-512.png'); icon(512, 'icons/icon-maskable-512.png', pad=0.18)
print('ok')
