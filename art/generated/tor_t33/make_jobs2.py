"""make_jobs2.py: TOR-T33 sheet 2's new pictures (TOR-T33-Q10, Q12), in the kit's look (torui at step 1250), written to
jobs2.json. Run from the project's root:
comfy_gen.py art/generated/tor_t33/jobs2.json --lora tor/torui_1250.safetensors --out art/generated/tor_t33/r2/a

- The pause's Restart arrow again (Q12: both of sheet 1's read as janky; its guide had the head standing off the ring at
  a kink). Two new guides, each a smooth ring with its head on the ring's own end, pointing along it: `againA` a ring of
  290 degrees with a broad head, `againB` a thicker ring of 238 degrees with a longer head. A style pass at denoise 0.60
  (0.70 on sheet 1), so the clean shape holds. Two seeds each.
- The big medal's ribbon with a glow (Q10: the flat cyan did not read as a glow): sheet 1's gold medal (r1/a/medal_s11) with
  only its ribbon repainted through a mask, two seeds.
No reference picture from outside this folder (TOR-Q13, Q10)."""
import json
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from make_jobs import ALIEN, END, GREY, INK, WHITE, arc_pts, solid, thick

HERE = os.path.dirname(os.path.abspath(__file__))
GUIDES = os.path.join(HERE, "guides")
ROOT = "art/generated/tor_t33"
S = 2048
SEEDS = (11, 23)


def ring_arrow(d, r, w, a0, a1, head_w, head_l, ink=60):
    """A ring from a0 to a1 degrees (clockwise on screen, y down) with its head on the a1 end, pointing along the ring."""
    cx, cy = 1024, 1080
    p = arc_pts(cx, cy, r, a0, a1)
    t = math.radians(a1)
    ex, ey = cx + r * math.cos(t), cy + r * math.sin(t)
    tx, ty = -math.sin(t), math.cos(t)  # the way the ring runs at its end
    nx, ny = math.cos(t), math.sin(t)  # out from the centre
    head = [(ex + nx * head_w, ey + ny * head_w), (ex + tx * head_l, ey + ty * head_l), (ex - nx * head_w, ey - ny * head_w)]
    thick(d, p, w + 2 * ink, INK)
    solid(d, head, ink, INK)
    thick(d, p, w, WHITE)
    solid(d, head, 6, WHITE)


GUIDED = {
    "againA": (lambda d: ring_arrow(d, 540, 230, -30, 255, 290, 330),
               "a bold white round restart arrow icon, a smooth thick ring with a broad triangular arrowhead at its end, "
               "a dark outline and a dim cyan glow"),
    "againB": (lambda d: ring_arrow(d, 500, 280, 0, 238, 320, 340),
               "a bold chunky white round restart arrow icon, a smooth very thick ring with a big triangular arrowhead at its "
               "end, a dark outline and a dim cyan glow"),
}


def ribbon_mask(medal_path, out_path):
    """White over the ribbon: every non-background pixel above the disc's top, grown and feathered a little."""
    a = np.asarray(Image.open(medal_path).convert("RGB")).astype(int)
    H, W = a.shape[:2]
    bg = np.array(Image.new("RGB", (1, 1), GREY).getpixel((0, 0)))
    differs = np.abs(a - bg).sum(2) > 40
    # The disc: the gold, strongly yellow pixels; its top row bounds the ribbon.
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gold = (r > 150) & (g > 110) & (b < 110) & (r - b > 90)
    rows = np.where(gold.sum(1) > W * 0.05)[0]
    top = int(rows.min()) + int(H * 0.025)  # a little into the disc's rim, where the ribbon meets it
    m = np.zeros((H, W), bool)
    m[:top] = differs[:top]
    im = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(3))
    im.save(out_path)
    return top / H


if __name__ == "__main__":
    jobs = []
    for name, (draw, words) in GUIDED.items():
        im = Image.new("RGB", (S, S), GREY)
        draw(ImageDraw.Draw(im))
        im = im.resize((S // 2, S // 2), Image.LANCZOS)
        im.save(os.path.join(GUIDES, f"{name}.png"))
        for seed in SEEDS:
            jobs.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, redraw image 1 exactly, every shape, edge and position "
                         f"kept the same: {words}, {ALIEN}, {END}", "seed": seed, "init": f"{ROOT}/guides/{name}.png",
                         "refs": [f"{ROOT}/guides/{name}.png"], "denoise": 0.6, "steps": 8, "w": im.width, "h": im.height})
    top = ribbon_mask(os.path.join(HERE, "r1", "a", "medal_s11.png"), os.path.join(GUIDES, "medal_ribbon_mask.png"))
    for seed in SEEDS:
        jobs.append({"name": f"medalglow_s{seed}", "prompt": "torglossy, a short glowing cyan satin ribbon on top of a gold medal, "
                     "bright light running along its folds, a soft cyan glow around it, white folded ribbon tails at both ends, "
                     f"a dark outline, {ALIEN}, {END}", "seed": seed, "init": f"{ROOT}/r1/a/medal_s11.png",
                     "mask": f"{ROOT}/guides/medal_ribbon_mask.png", "denoise": 1.0, "steps": 8, "w": 1024, "h": 1024})
    with open(os.path.join(HERE, "jobs2.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs), "jobs; the ribbon ends at", round(top, 3))
