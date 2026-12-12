"""make_jobs.py: TOR-T33 sheet 1's pictures, in the kit's alien tech look (torui at step 1250, TOR-T24-Q12; TOR-T33-Q2 to
Q6). Draws a plain guide for each simple shape (guides/<name>.png; the style model tilts symmetric shapes painted from
words alone, image-pipeline's pitfalls) and writes jobs1.json: the guided ones as a style pass over their guide (denoise
0.70 at 8 steps, as tor_t24_kit/make_jobs2.py), the objects and the icon's scenes from words. Two seeds a piece. No
reference picture comes from outside this folder: no Synty file, no shot of the game, no look reference (TOR-Q13, Q10).
The cat is never painted here: it is set into the saucers and the dome afterwards from art/hero's poses (compose.py).
Run from the project's root:
comfy_gen.py art/generated/tor_t33/jobs1.json --lora tor/torui_1250.safetensors --out art/generated/tor_t33/r1/a"""
import json
import math
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
GUIDES = os.path.join(HERE, "guides")
ROOT = "art/generated/tor_t33/guides"  # job paths are read from the project's root
GREY, WHITE, INK, NAVY, METAL = "#d2d6db", "#ffffff", "#1b2433", "#16243a", "#c4ccd6"
GOLD, CYAN, BLUE, ORANGE = "#f2c53d", "#3fd0ff", "#3f9fd8", "#f5b04a"
S = 2048  # drawn at twice the size, then halved
END = "centred, on a plain light grey background, no text, no letters"
BLEED = "full bleed edge to edge, no text, no letters, no border"
ALIEN = "alien sci-fi tech style"
SEEDS = (11, 23)


def blank(w=S, h=S):
    im = Image.new("RGB", (w, h), GREY)
    return im, ImageDraw.Draw(im)


def thick(d, pts, w, fill, closed=False):
    """A line of width w with round ends and joints."""
    run = pts + [pts[0]] if closed else pts
    d.line(run, fill=fill, width=w)
    for x, y in run:
        d.ellipse([x - w // 2, y - w // 2, x + w // 2, y + w // 2], fill=fill)


def solid(d, pts, r, fill):
    """A polygon with its corners rounded by r."""
    d.polygon(pts, fill=fill)
    thick(d, pts, 2 * r, fill, closed=True)


def star_pts(outer=700, inner=340, cy=1064):
    """make_jobs2.py's star, so the kit's star (src/ui/kit/star.webp) and its socket share one outline."""
    p = []
    for i in range(10):
        r, a = (outer if i % 2 == 0 else inner), math.radians(-90 + 36 * i)
        p.append((1024 + r * math.cos(a), cy + r * math.sin(a)))
    return p


def socket_kit(d):
    p = star_pts()
    for r, c in ((130, INK), (100, METAL), (60, INK), (40, NAVY)):
        solid(d, p, r, c)


def star_new(d):
    # A chunkier star: shorter points, rounder corners.
    p = star_pts(660, 390)
    for r, c in ((170, INK), (120, GOLD)):
        solid(d, p, r, c)
    solid(d, star_pts(400, 240, 1000), 60, "#ffe680")


def socket_new(d):
    p = star_pts(660, 390)
    for r, c in ((170, INK), (130, METAL), (90, INK), (70, NAVY)):
        solid(d, p, r, c)


def arc_pts(cx, cy, r, a0, a1, n=60):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


def again(d):
    # The pause's Restart: a round arrow, open at the top right, its head pointing on round (as the SVG stand-in).
    p = arc_pts(1024, 1060, 560, -40, 250)
    head = [(1150, 300), (1640, 420), (1420, 880)]
    thick(d, p, 330, INK)
    solid(d, head, 70, INK)
    thick(d, p, 200, WHITE)
    solid(d, head, 10, WHITE)


def note_shape(d, dx=0, k=1.0):
    """Two quavers on one beam, white with a dark outline, as the settings' SVG note (src/ui/settings.ts)."""
    def P(x, y):
        return (dx + 1024 + (x - 1024) * k, 1024 + (y - 1024) * k)
    stem = [P(760, 1400), P(760, 560), P(1400, 430), P(1400, 1270)]
    heads = [(P(600, 1420), 190 * k, 150 * k), (P(1240, 1290), 190 * k, 150 * k)]
    for w, c, grow in ((260 * k, INK, 55 * k), (130 * k, WHITE, 0)):
        thick(d, stem, int(w), c)
        for (x, y), rx, ry in heads:
            d.ellipse([x - rx - grow, y - ry - grow, x + rx + grow, y + ry + grow], fill=c)
    beam = [P(760, 560), P(1400, 430), P(1400, 600), P(760, 730)]
    solid(d, beam, int(60 * k), WHITE)


def note(d):
    note_shape(d)


def note_off(d):
    # The kit's sound off is the speaker with a small white cross beside it (make_jobs2.py, soundoff): the same here.
    note_shape(d, dx=-260, k=0.82)
    for w, c in ((240, INK), (130, WHITE)):
        thick(d, [(1360, 860), (1700, 1200)], w, c)
        thick(d, [(1700, 860), (1360, 1200)], w, c)


def clock(d):
    # The countdown chip's clock: the kit's stopwatch (make_jobs2.py, watch) without its green plus.
    d.rounded_rectangle([930, 250, 1118, 480], 40, fill=INK)
    d.rounded_rectangle([955, 275, 1093, 460], 25, fill=METAL)
    for r, c in ((700, INK), (670, METAL), (530, INK), (515, NAVY)):
        d.ellipse([1024 - r, 1120 - r, 1024 + r, 1120 + r], fill=c)
    for a, ln in ((-90, 380), (30, 260)):
        x, y = 1024 + ln * math.cos(math.radians(a)), 1120 + ln * math.sin(math.radians(a))
        thick(d, [(1024, 1120), (x, y)], 150, INK)
        thick(d, [(1024, 1120), (x, y)], 70, WHITE)


def banner(d):
    # The finish over the climb: a chequered banner between two poles (drawn on a 2:1 canvas, w 2048, h 1024).
    for x in (200, 1848):
        d.rounded_rectangle([x - 46, 160, x + 46, 960], 30, fill=INK)
        d.rounded_rectangle([x - 28, 180, x + 28, 940], 20, fill=METAL)
        d.ellipse([x - 80, 90, x + 80, 250], fill=INK)
        d.ellipse([x - 58, 112, x + 58, 228], fill=CYAN)
    d.rounded_rectangle([250, 300, 1798, 640], 30, fill=INK)
    sq = 76
    for i, x in enumerate(range(272, 1776, sq)):
        for j, y in enumerate(range(322, 618, sq)):
            d.rectangle([x, y, min(x + sq, 1776) - 1, min(y + sq, 618) - 1], fill=WHITE if (i + j) % 2 == 0 else INK)


def tube(d):
    # A lane: an upright glass tube with silver caps and a beam of light inside (drawn on a 1:2 canvas, w 1024, h 2048).
    d.rounded_rectangle([262, 120, 762, 1928], 250, fill=INK)
    d.rounded_rectangle([292, 150, 732, 1898], 220, fill="#9fe6ff")
    d.rounded_rectangle([420, 240, 604, 1808], 92, fill=WHITE)
    for y0 in (90, 1758):
        d.rounded_rectangle([212, y0, 812, y0 + 200], 60, fill=INK)
        d.rounded_rectangle([238, y0 + 26, 786, y0 + 174], 44, fill=METAL)


def frame(back):
    def draw(d):
        # A blank album card, 11:16 (w 1408, h 2048): a silver frame, the coloured back inside, a strip below for the name.
        d.rounded_rectangle([40, 40, 1368, 2008], 120, fill=INK)
        d.rounded_rectangle([70, 70, 1338, 1978], 100, fill=METAL)
        d.rounded_rectangle([140, 140, 1268, 1640], 60, fill=INK)
        d.rounded_rectangle([160, 160, 1248, 1620], 46, fill=back)
        d.rounded_rectangle([160, 1700, 1248, 1910], 46, fill="#e9f3f8" if back != NAVY else "#24364c")
    return draw


def plate(d):
    # The logo's plate: a wide badge with round ends (drawn on a 2:1 canvas, w 2048, h 1024).
    for g, c in ((0, INK), (24, METAL), (80, INK), (96, NAVY)):
        d.rounded_rectangle([100 + g, 220 + g, 1948 - g, 804 - g], 292 - g, fill=c)


GUIDED = {
    "socket_kit": (socket_kit, (S, S), "an empty star-shaped socket, a recessed hollow of dark navy blue glass in a polished silver "
                                       "metal rim, a dark outline"),
    "star_new": (star_new, (S, S), "a chunky glossy gold star with rounded points and a bright shine, a thick dark outline, "
                                   "a cute game icon"),
    "socket_new": (socket_new, (S, S), "an empty star-shaped socket, a recessed hollow of dark navy blue glass in a polished "
                                       "silver metal rim, a thick dark outline"),
    "again": (again, (S, S), "a white round arrow icon going round in a circle, a dark outline and a dim cyan glow"),
    "note": (note, (S, S), "a white music note icon, two notes joined by a beam, a dark outline and a dim cyan glow"),
    "noteoff": (note_off, (S, S), "a white music note icon with a small white cross beside it, a dark outline, a dim cyan glow"),
    "clock": (clock, (S, S), "a stopwatch with a polished silver metal case and a dark navy blue glass face with two white hands"),
    "banner": (banner, (S, S // 2), "a black and white chequered racing finish banner stretched between two polished silver "
                                    "metal poles with glowing cyan lights on top"),
    "tube": (tube, (S // 2, S), "an upright glass tube with polished silver metal caps at both ends, a glowing cyan beam of "
                                "light inside it"),
    "frame_blue": (frame(BLUE), (1408, 2048), "a blank collector card, a polished silver metal frame around a glossy blue "
                                              "glass panel with a faint hexagon pattern, a pale strip at the bottom"),
    "frame_orange": (frame(ORANGE), (1408, 2048), "a blank collector card, a polished silver metal frame around a glossy "
                                                  "warm orange glass panel with a faint hexagon pattern, a pale strip at the bottom"),
    "frame_locked": (frame(NAVY), (1408, 2048), "a blank collector card, a dull dark grey metal frame around an empty dark "
                                                "navy blue glass panel, a dark strip at the bottom"),
    "plate": (plate, (S, S // 2), "a blank wide badge plate with round ends, dark navy blue glass in a polished silver metal "
                                  "frame, a dim cyan glow along the frame"),
}
WORDS = {
    "saucer_front": ("a cute chunky flying saucer seen from the front and a little above, a polished silver metal hull with "
                     "a ring of glowing cyan lights, a big clear empty glass dome on top, a dark outline, " + END, 1024, 1024),
    "saucer_side": ("a small cute flying saucer seen from the side, a polished silver metal hull with a band of glowing cyan "
                    "lights, a clear empty glass dome on top, a dark outline, " + END, 1024, 1024),
    "medal": ("a blank round gold medal with a smooth plain centre and a polished rim, a short cyan and white ribbon on top, "
              "a dark outline, " + END, 1024, 1024),
    "icon_dome": ("a big clear empty glass dome with a polished silver metal rim at the bottom, glowing cyan lights on the rim, "
                  "deep blue space with small stars behind it, " + BLEED, 1024, 1024),
    "icon_cow": ("a cute silver flying saucer with glowing cyan lights beaming up a small surprised cartoon black and white cow "
                 "in a wide cyan tractor beam, a green field below, a dark blue night sky, " + BLEED, 1024, 1024),
    "icon_beam": ("a cute silver flying saucer seen from the front with a big clear empty glass dome on top, glowing cyan lights, "
                  "a wide cyan tractor beam shining down below it, a dark blue night sky with small stars, " + BLEED, 1024, 1024),
}

if __name__ == "__main__":
    os.makedirs(GUIDES, exist_ok=True)
    jobs = []
    for name, (draw, size, words) in GUIDED.items():
        im, d = blank(*size)
        draw(d)
        im = im.resize((size[0] // 2, size[1] // 2), Image.LANCZOS)
        im.save(os.path.join(GUIDES, f"{name}.png"))
        for seed in SEEDS:
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, redraw image 1 exactly, every shape, edge and position "
                         f"kept the same: {words}, {ALIEN}, {END}", "seed": seed, "init": f"{ROOT}/{name}.png",
                         "refs": [f"{ROOT}/{name}.png"], "denoise": 0.7, "steps": 8, "w": im.width, "h": im.height})
    for name, (words, w, h) in WORDS.items():
        for seed in SEEDS:
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, {words}, {ALIEN}", "seed": seed, "w": w, "h": h})
    with open(os.path.join(HERE, "jobs1.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs), "jobs")
