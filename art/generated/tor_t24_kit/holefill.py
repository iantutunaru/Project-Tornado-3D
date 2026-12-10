"""holefill.py <name> [--clear-bg] -> <name>_hf.png: the cut-out tool's outline (it drops the model's grey drop
shadow) with every hole inside it filled back from the original picture (the tool eats light insides,
image-pipeline pitfalls). --clear-bg then clears, inside the filled holes only, the pixels near the background's
colour (the median of the four corners), with a soft ramp from 10 to 24 RGB away: a gear's real hole."""
import sys

import numpy as np
from PIL import Image, ImageDraw

name = sys.argv[1]
orig = Image.open(name + ".png").convert("RGBA")
tool = Image.open(name + "_cut.png").convert("RGBA")
a = np.asarray(tool)[:, :, 3].astype(float)
rgb = np.asarray(orig)[:, :, :3].astype(float)
# Outside = background reached from the border through pixels the tool made mostly transparent.
m = Image.fromarray(np.where(a > 128, 255, 0).astype("uint8"))
pad = Image.new("L", (m.width + 2, m.height + 2), 0)
pad.paste(m, (1, 1))
ImageDraw.floodfill(pad, (0, 0), 128)
outside = np.asarray(pad)[1:-1, 1:-1] == 128
hole = ~outside & (a <= 128)
a = np.where(hole, 255.0, a)
if "--clear-bg" in sys.argv:
    h, w = a.shape
    k = 8
    corners = np.concatenate([rgb[:k, :k].reshape(-1, 3), rgb[:k, -k:].reshape(-1, 3),
                              rgb[-k:, :k].reshape(-1, 3), rgb[-k:, -k:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    ramp = np.clip((dist - 10) / 14, 0, 1)
    inner = ~outside & (np.asarray(tool)[:, :, 3] <= 250)  # the tool's holes and their soft rims
    a = np.where(inner, a * ramp, a)
    print("background", bg.round(), "cleared px", int((inner & (ramp < 0.5)).sum()))
out = np.asarray(orig).copy()
out[:, :, 3] = a.round().clip(0, 255).astype("uint8")
im = Image.fromarray(out)
im = im.crop(im.getbbox())
im.save(name + "_hf.png")
print(name + "_hf.png", im.size)
