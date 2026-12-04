from PIL import Image, ImageDraw, ImageFont
import os

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'public', 'icons')
FONT_CANDIDATES = [
    '/System/Library/Fonts/PingFang.ttc',
    '/System/Library/Fonts/STHeiti Medium.ttc',
    '/System/Library/Fonts/Hiragino Sans GB.ttc',
    '/Library/Fonts/Arial Unicode.ttf',
]

def find_font(size):
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()

def make_icon(size, path):
    img = Image.new('RGBA', (size, size), (74, 144, 217, 255))
    draw = ImageDraw.Draw(img)
    font = find_font(int(size * 0.55))
    text = '点'
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - tw) / 2 - bbox[0]
    y = (size - th) / 2 - bbox[1]
    draw.text((x, y), text, font=font, fill=(255, 255, 255, 255))
    img.save(path)
    print('generated', path)

make_icon(192, os.path.join(OUT_DIR, 'icon-192.png'))
make_icon(512, os.path.join(OUT_DIR, 'icon-512.png'))
