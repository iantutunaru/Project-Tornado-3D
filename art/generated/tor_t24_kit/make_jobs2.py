"""make_jobs2.py: sheet 2's pictures in kit B, alien tech (TOR-T24-Q16, Q20, Q22, Q23, Q25). Draws a plain guide for each
simple shape (guides2/<name>.png; the style model tilts symmetric shapes painted from words alone, image-pipeline's
pitfalls) and writes jobs5_B.json: the guided ones as a style pass over their guide (denoise 0.70 at 8 steps, as
speaker.py's sound icon), the objects from words. Two seeds a piece, torui at step 1250. Run from the project's root:
comfy_gen.py art/generated/tor_t24_kit/jobs5_B.json --lora tor/torui_1250.safetensors --out art/generated/tor_t24_kit/r1/B2"""
import json
import math
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
GUIDES = os.path.join(HERE, "guides2")
ROOT = "art/generated/tor_t24_kit/guides2"  # job paths are read from the project's root
GREY, WHITE, INK, NAVY, METAL = "#d2d6db", "#ffffff", "#1b2433", "#16243a", "#c4ccd6"
GOLD, VIOLET = "#f2c53d", "#8a5bd8"
S = 2048  # drawn at twice the size, then halved
END = "centred, on a plain light grey background, no text, no letters"
ALIEN = "alien sci-fi tech style"


def blank():
    im = Image.new("RGB", (S, S), GREY)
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


def stroke(d, lines, w):
    """White strokes with a dark outline."""
    for p in lines:
        thick(d, p, w + 110, INK)
    for p in lines:
        thick(d, p, w, WHITE)


def tri(d):
    p = [(640, 560), (1500, 1024), (640, 1488)]
    for r, c in ((190, INK), (160, METAL), (60, INK), (40, WHITE)):
        solid(d, p, r, c)


def chev(d):
    a = [(520, 560), (960, 1024), (520, 1488)]
    stroke(d, [a, [(x + 560, y) for x, y in a]], 190)


def bubble(d):
    # A disc with a pointed tip to the right: metal rim, navy face left empty for the thing's picture.
    cx, cy = 900, 1024
    for r, tip, c in ((700, 1900, INK), (670, 1860, METAL), (540, 1640, INK), (520, 1600, NAVY)):
        a = math.acos(r / (tip - cx))
        x, y = cx + r * math.cos(a), r * math.sin(a)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
        d.polygon([(x, cy - y), (tip, cy), (x, cy + y)], fill=c)


def tick(d):
    p = [(520, 1080), (880, 1440), (1540, 660)]
    thick(d, p, 420, INK)
    thick(d, p, 300, "#4fd03a")


def close(d):
    stroke(d, [[(620, 620), (1428, 1428)], [(1428, 620), (620, 1428)]], 260)


def home(d):
    roof = [(1024, 480), (1620, 1010), (428, 1010)]
    body = [(620, 1000), (1428, 1000), (1428, 1540), (620, 1540)]
    for r, c in ((100, INK), (45, WHITE)):
        solid(d, roof, r, c)
        solid(d, body, r, c)
    d.rounded_rectangle([890, 1200, 1158, 1585], 50, fill=INK)


def soundoff(d):
    k = S / 500  # speaker.py's cone, so sound and sound off are one family
    cone = [(x * k, y * k) for x, y in [(45, 180), (135, 180), (262, 80), (280, 92), (280, 408), (262, 420), (135, 320),
                                        (45, 320)]]
    solid(d, cone, 34, INK)
    d.polygon(cone, fill=WHITE)
    stroke(d, [[(1320, 850), (1668, 1198)], [(1668, 850), (1320, 1198)]], 130)


def star(d):
    p = []
    for i in range(10):
        r, a = (700 if i % 2 == 0 else 340), math.radians(-90 + 36 * i)
        p.append((1024 + r * math.cos(a), 1064 + r * math.sin(a)))
    for r, c in ((130, INK), (100, METAL), (30, GOLD)):
        solid(d, p, r, c)


def slip(d):
    # A ticket about four times wider than tall (drawn on the middle of the square, then cropped to 2:1): round bites
    # in both ends, a row of holes before the stub where the client's stamp goes.
    for g, c in ((0, INK), (14, METAL), (56, INK), (66, NAVY)):
        d.rounded_rectangle([120 + g, 800 + g, 1928 - g, 1248 - g], 70 - g // 2, fill=c)
    for x in (120, 1928):
        for r, c in ((122, INK), (108, METAL), (66, INK), (56, GREY)):
            d.ellipse([x - r, 1024 - r, x + r, 1024 + r], fill=c)
    d.rectangle([0, 780, 112, 1270], fill=GREY)
    d.rectangle([1936, 780, S, 1270], fill=GREY)
    for y in range(900, 1170, 58):
        d.ellipse([1500, y - 14, 1528, y + 14], fill=METAL)


def watch(d):
    d.rounded_rectangle([930, 330, 1118, 560], 40, fill=INK)
    d.rounded_rectangle([955, 355, 1093, 540], 25, fill=METAL)
    for r, c in ((640, INK), (610, METAL), (480, INK), (465, NAVY)):
        d.ellipse([1024 - r, 1140 - r, 1024 + r, 1140 + r], fill=c)
    stroke(d, [[(1024, 1140), (1024, 840)], [(1024, 1140), (1230, 1250)]], 60)
    for w, c in ((260, INK), (180, "#4fd03a")):
        thick(d, [(1560, 1320), (1560, 1760)], w, c)
        thick(d, [(1340, 1540), (1780, 1540)], w, c)


GUIDED = {
    "slip": (slip, "a blank wide ticket with a round bite in each end, dark navy blue glass in a polished silver metal "
                   "frame, a line of small holes near its right end"),
    "time": (watch, "a stopwatch with a polished silver metal case and a dark navy blue glass face with two white "
                    "hands, a green plus sign in front of it"),
    "tri": (tri, "a white glossy triangle arrow pointing right in a polished silver metal rim"),
    "chev": (chev, "a double white chevron arrow pointing right with a dark outline and a dim cyan glow"),
    "bubble": (bubble, "a blank round marker with a pointed tip to the right, a polished silver metal rim around an "
                       "empty dark navy blue glass face"),
    "tick": (tick, "a glossy green check mark icon with a dark outline"),
    "close": (close, "a white cross icon with a dark outline and a dim cyan glow"),
    "home": (home, "a white house icon with a dark outline and a dim cyan glow"),
    "soundoff": (soundoff, "a white loudspeaker icon with a small white cross beside it, a dark outline, a dim cyan "
                           "glow"),
    "star": (star, "a glossy gold star in a polished silver metal rim"),
}
WORDS = {
    "chip": ("a blank long thin wide panel, dark navy blue glass in a polished silver metal frame with cut corners, "
             "a dim cyan glow along the frame", 1024, 512),
    "stamp": ("a round violet glass seal with a silver metal rim and a simple alien head emblem in the middle", 1024,
              1024),
    "lock": ("a closed padlock icon, a chunky gold glass body in a silver metal frame, a thick silver shackle, a dark "
             "outline, seen from the front", 1024, 1024),
    "size": ("a small flying saucer seen from the side with a big white arrow pointing up above it, an icon, a dark "
             "outline", 1024, 1024),
    "speed": ("a small rocket engine with a cyan flame and two speed lines, an icon, a dark outline", 1024, 1024),
    "shop": ("a shopping bag of violet glass with silver metal trim and a gold hexagon emblem, an icon, a dark "
             "outline", 1024, 1024),
    "album": ("a closed collector's card album of cyan glass with silver metal corners and a small cat head emblem on "
              "the cover, an icon, a dark outline", 1024, 1024),
    "ad": ("a small video screen with a silver metal frame, dark navy blue glass and a white play triangle in the "
           "middle, an icon, a dark outline", 1024, 1024),
    "trophy": ("a gold trophy cup with a silver metal base and a hexagon emblem, an icon, a dark outline", 1024, 1024),
}

if __name__ == "__main__":
    os.makedirs(GUIDES, exist_ok=True)
    jobs = []
    for name, (draw, words) in GUIDED.items():
        im, d = blank()
        draw(d)
        im = im.resize((1024, 1024), Image.LANCZOS)
        if name == "slip":
            im = im.crop((0, 256, 1024, 768))
        im.save(os.path.join(GUIDES, f"{name}.png"))
        for seed in (11, 23):
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, redraw image 1 exactly, every shape, edge and position kept "
                         f"the same: {words}, {ALIEN}, {END}", "seed": seed, "init": f"{ROOT}/{name}.png",
                         "refs": [f"{ROOT}/{name}.png"], "denoise": 0.7, "steps": 8, "w": im.width, "h": im.height})
    for name, (words, w, h) in WORDS.items():
        for seed in (11, 23):
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, {words}, {ALIEN}, {END}", "seed": seed,
                         "w": w, "h": h})
    with open(os.path.join(HERE, "jobs5_B.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs), "jobs")
