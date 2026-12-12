"""Look C's textures for the game (TOR-T12-Q10): from generated pictures to the files the view multiplies in.

Usage: python tools/look_c_textures.py [--spec art/generated/look_c_textures.json] [--out src/view/textures]
                                       [--set <name>] [--src-root <folder>]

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

A set may name its own roles ("roles": [...], in place of grass, wall and roof), its files' prefix ("prefix", in place
of look_c) and grey roles to pack into one RGB picture ("pack": [three roles] writes <prefix>_<set>_pack.png, one role a channel,
in place of their own files; RGB only, since a browser may premultiply a PNG's alpha and blur the other channels): the
ground sheet's option (c), three ground patterns read by one sampler (TOR-T12-Q27). A pack may hold one or two roles;
its other channels are 128 (a pattern that changes nothing).

"spread": "source" keeps the picture's own contrast (each pixel times 128 over the picture's mean): the Meadow terrain
textures, whose calm or busy surface is Synty's own (TOR-T12-Q30, Q31). --src-root reads each "src" from that folder
instead of the repo, so a spec in git can name a bought pack's files while their pictures stay out of git: the ground
(tools/ground_meadow.json, `npm run ground`, written to art/synty-converted/).

"format": "webp" at the spec's top writes every file as a lossless WebP of the same pixels in place of a PNG (the ground,
TOR-T35: 0.67 MB of PNG to about 0.5 MB); the default is "png".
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
    if spec["spread"] == "source":
        g = a @ np.array([0.299, 0.587, 0.114])
        out = np.repeat((g * (128 / max(g.mean(), 1e-6)))[..., None], 3, axis=2)
    elif spec.get("colour"):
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
    p.add_argument("--src-root", default=ROOT)
    a = p.parse_args(argv)
    spec = json.load(open(a.spec, encoding="utf-8"))
    sets = spec["sets"] if not a.set else {a.set: spec["sets"][a.set]}
    jobs = []
    for name, roles in sets.items():
        for role in roles.get("roles", ROLES):
            r = roles.get(role)
            if r is None:
                sys.exit(f"look_c_textures: set {name} has no {role}")
            src = os.path.join(a.src_root, r["src"])
            if not os.path.isfile(src):
                sys.exit(f"look_c_textures: missing {src}")
            jobs.append((name, role, src, r))
    fmt = spec.get("format", "png")
    if fmt not in ("png", "webp"):
        sys.exit(f"look_c_textures: format {fmt}; png or webp asked")
    made = [(n, role, treat(src, r, spec.get("size", 512))) for n, role, src, r in jobs]  # all made before any written
    files = []
    for name, roles in sets.items():
        prefix = roles.get("prefix", "look_c")
        pack = roles.get("pack", [])
        if pack and (not 1 <= len(pack) <= 3 or any(roles[k].get("colour") for k in pack)):
            sys.exit(f"look_c_textures: set {name} packs {pack}; one to three grey roles asked")
        mine = {role: arr for n, role, arr in made if n == name}
        for role, arr in mine.items():
            if role not in pack:
                files.append((f"{prefix}_{name}_{role}.{fmt}", arr))
        if pack:
            chans = [mine[k][..., 0] for k in pack]
            chans += [np.full_like(chans[0], 128)] * (3 - len(chans))
            files.append((f"{prefix}_{name}_pack.{fmt}", np.stack(chans, axis=2)))
    os.makedirs(a.out, exist_ok=True)
    for fname, arr in files:
        path = os.path.join(a.out, fname)
        if fmt == "webp":
            Image.fromarray(arr).save(path, "WEBP", lossless=True, exact=True, quality=100, method=6)
            back = np.asarray(Image.open(path).convert(Image.fromarray(arr).mode))
            if not np.array_equal(back, arr):
                sys.exit(f"look_c_textures: {path} did not decode to its pixels")
        else:
            Image.fromarray(arr).save(path, optimize=True)
        spreads = " ".join(f"{arr[..., c].std() / 255:.3f}" for c in range(arr.shape[2]))
        print(f"{path} mean {arr.mean():.1f} spread by channel {spreads}")


if __name__ == "__main__":
    main(sys.argv[1:])
