"""cut.py: a cat painted on white, cut out (TOR-T03 chat 1). The white joined to the picture's edges is taken away; in the
4 px next to it the dark outline is un-mixed from the white, so no pale rim is left; the cat's own light parts stay.
The picture is then cropped to the cat and centred on a transparent square.
  python art/hero/cut.py <in.png> <out.webp> [--size 512]
  python art/hero/cut.py --check <out.webp> [...]   exit 1 when a pale rim is left or the cut took the inside
The check's two cases: a cut made here passes; the same picture cut with --raw (the white only, no un-mixing) fails."""
import argparse
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("files", nargs="+")
ap.add_argument("--size", type=int, default=512)
ap.add_argument("--raw", action="store_true")
ap.add_argument("--check", action="store_true")
a = ap.parse_args()


def ground(rgb):
    """The near-white area joined to the picture's edge."""
    white = rgb.min(2) > 225
    h, w = white.shape
    out = np.zeros((h, w), bool)
    q = deque([(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)])
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and white[y, x] and not out[y, x]:
            out[y, x] = True
            q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    return out


def grow(mask, n):
    return np.asarray(Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.MaxFilter(2 * n + 1))) > 127


if a.check:
    bad = 0
    for f in a.files:
        p = np.asarray(Image.open(f).convert("RGBA")).astype(float)
        al = p[..., 3]
        rim = (al > 40) & grow(al < 8, 2)  # seen, and within 2 px of nothing
        pale = float((p[..., :3].min(2)[rim] > 170).mean())
        solid = float((al > 250).mean())
        ok = pale < 0.06 and solid > 0.2
        bad += not ok
        print("OK  " if ok else "FAIL", f, f"pale rim {pale:.1%}, solid {solid:.1%}")
    sys.exit(1 if bad else 0)

src, dst = a.files
rgb = np.asarray(Image.open(src).convert("RGB")).astype(float)
bg = ground(rgb)
alpha = np.where(bg, 0.0, 1.0)
col = rgb.copy()
if not a.raw:
    near = grow(bg, 4) & ~bg
    ink = np.percentile(rgb[near].min(1), 20)  # the outline's own darkness
    mix = np.clip((252 - rgb.min(2)) / (252 - ink), 0, 1)
    alpha = np.where(near, mix, alpha)
    safe = np.maximum(alpha, 0.05)[..., None]
    col = np.where(near[..., None], np.clip((rgb - (1 - alpha[..., None]) * 252) / safe, 0, 255), rgb)
im = Image.fromarray(np.dstack([col, alpha * 255]).astype("uint8"), "RGBA")
ys, xs = np.where(alpha > 0.3)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
side = int(max(x1 - x0, y1 - y0) * 1.03)
out = Image.new("RGBA", (side, side), (0, 0, 0, 0))
out.paste(im.crop((x0, y0, x1, y1)), ((side - (x1 - x0)) // 2, side - (y1 - y0)))  # stands on the square's foot
out = out.convert("RGBa").resize((a.size, a.size), Image.LANCZOS).convert("RGBA")
out.save(dst, quality=92)
print(dst, f"{x1 - x0}x{y1 - y0}")
