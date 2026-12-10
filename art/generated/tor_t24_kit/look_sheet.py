"""look_sheet.py <out.png> [--src finals|mattes]: every kit picture of A, B and C on a dark ground (the panels' navy
#16243a) and a light one (the sheet's #d2d6db), at the finals' own size (about 3x their use on the page), one row per
option and ground, labelled; for looking at the cuts' edges, glows and shadows up close before the pick."""
import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, "..", "..", "sheets", "TOR-T24")
PIECES = ["btn", "panel", "round", "dial", "coin", "gear", "pause", "sound", "plus"]
GROUNDS = [("dark #16243a", (22, 36, 58)), ("light #d2d6db", (210, 214, 219))]
cells = {o: [Image.open(os.path.join(SHEET, f"kit-{o}", f"{p}.png")).convert("RGBA") for p in PIECES] for o in "ABC"}
pad, label_w = 12, 150
row_h = max(im.height for row in cells.values() for im in row) + 2 * pad
width = label_w + sum(max(cells[o][i].width for o in "ABC") + pad for i in range(len(PIECES))) + pad
out = Image.new("RGB", (width, row_h * 6), (255, 255, 255))
d = ImageDraw.Draw(out)
y = 0
for o in "ABC":
    for gname, g in GROUNDS:
        d.rectangle([label_w, y, width, y + row_h - 1], fill=g)
        d.text((8, y + row_h // 2 - 6), f"{o}  {gname}", fill=(0, 0, 0))
        x = label_w + pad
        for i, im in enumerate(cells[o]):
            colw = max(cells[q][i].width for q in "ABC")
            out.paste(im, (x, y + (row_h - im.height) // 2), im)
            x += colw + pad
        y += row_h
out.save(sys.argv[1])
print(sys.argv[1], out.size)
