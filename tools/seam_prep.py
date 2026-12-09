"""Prepares a generated picture for a seam repaint, so it tiles (look C's textures, TOR-T12 chat 5).

Usage: python tools/seam_prep.py <picture.png> <out folder> [--band 160] [--feather 24]

Writes <name>_roll.png, the picture shifted by half its width and height (its old edges, which do not meet when
tiled, now cross in the middle; its new edges are its old middle, which does), and <name>_mask.png, a white cross
over that middle, `band` pixels wide and feathered, for comfy_gen.py's masked repaint ("init" and "mask", white =
repaint). The repainted picture tiles. Prints both paths; exit 1 when the picture's sides are not multiples of 16
(the repaint's rule).
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageFilter


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("picture")
    p.add_argument("out")
    p.add_argument("--band", type=int, default=160)
    p.add_argument("--feather", type=int, default=24)
    a = p.parse_args(argv)
    img = np.asarray(Image.open(a.picture).convert("RGB"))
    h, w = img.shape[:2]
    if h % 16 or w % 16:
        sys.exit(f"seam_prep: {a.picture} is {w}x{h}; the repaint needs multiples of 16")
    rolled = np.roll(img, (h // 2, w // 2), axis=(0, 1))
    mask = np.zeros((h, w), np.uint8)
    hb = a.band // 2
    mask[h // 2 - hb:h // 2 + hb, :] = 255
    mask[:, w // 2 - hb:w // 2 + hb] = 255
    m = Image.fromarray(mask)
    if a.feather >= 3:
        m = m.filter(ImageFilter.GaussianBlur(a.feather / 2))
        # Keep the seam itself fully white: the blur may only widen the band's edge, never thin its middle.
        m = Image.fromarray(np.maximum(np.asarray(m), mask))
    os.makedirs(a.out, exist_ok=True)
    name = os.path.splitext(os.path.basename(a.picture))[0]
    paths = (os.path.join(a.out, name + "_roll.png"), os.path.join(a.out, name + "_mask.png"))
    Image.fromarray(rolled).save(paths[0])
    m.save(paths[1])
    print("\n".join(paths))


if __name__ == "__main__":
    main(sys.argv[1:])
