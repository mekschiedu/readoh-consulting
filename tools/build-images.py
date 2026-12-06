# Builds the site's raster images from brand-source/: the header icon and the 1200x630 share image.
#
# Usage (from the repository root):
#   python tools/build-images.py

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'brand-source')
OUT = os.path.join(ROOT, 'public', 'assets', 'img')

NAVY = (15, 23, 42)
GREEN = (34, 197, 94)
WHITE = (255, 255, 255)
SLATE_LIGHT = (148, 163, 184)


def font(name, size):
    return ImageFont.truetype(os.path.join(SRC, name), size)


def icon(size):
    return Image.open(os.path.join(SRC, 'readoh-icon-1024.png')).convert('RGBA').resize((size, size), Image.LANCZOS)


def share_image():
    w, h = 1200, 630
    img = Image.new('RGBA', (w, h), NAVY + (255,))
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((700, -200, 1400, 560), fill=GREEN + (30,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
    motif = Image.new('RGBA', (560, 560), (0, 0, 0, 0))
    ImageDraw.Draw(motif).rounded_rectangle((0, 0, 559, 559), radius=124, outline=GREEN + (40,), width=10)
    img.alpha_composite(motif.rotate(14, expand=True, resample=Image.BICUBIC), (790, 150))

    # Logo: icon, two-tone "Readoh", then the green CONSULTING SERVICES descriptor.
    img.alpha_composite(icon(84), (80, 64))
    d = ImageDraw.Draw(img)
    word = font('poppins-600.ttf', 46)
    d.text((184, 104), 'Read', font=word, fill=WHITE, anchor='ls')
    d.text((184 + word.getlength('Read'), 104), 'oh', font=word, fill=GREEN, anchor='ls')
    desc = font('poppins-600.ttf', 15)
    x = 186
    for ch in 'CONSULTING SERVICES':
        d.text((x, 136), ch, font=desc, fill=GREEN, anchor='ls')
        x += desc.getlength(ch) + 15 * 0.16

    head = font('poppins-700.ttf', 54)
    y = 236
    for line in ['Delivery leadership that turns', 'business priorities into', 'predictable outcomes.']:
        d.text((80, y), line, font=head, fill=WHITE)
        y += 70
    small = font('inter-400.ttf', 26)
    d.text((80, y + 34), 'Ben Chiedu  ·  Senior Delivery Manager  ·  Readoh Consulting Services', font=small, fill=SLATE_LIGHT)
    return img.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True)
    icon(96).save(os.path.join(OUT, 'readoh-icon-96.png'), optimize=True)
    icon(512).save(os.path.join(OUT, 'readoh-icon-512.png'), optimize=True)
    share_image().save(os.path.join(OUT, 'readoh-consulting-share.png'), optimize=True)
    print('Wrote images to', OUT)


if __name__ == '__main__':
    main()
