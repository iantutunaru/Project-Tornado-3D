"""finals2.py <composed folder>: sheet 2's pictures (TOR-T33-Q8 to Q14) into art/sheets/TOR-T33/s2/ as WebP at about 3x
their size on the sheet; the pieces sheet 1 settled stay in s1/ and the sheet reads them from there.

- compose.py's pictures with the cat in front of the cockpit's floor (Q8, Q9): catsaucer, icon_face, icon_beam, crew_c0..4.
- The new Restart arrows (Q12): again_A11, again_A23, again_B11, again_B23, from r1/m/G_again<X><seed>_mt.png (picks2.json).
- The medals with a glowing ribbon (Q10), two seeds: medalg<seed>_1 gold, then _2 silver, _3 bronze, _4 steel, recoloured
  as sheet 1's (finals.metal), the ribbon's cyan kept.
- The finish banner without stretching (Q10): sheet 1's banner cut in three, banner_postL and banner_postR (each post down
  to the strip's foot, with the strip's rounded end) and banner_strip (one whole period of the chequer, tiled across by the CSS), so the squares
  keep their shape at any width.
- The ad button's colours (Q14): the kit's small panel (src/ui/kit/panel.webp) with its navy glass turned purple, green
  or teal; the silver frame stays. panel_navy is the kit's own, the control.
Run: python art/generated/tor_t33/finals2.py <composed folder>."""
import colorsys
import os
import sys

import numpy as np
from PIL import Image

from finals import M, fit, metal

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "sheets", "TOR-T33", "s2"))
KIT_PANEL = os.path.normpath(os.path.join(HERE, "..", "..", "..", "src", "ui", "kit", "panel.webp"))
METALS = (("2", "#c9d3dc", 0.3, 0.9), ("3", "#d08a4e", 0.1, 1.0), ("4", "#7d8893", 0.4, 0.72))  # as finals.py
AD = {"purple": "#7a4fd6", "green": "#2fa86a", "teal": "#1f9fb0"}


def save(im, name):
    im.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=90, method=6)


def banner_parts():
    """The banner's posts and one period of its chequer. Rows from the top to the strip's foot; the strip's own rows and
    its period are measured on the cut, not guessed."""
    b = Image.open(os.path.join(M, "N_banner_mt.png")).convert("RGBA")
    b = b.crop(b.getbbox())
    a = np.asarray(b).astype(float)
    H, W = a.shape[:2]
    opaque = a[..., 3] > 128
    full = np.where(opaque.sum(1) > W * 0.85)[0]  # the rows the strip spans across
    top, foot = int(full.min()), int(full.max()) + 1
    # The posts: the columns opaque above the strip (the strip is not there).
    above = opaque[: max(1, top - 4)].sum(0) > 0
    xs = np.where(above)[0]
    left_end = int(xs[xs < W / 2].max()) + 1
    right_start = int(xs[xs > W / 2].min())
    save(b.crop((0, 0, left_end + 6, foot)), "banner_postL")  # the post and the strip's rounded end
    save(b.crop((right_start - 6, 0, W, foot)), "banner_postR")
    # The chequer's period: the autocorrelation of the strip's middle row between the posts.
    band = a[top + (foot - top) // 4: foot - (foot - top) // 4, left_end + 30: right_start - 30, :3].mean(2).mean(0)
    band = band - band.mean()
    ac = np.correlate(band, band, "full")[len(band) - 1:]
    lo = 20
    period = int(np.argmax(ac[lo: len(band) // 2]) + lo)
    x0 = left_end + 40
    strip = b.crop((x0, top, x0 + period, foot))
    save(strip, "banner_strip")
    return {"size": (W, foot), "strip_rows": (top, foot), "posts": (left_end, right_start), "period": period,
            "periods_in_strip": round((right_start - left_end) / period, 2)}


def tint_panel(target):
    """The glass, the panel's saturated blue pixels, takes the target's hue at its own lightness; the frame's greys stay."""
    a = np.asarray(Image.open(KIT_PANEL).convert("RGBA")).astype(float) / 255
    th, _, ts = colorsys.rgb_to_hls(*[int(target[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    flat = a[..., :3].reshape(-1, 3).copy()
    for i, (r, g, b) in enumerate(flat):
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        if s > 0.25 and 0.5 <= h <= 0.72:  # blue to navy
            flat[i] = colorsys.hls_to_rgb(th, min(1, l * 1.12), min(1, max(s, ts * 0.8)))
    a[..., :3] = flat.reshape(a.shape[:2] + (3,))
    return Image.fromarray((a * 255).round().astype("uint8"), "RGBA")


if __name__ == "__main__":
    composed = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    for name, side in {"catsaucer": 450, "icon_face": 540, "icon_beam": 540, **{f"crew_c{i}": 160 for i in range(5)}}.items():
        save(fit(Image.open(os.path.join(composed, f"{name}.png")), side), name)
    for x in ("A", "B"):
        for seed in ("11", "23"):
            save(fit(Image.open(os.path.join(M, f"G_again{x}{seed}_mt.png")).convert("RGBA"), 128), f"again_{x}{seed}")
    for seed in ("11", "23"):
        gold = fit(Image.open(os.path.join(M, f"G_medalglow{seed}_mt.png")).convert("RGBA"), 450)
        save(gold, f"medalg{seed}_1")
        for n, tint, sat, gain in METALS:
            save(metal(gold, tint, sat, gain), f"medalg{seed}_{n}")
    print("banner", banner_parts())
    save(Image.open(KIT_PANEL).convert("RGBA"), "panel_navy")
    for name, colour in AD.items():
        save(tint_panel(colour), f"panel_{name}")
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"{len(os.listdir(OUT))} pictures, {total / 1024:.0f} KB, in {OUT}")
