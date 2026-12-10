"""make_jobs3.py: the four pictures of kit B redrawn after round 2 (TOR-T24-Q26, Q28): the edge arrow's bubble with a round
window (no second tip inside the rim), the speed rocket with fins of metal and one flame, the video ad with an even play
triangle, the trophy in the set's flat ink look. Each is painted over a guide drawn here (guides2/<name>.png), as
make_jobs2.py's guided ones. Run from the project's root:
comfy_gen.py art/generated/tor_t24_kit/jobs6_B.json --lora tor/torui_1250.safetensors --out art/generated/tor_t24_kit/r1/B3"""
import json
import math
import os

from PIL import Image, ImageDraw

from make_jobs2 import ALIEN, END, GOLD, GREY, GUIDES, HERE, INK, METAL, NAVY, ROOT, S, WHITE, solid, thick

CYAN, SHADE, DEEP_GOLD = "#3fe0ff", "#8d97a5", "#c98a1c"


def turned(draw, turn=0):
    """What `draw` paints, turned by `turn` degrees, on the sheet's grey."""
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw(ImageDraw.Draw(layer))
    layer = layer.rotate(turn, Image.BICUBIC, center=(S / 2, S / 2)).resize((S // 2, S // 2), Image.LANCZOS)
    im = Image.new("RGB", layer.size, GREY)
    im.paste(layer, mask=layer.getchannel("A"))
    return im


def bubble():
    # The outer shape is sheet 2's (a disc with a tip to the right); the window is a circle of its own.
    im = Image.new("RGB", (S, S), GREY)
    d = ImageDraw.Draw(im)
    cx, cy = 900, 1024
    for r, tip, c in ((700, 1900, INK), (670, 1860, METAL)):
        a = math.acos(r / (tip - cx))
        x, y = cx + r * math.cos(a), r * math.sin(a)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
        d.polygon([(x, cy - y), (tip, cy), (x, cy + y)], fill=c)
    for r, c in ((570, INK), (545, NAVY)):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
    return im.resize((S // 2, S // 2), Image.LANCZOS)


def ad():
    im = Image.new("RGB", (S, S), GREY)
    d = ImageDraw.Draw(im)
    for g, r, c in ((0, 170, INK), (34, 140, METAL), (170, 90, INK), (200, 70, NAVY)):
        d.rounded_rectangle([250 + g, 400 + g, 1798 - g, 1648 - g], r, fill=c)
    # An even triangle: its middle, a third of the way from its back, on the screen's middle.
    h = 420
    p = [(1024 - h / 3 - 10, 1024 - h / math.sqrt(3)), (1024 + 2 * h / 3 - 10, 1024), (1024 - h / 3 - 10, 1024 + h / math.sqrt(3))]
    solid(d, p, 80, INK)
    solid(d, p, 50, WHITE)
    return im.resize((S // 2, S // 2), Image.LANCZOS)


def rocket(d):
    def curve(x0, x1, y0, y1, bow):
        """A side of the hull from (x0, y0) to (x1, y1), bowed out."""
        return [(x0 + (x1 - x0) * t + bow * math.sin(math.pi * t), y0 + (y1 - y0) * t) for t in [i / 30 for i in range(31)]]
    c = 1024
    # The one flame, under the nozzle.
    d.polygon([(c - 150, 1440), *curve(c - 170, c, 1480, 1930, -60), *curve(c, c + 170, 1930, 1480, 60), (c + 150, 1440)], fill=INK)
    d.polygon([(c - 120, 1440), *curve(c - 130, c, 1480, 1870, -50), *curve(c, c + 130, 1870, 1480, 50), (c + 120, 1440)], fill=CYAN)
    # The fins: violet glass, so they are no flames.
    for s in (-1, 1):
        fin = [(c + s * 230, 960), (c + s * 470, 1250), (c + s * 470, 1480), (c + s * 190, 1340)]
        solid(d, fin, 34, INK)
        solid(d, fin, 8, "#8a5bd8")
    # The nozzle.
    d.rounded_rectangle([c - 190, 1330, c + 190, 1480], 30, fill=INK)
    d.rounded_rectangle([c - 160, 1350, c + 160, 1452], 20, fill=SHADE)
    # The hull, its nose and its window.
    hull = curve(c, c + 210, 200, 1380, 150) + curve(c - 210, c, 1380, 200, -150)
    thick(d, hull, 60, INK, closed=True)
    d.polygon(hull, fill=METAL)
    nose = [p for p in hull if p[1] <= 520]
    d.polygon(nose, fill="#8a5bd8")
    d.line([(min(x for x, _ in nose), 520), (max(x for x, _ in nose), 520)], fill=INK, width=34)
    for r, f in ((165, INK), (132, CYAN)):
        d.ellipse([c - r, 800 - r, c + r, 800 + r], fill=f)


def trophy(d):
    c = 1024
    for s in (-1, 1):  # the handles, open rings behind the cup
        x = c + s * 520
        d.ellipse([x - 290, 400, x + 290, 980], fill=INK)
        d.ellipse([x - 256, 434, x + 256, 946], fill=GOLD)
        d.ellipse([x - 150, 540, x + 150, 840], fill=INK)
        d.ellipse([x - 116, 574, x + 116, 806], fill=GREY)
    d.polygon([(c - 90, 1150), (c + 90, 1150), (c + 130, 1500), (c - 130, 1500)], fill=INK)
    d.polygon([(c - 60, 1150), (c + 60, 1150), (c + 98, 1500), (c - 98, 1500)], fill=DEEP_GOLD)
    bowl = [(c - 430, 340), (c + 430, 340), (c + 400, 760)]
    bowl += [(c + 400 * math.cos(a), 760 + 440 * math.sin(a)) for a in [math.pi * i / 40 for i in range(41)]]
    solid(d, bowl, 34, INK)
    solid(d, bowl, 6, GOLD)
    hexagon = [(c + 190 * math.cos(math.radians(60 * i - 30)), 800 + 190 * math.sin(math.radians(60 * i - 30))) for i in range(6)]
    solid(d, hexagon, 28, INK)
    solid(d, hexagon, 4, CYAN)
    d.rounded_rectangle([c - 330, 1470, c + 330, 1680], 50, fill=INK)
    d.rounded_rectangle([c - 298, 1500, c + 298, 1650], 30, fill=METAL)


GUIDED = {
    "bubble": (bubble, "a blank round marker with a pointed tip to the right, a thick polished silver metal rim around an "
                       "empty round dark navy blue glass window, the window a perfect circle"),
    "ad": (ad, "a video screen icon, a thick polished silver metal frame, dark navy blue glass and a white play triangle in the "
               "middle pointing straight right"),
    "speed": (lambda: turned(rocket, -28), "a small rocket icon, a silver metal hull with a round cyan window, a violet nose, two "
              "violet glass fins and one cyan flame under it, a dark outline"),
    "trophy": (lambda: turned(trophy), "a flat glossy cartoon icon of a gold trophy cup with two round handles, a cyan hexagon gem "
               "on it and a silver metal base, a thick dark outline, no shadow"),
}

if __name__ == "__main__":
    jobs = []
    for name, (draw, words) in GUIDED.items():
        im = draw()
        im.save(os.path.join(GUIDES, f"{name}{'2' if name == 'bubble' else ''}.png"))
        guide = f"{ROOT}/{name}{'2' if name == 'bubble' else ''}.png"
        for seed in (11, 23, 37):
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, redraw image 1 exactly, every shape, edge and position kept "
                         f"the same: {words}, {ALIEN}, {END}", "seed": seed, "init": guide, "refs": [guide],
                         "denoise": 0.7, "steps": 8, "w": im.width, "h": im.height})
    with open(os.path.join(HERE, "jobs6_B.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs), "jobs")
