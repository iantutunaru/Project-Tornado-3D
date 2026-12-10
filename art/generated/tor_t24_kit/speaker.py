"""Draws the standard speaker glyph (a box, a cone flaring right, three arcs) white with a dark outline on the sheet
background, 1024 px: speaker_init.png, the start picture of jobs3_*.json's style pass (the model drew a 3D speaker
box from words alone; the user's note in TOR-T24 chat 3)."""
import math
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
W, SS = 1024, 4  # drawn at 4x, then shrunk for smooth edges
S = W * SS
k = S / 500  # coordinates on a 500 grid
INK, FILL = "#1b2433", "#ffffff"
im = Image.new("RGB", (S, S), "#d2d6db")
d = ImageDraw.Draw(im)


def P(pts):
    return [(x * k, y * k) for x, y in pts]


body = P([(40, 180), (135, 180), (262, 80), (280, 92), (280, 408), (262, 420), (135, 320), (40, 320)])
d.polygon(body, fill=FILL)
d.line(body + [body[0], body[1]], fill=INK, width=round(16 * k), joint="curve")
cx, cy = 275 * k, 250 * k


def arc(r, w, col, a=42):
    """An arc of width w inside radius r, with round ends."""
    d.arc([cx - r * k, cy - r * k, cx + r * k, cy + r * k], -a, a, fill=col, width=round(w * k))
    for ang in (-a, a):
        t, rr, h = math.radians(ang), (r - w / 2) * k, w * k / 2
        x, y = cx + rr * math.cos(t), cy + rr * math.sin(t)
        d.ellipse([x - h, y - h, x + h, y + h], fill=col)


for r in (80, 135, 190):
    arc(r, 44, INK)
for r in (80, 135, 190):
    arc(r - 8, 28, FILL, a=40)
im.resize((W, W), Image.LANCZOS).save(os.path.join(HERE, "speaker_init.png"))
print("speaker_init.png")
