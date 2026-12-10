"""finals2.py <picks2.json>: sheet 2's finals for kit B (TOR-T24-Q20 to Q25): matte.py's cuts (r1/m/B_<piece>_mt.png)
shrunk to about 3x their largest use on the page, into art/sheets/TOR-T24/kit-B/. sheet 1's pictures stay finals.py's."""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "sheets", "TOR-T24", "kit-B")
NAVY = np.array([0x16, 0x24, 0x3A])  # the panels' navy (TOR-T24-Q18)
SIZE = {"chip": 384, "slip": 384, "bubble": 192, "stamp": 96, "tri": 128, "chev": 128}  # the icons: 128

for piece in json.load(open(sys.argv[1], encoding="utf-8"))["B"]:
    im = Image.open(os.path.join(HERE, "r1", "m", f"B_{piece}_mt.png")).convert("RGBA")
    if piece in ("shop", "trophy"):
        # Their soft floor shadow stays beside the base: what is not solid, or the solid's own soft edge, goes, and the
        # crop is the solid object's.
        solid = im.getchannel("A").point(lambda v: 255 if v > 200 else 0)
        near = solid.filter(ImageFilter.MaxFilter(5))
        im.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel("A")), np.asarray(near))))
        im = im.crop(solid.getbbox())
    n = SIZE.get(piece, 128)
    im.thumbnail((n, n), Image.LANCZOS)
    if piece in ("chip", "slip"):
        # The model's glass comes out near black: the face's dark pixels move by one step, so its middle is the navy.
        a = np.asarray(im).astype(float)
        h, w = a.shape[:2]
        mid = np.median(a[h // 3:2 * h // 3, w // 3:2 * w // 3, :3].reshape(-1, 3), axis=0)
        weight = np.clip((90 - a[..., :3].max(2)) / 40, 0, 1) * (a[..., 3] > 250)
        a[..., :3] = np.clip(a[..., :3] + (NAVY - mid) * weight[..., None], 0, 255)
        im = Image.fromarray(a.round().astype("uint8"))
        print(piece, "face", mid, "to", NAVY)
    im.save(os.path.join(OUT, f"{piece}.png"), optimize=True)
    print(piece, im.size)
