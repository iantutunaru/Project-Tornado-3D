"""Look C's textures for the game (TOR-T12-Q10): from generated pictures to the files the view multiplies in.

Usage: python tools/look_c_textures.py [--spec art/generated/look_c_textures.json] [--out src/view/textures]
                                       [--set <name>]

The spec names, per set (a set is one version of look C, e.g. "plain" and "paint"), each role's source picture
(made by the image tool from text prompts only, TOR-Q13) and how to treat it:

  {"sets": {"plain": {"grass": {"src": "...png", "colour": true, "spread": 0.07},
                      "wall":  {"src": "...png", "spread": 0.10},
                      "roof":  {"src": "...png", "spread": 0.12, "rows": true}}},
   "size": 512}

Every texture is a multiplier the view applies as data (no sRGB decode) times 2 (src/view/light.ts), so each is set
to a mean of exactly 128: the colour under it stays the atlas's (walls, roofs) or the ground tint's (grass) on
average, and only the pattern is added. "spread" is the standard deviation of the brightness after that, as a share of
full range: the knob for how calm the surface stays (TOR-T12-Q3 point 1). Walls and roofs become grey (one texture
for red and white walls alike); grass keeps its colour, each channel set to the mean separately. "rows": true cuts the
picture to a whole number of its dark horizontal lines before the resize, so rows of shingles meet when the texture
repeats up the roof. Writes look_c_<set>_<role>.png into --out; exit 1 with no file written when a source is missing
or a picture shows no rows where rows are asked for.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROLES = ("grass", "wall", "roof")


def row_crop(a):
    """Cuts the picture between its first and last dark row line (brightness minima of the row profile), so it holds a
    whole number of rows. Returns the cut picture and the number of rows; exits when fewer than 3 lines are found."""
    lum = a.mean(axis=2).mean(axis=1)
    smooth = np.convolve(lum, np.ones(5) / 5, mode="same")
    lo = smooth.mean() - 1.0 * smooth.std()
    lines = []
    for y in range(3, len(smooth) - 3):
        if smooth[y] < lo and smooth[y] == smooth[y - 3:y + 4].min():
            if not lines or y - lines[-1] > 20:
                lines.append(y)
    if len(lines) < 3:
        return None, len(lines)
    return a[lines[0]:lines[-1]], len(lines) - 1


def treat(path, spec, size):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float64)
    if spec.get("rows"):
        a, n = row_crop(a)
        if a is None:
            raise SystemExit(f"look_c_textures: {path} shows {n} row lines; rows asked for")
    img = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((size, size), Image.LANCZOS)
    a = np.asarray(img).astype(np.float64)
    if spec.get("colour"):
        lum = a.mean(axis=2)
        dev = lum - lum.mean()
        scale = spec["spread"] * 255 / max(dev.std(), 1e-6)
        # Each channel to a mean of 128, its pattern scaled by the brightness spread's factor (the hue keeps its swing).
        out = np.stack([128 + (a[..., c] - a[..., c].mean()) * scale for c in range(3)], axis=2)
    else:
        g = a @ np.array([0.299, 0.587, 0.114])
        dev = g - g.mean()
        g = 128 + dev * (spec["spread"] * 255 / max(dev.std(), 1e-6))
        out = np.repeat(g[..., None], 3, axis=2)
    # Clipping at white or black moves the mean (a mostly white wall of boards): shift it back until it holds.
    for _ in range(8):
        out = out.clip(0, 255)
        out += 128 - out.mean()
    out = out.clip(0, 255).round().astype(np.uint8)
    if abs(out.mean() - 128) > 0.5:
        raise SystemExit(f"look_c_textures: {path} does not settle at a mean of 128 ({out.mean():.1f}); lower its spread")
    return out


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("--spec", default=os.path.join(ROOT, "art", "generated", "look_c_textures.json"))
    p.add_argument("--out", default=os.path.join(ROOT, "src", "view", "textures"))
    p.add_argument("--set")
    a = p.parse_args(argv)
    spec = json.load(open(a.spec, encoding="utf-8"))
    sets = spec["sets"] if not a.set else {a.set: spec["sets"][a.set]}
    jobs = []
    for name, roles in sets.items():
        for role in ROLES:
            r = roles.get(role)
            if r is None:
                sys.exit(f"look_c_textures: set {name} has no {role}")
            src = os.path.join(ROOT, r["src"])
            if not os.path.isfile(src):
                sys.exit(f"look_c_textures: missing {src}")
            jobs.append((name, role, src, r))
    made = [(n, role, treat(src, r, spec.get("size", 512))) for n, role, src, r in jobs]  # all made before any written
    os.makedirs(a.out, exist_ok=True)
    for n, role, arr in made:
        path = os.path.join(a.out, f"look_c_{n}_{role}.png")
        Image.fromarray(arr).save(path, optimize=True)
        print(f"{path} mean {arr.mean():.1f} spread {arr.mean(axis=2).std() / 255:.3f}")


if __name__ == "__main__":
    main(sys.argv[1:])
