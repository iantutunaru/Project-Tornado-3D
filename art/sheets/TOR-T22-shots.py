"""TOR-T22's second sheet: levels 11 to 20 in the game at phone size (390 by 664), their first screens and six looks closer.
Run from the project root: python art/sheets/TOR-T22-shots.py <folder of shots>, the shots taken with the dev server up and the
browser-game-kit skill's shot.mjs (--size 390x664@2 --wait 3500) from http://localhost:5180/?test&fresh&noclock plus:
f11 to f20: &level=N; woods: &level=17&stage=14,-32,4; orch: &level=18&stage=-44,-22,3; wm3: &level=15&stage=-9,0,3;
wm5: &level=15&stage=-16,6,5; y6: &level=6&stage=24,-8,1."""
import sys
from PIL import Image, ImageDraw, ImageFont

SRC = sys.argv[1]
OUT = "art/sheets/TOR-T22-shots.jpg"
GOAL = {11: "14 farmers, 5 scarecrows", 12: "6 tractors, 4 carts", 13: "5 houses", 14: "6 greenhouses, 10 crates", 15: "the windmill",
        16: "60 pumpkins, 14 fences", 17: "4 houses, 8 sheds", 18: "7 houses, 20 farmers", 19: "7 greenhouses, 7 tractors",
        20: "the barn and the silos"}
CW, CH, G, LAB = 312, 531, 16, 50
bold, small = ImageFont.truetype("arialbd.ttf", 21), ImageFont.truetype("arial.ttf", 16)


def shot(name, box=None):
    """One shot at the sheet's size, or a part of it (left, top, width in shares of the shot) blown up to the same size."""
    im = Image.open(f"{SRC}/{name}.png").convert("RGB")
    if box:
        x, y, w = box
        im = im.crop((int(x * im.width), int(y * im.height), int((x + w) * im.width), int((y + w) * im.height)))
    return im.resize((CW, CH), Image.LANCZOS)


first = [(f"Level {i}", GOAL[i], shot(f"f{i}")) for i in range(11, 21)]
rows = [first[:5], first[5:], [
    ("A  Level 17, the woods", "the goals ringed and lit", shot("woods")),
    ("B  Level 18, an orchard", "rows of trees the beam leaves", shot("orch")),
    ("C  The windmill, mid-size", "saucer at size 3", shot("wm3")),
    ("D  The windmill, full size", "saucer at size 5, can lift it", shot("wm5")),
    ("E  Scarecrow on a yard", "levels 2 to 10 today (level 6)", shot("y6", (0.03, 0.34, 0.5))),
]]
im = Image.new("RGB", (G + 6 * (CW + G), 3 * (CH + LAB + G) + G), "#d2d6db")
d = ImageDraw.Draw(im)
rows[2].append(("F  Scarecrow in a field", "levels 11 to 20 (level 11)", shot("f11", (0.25, 0.5, 0.5))))
for r, row in enumerate(rows):
    for c, (t, s, m) in enumerate(row):
        x, y = G + c * (CW + G), G + r * (CH + LAB + G)
        d.text((x, y), t, fill="#141414", font=bold)
        d.text((x, y + 25), s, fill="#141414", font=small)
        im.paste(m, (x, y + LAB))
im.save(OUT, quality=88)
print(OUT, im.size)
