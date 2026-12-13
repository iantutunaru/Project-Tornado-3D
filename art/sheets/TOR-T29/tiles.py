"""TOR-T29 chat 2b: the itch.io page's background tiles for the theme sheet (TOR-T29-Q12), seamless 160 x 160 PNGs:
  stars  the cover's night sky (#0f1f38) with small white and pale blue stars, as frame.html's sky
  farm   a field green with soft rows of crop dots, for a light column
Drawn at 4x and scaled down, every mark drawn again one tile over where it crosses an edge, so the tile repeats without
a seam. Fixed seeds: the same tiles on every run.
    python art/sheets/TOR-T29/tiles.py <out folder>
"""
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SIZE, UP = 160, 4
S = SIZE * UP


def wrapped(draw: ImageDraw.ImageDraw, x: float, y: float, r: float, fill: tuple) -> None:
    for dx in (-S, 0, S):
        for dy in (-S, 0, S):
            draw.ellipse((x + dx - r, y + dy - r, x + dx + r, y + dy + r), fill=fill)


def stars() -> Image.Image:
    im = Image.new("RGB", (S, S), (0x0F, 0x1F, 0x38))
    d = ImageDraw.Draw(im)
    rnd = random.Random(29)
    for _ in range(14):
        x, y = rnd.uniform(0, S), rnd.uniform(0, S)
        big = rnd.random() < 0.25
        r = (rnd.uniform(4.5, 6.0) if big else rnd.uniform(2.0, 3.6))
        col = (255, 255, 255) if rnd.random() < 0.6 else (0xCF, 0xE6, 0xFF)
        if big:  # a faint glow under the larger ones
            wrapped(d, x, y, r * 2.4, (0x22, 0x37, 0x58))
        wrapped(d, x, y, r, col)
    return im


def farm() -> Image.Image:
    im = Image.new("RGB", (S, S), (0x4E, 0x8C, 0x38))
    d = ImageDraw.Draw(im)
    rows = 5
    step = S / rows
    for i in range(rows):
        y = (i + 0.5) * step
        for j in range(rows):
            x = (j + 0.5 + (0.5 if i % 2 else 0)) * step
            wrapped(d, x, y, step * 0.16, (0x5B, 0x9A, 0x3F))
            wrapped(d, x, y - step * 0.05, step * 0.08, (0x6A, 0xAA, 0x48))
    return im


out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for name, make in (("tile_stars", stars), ("tile_farm", farm)):
    p = out / f"{name}.png"
    make().resize((SIZE, SIZE), Image.LANCZOS).save(p, optimize=True)
    print(p)
