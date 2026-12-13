"""TOR-T29 chat 3d: the GitHub social preview's pick sheet: options A, B and C (social.html, shot by frame_shot.mjs
at 1280 x 640) at 640 x 320 each, then each at a link card's size (320 x 160) beside Sushi Parade's card.
    python art/sheets/TOR-T29/social_sheet.py <folder with A.png, B.png, C.png> <Sushi Parade's card> <out.jpg>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
src, sushi, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
BG, INK = "#d2d6db", "#1b2433"
font = ImageFont.truetype("arialbd.ttf", 20); small = ImageFont.truetype("arial.ttf", 15)
labels = {"A": "A  Sushi Parade's card: logo and cat on the page's pattern, two screens (level 1, level 20)",
          "B": "B  the cover made wide: sky and field, logo, cat, level 12 on a tilted phone",
          "C": "C  the trailer's frame: logo, level 20 upright, cat"}
W = 20 + 3 * 660; H = 40 + 320 + 40 + 30 + 160 + 30
s = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(s)
for k, o in enumerate("ABC"):
    im = Image.open(src / f"{o}.png").convert("RGB")
    assert im.size == (1280, 640), im.size
    x = 20 + k * 660
    d.text((x, 10), o, fill=INK, font=font)
    d.text((x, 364), labels[o][3:], fill=INK, font=small)
    s.paste(im.resize((640, 320), Image.LANCZOS), (x, 40))
y = 40 + 320 + 40
d.text((20, y), "At a link card's size (320 x 160), beside Sushi Parade's card:", fill=INK, font=font)
cards = [Image.open(sushi).convert("RGB")] + [Image.open(src / f"{o}.png").convert("RGB") for o in "ABC"]
for k, (im, name) in enumerate(zip(cards, ["Sushi Parade", "A", "B", "C"])):
    x = 20 + k * 350
    s.paste(im.resize((320, 160), Image.LANCZOS), (x, y + 30))
    d.text((x + 4, y + 30 + 162), name, fill=INK, font=small)
s.save(out, quality=90); print(out, s.size)
