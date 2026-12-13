"""TOR-T29 chat 2b: the itch.io page's background tiles for the theme sheet (TOR-T29-Q12), seamless 160 x 160 PNGs:
  stars  the cover's night sky (#0f1f38) with small white and pale blue stars, as frame.html's sky
  farm   a field green with soft rows of crop dots, for a light column
  saucers  (chat 2c) the stars' night with a saucer, a cat's head, a saucer, a cat's head, as a checkerboard (the user's
         ask), a shade lighter than the ground, the way Sushi Parade's waves come from its logo's ribbon
  saucers_green  the same on T3's field green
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
    rows = 6  # even: the half-step stagger then runs on across the tile's top and bottom edge (chat 2c's fresh read)
    step = S / rows
    for i in range(rows):
        y = (i + 0.5) * step
        for j in range(rows):
            x = (j + 0.5 + (0.5 if i % 2 else 0)) * step
            wrapped(d, x, y, step * 0.16, (0x5B, 0x9A, 0x3F))
            wrapped(d, x, y - step * 0.05, step * 0.08, (0x6A, 0xAA, 0x48))
    return im


NIGHT = {"ground": (0x0F, 0x1F, 0x38), "star": (0x5A, 0x74, 0x98),
         "disc": (0x24, 0x3D, 0x67), "dome": (0x30, 0x4E, 0x7D), "light": (0x50, 0x76, 0xAE)}
GREEN = {"ground": (0x4E, 0x8C, 0x38), "star": None,
         "disc": (0x45, 0x80, 0x31), "dome": (0x5B, 0x9A, 0x3F), "light": (0x79, 0xB8, 0x4F)}
DISC = DOME = LIGHT = (0, 0, 0)  # set by saucers() for the palette it draws


def saucer_at(d: ImageDraw.ImageDraw, x: float, y: float) -> None:
    w, h = S * 0.17, S * 0.045
    d.ellipse((x - w * 0.42, y - h * 2.1, x + w * 0.42, y + h * 0.4), fill=DOME)
    d.ellipse((x - w, y - h, x + w, y + h), fill=DISC)
    r = S * 0.006
    for k in (-0.6, -0.2, 0.2, 0.6):  # its lights
        d.ellipse((x + k * w - r, y - r * 1.2, x + k * w + r, y + r * 0.8), fill=LIGHT)


def cat_at(d: ImageDraw.ImageDraw, x: float, y: float) -> None:
    """The crew cat's head as a flat icon (TOR-T33's icon_face): two antennae with balls, tall pointed ears, a round head,
    big eyes a shade darker."""
    u = S * 0.012  # one unit: the head is about 13 units wide, 24 tall with the antennae
    y += 2 * u  # the ears and antennae rise above the head: centre the whole icon in its cell
    for side in (-1, 1):
        d.line((x + side * 1.0 * u, y - 6 * u, x + side * 2.0 * u, y - 12.5 * u), fill=DOME, width=round(u))
        d.ellipse((x + side * 2.0 * u - 1.4 * u, y - 14.1 * u, x + side * 2.0 * u + 1.4 * u, y - 11.3 * u), fill=LIGHT)
        d.polygon([(x + side * 7.0 * u, y - 1.0 * u), (x + side * 7.4 * u, y - 11.0 * u), (x + side * 3.2 * u, y - 5.0 * u)],
                  fill=DOME)
    d.ellipse((x - 6.8 * u, y - 6.4 * u, x + 6.8 * u, y + 5.6 * u), fill=DOME)
    for side in (-1, 1):
        d.ellipse((x + side * 2.7 * u - 1.7 * u, y - 1.8 * u, x + side * 2.7 * u + 1.7 * u, y + 1.8 * u), fill=DISC)


def saucers(pal: dict = NIGHT) -> Image.Image:
    """A saucer, a cat, a saucer, a cat (the user, chat 2c): a checkerboard of the two icons a shade off the ground
    (NIGHT for T1 and T2, GREEN for T3), the night with a few faint stars between them."""
    global DISC, DOME, LIGHT
    DISC, DOME, LIGHT = pal["disc"], pal["dome"], pal["light"]
    im = Image.new("RGB", (S, S), pal["ground"])
    d = ImageDraw.Draw(im)
    rnd = random.Random(31)
    for _ in range(6 if pal["star"] else 0):
        wrapped(d, rnd.uniform(0, S), rnd.uniform(0, S), rnd.uniform(1.8, 2.8), pal["star"])
    c = S / 4
    for i, j, draw in ((1, 1, saucer_at), (3, 1, cat_at), (1, 3, cat_at), (3, 3, saucer_at)):
        draw(d, i * c, j * c)
    return im


out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for name, make in (("tile_stars", stars), ("tile_farm", farm), ("tile_saucers", saucers),
                   ("tile_saucers_green", lambda: saucers(GREEN))):
    p = out / f"{name}.png"
    make().resize((SIZE, SIZE), Image.LANCZOS).save(p, optimize=True)
    print(p)
