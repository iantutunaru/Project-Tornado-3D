"""look_zoom.py <out.png> <option/piece> [...]: each named final (e.g. B/gear) at 3x pixel zoom of the final, cut to
its top-left quarter-plus edge, on the dark navy and the light grey ground side by side; for edge, glow and shadow
checks up close."""
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, "..", "..", "sheets", "TOR-T24")
tiles = []
for spec in sys.argv[2:]:
    opt, piece = spec.split("/")
    im = Image.open(os.path.join(SHEET, f"kit-{opt}", f"{piece}.png")).convert("RGBA")
    part = im.crop((0, 0, max(48, im.width * 3 // 5), max(48, im.height * 3 // 5)))
    part = part.resize((part.width * 3, part.height * 3), Image.NEAREST)
    row = Image.new("RGB", (part.width * 2 + 8, part.height), (255, 255, 255))
    for i, g in enumerate([(22, 36, 58), (210, 214, 219)]):
        bg = Image.new("RGBA", part.size, g + (255,))
        bg.alpha_composite(part)
        row.paste(bg.convert("RGB"), (i * (part.width + 8), 0))
    tiles.append(row)
W = max(t.width for t in tiles)
out = Image.new("RGB", (W, sum(t.height + 8 for t in tiles)), (255, 255, 255))
y = 0
for t in tiles:
    out.paste(t, (0, y))
    y += t.height + 8
out.save(sys.argv[1])
print(sys.argv[1], out.size)
