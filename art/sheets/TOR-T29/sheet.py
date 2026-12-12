"""TOR-T29 chat 1: the cover's option sheet. Each option at itch.io's cover size (630 x 500) and as a game grid shows it
(315 x 250), and a row with every option beside the six covers on the user's itch.io profile, at the profile's own
scale (a screenshot of the profile page, 240 x 190 a cell, on its Paper background, SB-T12-Q32).
  python art/sheets/TOR-T29/sheet.py <cover_shots.mjs's out folder> <profile screenshot> <out.jpg>
The profile screenshot is the built-in browser's at 800 x 600, the grid scrolled so both rows show whole; the cells'
corners below were measured on it (2026-12-13)."""
import sys

from PIL import Image, ImageDraw, ImageFont

shots, profile, out = sys.argv[1:4]
BG, PAPER, INK = "#d2d6db", "#f3e8d0", "#1b1d2a"
CELLS = [(x, y) for y in (54, 353) for x in (19, 273, 528)]  # top left of each 240 x 190 cover on the profile shot
OPTS = [("A", "A: game shot and logo", ["A"]),
        ("B", "B: painted key art and logo (seed 23; seed 11 below)", ["B_paint_s23", "B_paint_s11"]),
        ("C", "C: game shot, the big painted cat and logo", ["C"]),
        ("D", "D: Sushi Parade's layout: logo, the cat, the game on a phone", ["D"])]


def font(size):
    for f in ("C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


big, small = font(30), font(20)
pic = {n: Image.open(f"{shots}/{n}.png").convert("RGB") for _, _, ns in OPTS for n in ns}
for n, im in pic.items():
    assert im.size == (1260, 1000), f"{n} is {im.size}, not 1260 x 1000: run cover_shots.mjs again"

PAD, BLOCK_W, BLOCK_H = 40, 630 + 24 + 315, 52 + 580  # B's second seed and its caption reach 52 + 570
W = PAD * 3 + BLOCK_W * 2
prof = Image.open(profile).convert("RGB")
H = PAD + 52 + 190 * 2 + 30 + PAD + 2 * (BLOCK_H + PAD) + 70
sheet = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(sheet)

# Row 1: the profile as it is (two rows of three), then each option at the same cell size, on the profile's Paper.
d.text((PAD, PAD), "On your itch.io profile: your six covers as it shows them, then each option at the same size", font=big, fill=INK)
y0 = PAD + 52
strip = Image.new("RGB", (W - 2 * PAD, 190 * 2 + 30), PAPER)
for i, (x, y) in enumerate(CELLS):
    strip.paste(prof.crop((x, y, x + 240, y + 190)), ((i % 3) * 255 + 15, (i // 3) * 205 + 10))
ds = ImageDraw.Draw(strip)
for i, (key, _, ns) in enumerate(OPTS):
    x, y = 3 * 255 + 70 + (i % 2) * 285, (i // 2) * 205 + 10
    strip.paste(pic[ns[0]].resize((240, 190), Image.LANCZOS), (x, y))
    ds.text((x - 28, y + 80), key, font=big, fill=INK)
sheet.paste(strip, (PAD, y0))

# Rows 2 and 3: each option at 630 x 500 and at 315 x 250.
for i, (key, label, ns) in enumerate(OPTS):
    x = PAD + (i % 2) * (BLOCK_W + PAD)
    y = y0 + strip.height + PAD + (i // 2) * (BLOCK_H + PAD)
    d.text((x, y), label, font=big, fill=INK)
    sheet.paste(pic[ns[0]].resize((630, 500), Image.LANCZOS), (x, y + 52))
    sheet.paste(pic[ns[0]].resize((315, 250), Image.LANCZOS), (x + 654, y + 52))
    d.text((x + 654, y + 52 + 250 + 4), "as a game grid shows it (315 x 250)", font=small, fill=INK)
    if len(ns) > 1:
        sheet.paste(pic[ns[1]].resize((315, 250), Image.LANCZOS), (x + 654, y + 52 + 250 + 36))
        d.text((x + 654, y + 52 + 500 + 40), "seed 11, 315 x 250", font=small, fill=INK)
d.text((PAD, H - 34), "TOR-T29 chat 1 (2026-12-13): cover.html and cover_shots.mjs; B's painting: art/generated/tor_t29_cover/jobs_B.json, "
       "style model torui_1250", font=small, fill=INK)
sheet.save(out, quality=88)
print("wrote", out, sheet.size)
