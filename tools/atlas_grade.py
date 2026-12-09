"""Look B's atlases (TOR-T12-Q21): a script grade of Synty's own textures toward the look references.

Usage: python tools/atlas_grade.py [--packs <folder>] [--out <folder>] [--check]

Reads the Farm atlas (PolygonFarm_Texture_01_A.png) and the Meadow atlas from the packs (packRoot of
tools/synty_models.json, or --packs) and writes look_B_farm.png and look_B_meadow.png into --out (default
art/synty-converted/, git-ignored). On the Farm atlas, each big panel (walls, siding, roofs, planks; PANELS
below, boxes measured from the pixels on 2026-12-09) is cleaned: every pixel farther than the panel's threshold
from its main colour becomes that colour (the grime streaks, blotches and the dirt band go), then the panel is
tinted from its main colour to its target (ref-1's brick red and warm wood, ref-6's white siding and slate roofs;
art/references/README.md). Then on both atlases: saturation raised, greens raised more, and every colour kept
below white (TOR-T12-Q3 points 2 and 3). It also writes look_C_farm.png, look C's atlas (TOR-T12-Q10, chat 5): look B
with the panels look C retextures (FLAT below: the walls' and roofs' panels) filled with their target colour, so the
repeating texture the view multiplies in is the only pattern on them (the flagstones and planks under it doubled it).
--check prints each panel's share of pixels changed and fails when a
panel's box no longer holds its main colour (a different atlas version).

Synty's textures are graded by script, with no generative tool (TOR-Q13); the output is a bought asset's
derivative and stays out of git.
"""
import argparse
import colorsys
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FARM = "POLYGON_Farm_SourceFiles_v6/Textures/PolygonFarm_Texture_01_A.png"
MEADOW = "POLYGON_NatureBiomes_MeadowForest_SourceFiles_v3/Textures/PolygonNatureBiomes_Meadow_Texture_01_Saturated.png"

# name: (box x0, y0, x1, y1 in the 2048 atlas; main colour as measured; clean threshold (sum of channel
# differences; 0 keeps every pixel); target for the main colour)
PANELS = {
    "red_streaks": ((1470, 28, 2048, 1024), (138, 64, 45), 16, (150, 56, 44)),
    "red_dirt": ((0, 512, 1101, 1024), (148, 71, 65), 16, (150, 56, 44)),
    "siding": ((578, 1250, 969, 2007), (186, 180, 172), 14, (232, 229, 222)),
    "roof_shingles": ((1041, 1548, 1523, 2026), (72, 70, 66), 0, (96, 102, 114)),
    # The flagstones: the barn's roof samples them (its roof's UVs, read from the bundle on 2026-12-09).
    "roof_stones": ((1101, 28, 1470, 1024), (73, 69, 67), 0, (96, 102, 114)),
    "planks": ((1550, 1024, 2038, 1536), (110, 96, 83), 0, (142, 110, 80)),
    "beige": ((980, 1024, 1538, 1533), (135, 124, 111), 0, (176, 164, 144)),
}
# Look C: the panels whose faces get a repeating texture (tools/synty_models.json, "retexture"), filled flat.
FLAT = ("red_streaks", "red_dirt", "siding", "roof_shingles", "roof_stones")
SATURATION = 1.15  # every colour's saturation times this
GREEN_SATURATION = 1.3  # greens (hue 70 to 170 degrees) instead, and a little brighter
GREEN_VALUE = 1.05
MAX_VALUE = 0.94  # nothing at full white


def clean_and_tint(img, check, flat=()):
    out = img.astype(np.float32)
    report = {}
    for name, ((x0, y0, x1, y1), base, thresh, target) in PANELS.items():
        a = out[y0:y1, x0:x1]
        b = np.array(base, np.float32)
        dist = np.abs(a - b).sum(2)
        share = float((dist < 6).mean())
        if share < 0.2:
            raise SystemExit(f"atlas_grade: panel {name} holds its main colour on only {share:.0%} of its box: another atlas?")
        changed = dist > thresh if thresh else np.zeros(dist.shape, bool)
        if name in flat:
            changed[:] = True
        a[changed] = b
        a *= np.array(target, np.float32) / b
        report[name] = {"main_share": round(share, 3), "cleaned": round(float(changed.mean()), 3)}
    if check:
        print(json.dumps(report, indent=1))
    return np.clip(out, 0, 255)


def grade(img):
    """Saturation up (greens more), every value below MAX_VALUE; per pixel through HSV."""
    flat = img.reshape(-1, 3) / 255.0
    # Unique colours only: the atlases are flat swatches, so this is a few thousand conversions, not millions.
    cols, inv = np.unique(np.round(flat, 4), axis=0, return_inverse=True)
    graded = np.empty_like(cols)
    for i, (r, g, b) in enumerate(cols):
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        if 70 / 360 <= h <= 170 / 360 and s > 0.12:
            s, v = min(1.0, s * GREEN_SATURATION), v * GREEN_VALUE
        else:
            s = min(1.0, s * SATURATION)
        graded[i] = colorsys.hsv_to_rgb(h, s, min(v, MAX_VALUE))
    return (graded[inv.reshape(-1)].reshape(img.shape) * 255).round().astype(np.uint8)


def main(argv):
    cfg = json.load(open(os.path.join(ROOT, "tools", "synty_models.json"), encoding="utf-8"))
    p = argparse.ArgumentParser()
    p.add_argument("--packs", default=cfg["packRoot"])
    p.add_argument("--out", default=os.path.join(ROOT, "art", "synty-converted"))
    p.add_argument("--check", action="store_true")
    a = p.parse_args(argv)
    src = {"farm": os.path.join(a.packs, FARM), "meadow": os.path.join(a.packs, MEADOW)}
    for path in src.values():
        if not os.path.isfile(path):
            sys.exit(f"atlas_grade: missing {path}")
    farm = np.asarray(Image.open(src["farm"]).convert("RGB"))
    if farm.shape[:2] != (2048, 2048):
        sys.exit(f"atlas_grade: the Farm atlas is {farm.shape[1]}x{farm.shape[0]}, the panel boxes are for 2048x2048")
    farm_b = grade(clean_and_tint(farm, a.check))
    farm_c = grade(clean_and_tint(farm, False, FLAT))
    meadow = np.asarray(Image.open(src["meadow"]).convert("RGB")).astype(np.float32)
    meadow_b = grade(meadow)
    os.makedirs(a.out, exist_ok=True)
    for name, arr in (("look_B_farm.png", farm_b), ("look_B_meadow.png", meadow_b), ("look_C_farm.png", farm_c)):
        Image.fromarray(arr).save(os.path.join(a.out, name), optimize=True)
        print(os.path.join(a.out, name))


if __name__ == "__main__":
    main(sys.argv[1:])
