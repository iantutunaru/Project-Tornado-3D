"""layers.py: the painted cat cut into a puppet's layers (TOR-T03 chat 2). Every layer keeps its place on the picture's own
1024 square, so stacked at rest the layers give the idle picture back (--check measures that).
  python art/hero/layers.py <idle.png> <out folder>            head (no face), ears, antennae, body, eyes, mouth
  python art/hero/layers.py --check <idle.png> <out folder>    exit 1 when the stack differs from the picture
A part is the area inside its own dark outline: flooded from a point, holes filled, grown by the outline's width. What lies
under the head (an ear's root, the neck) is not in the picture: it is carried on from the part's nearest pixels, so a part
can turn a little without a gap. Under the eyes and the mouth the skin is filled from its surroundings."""
import json
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

N = 1024
OUT = 15  # the dark outline with its soft edge


def load(p):
    return np.asarray(Image.open(p).convert("RGB")).astype(float)


def grow(m, n):
    im = Image.fromarray((m * 255).astype("uint8"))
    while n > 0:
        k = min(n, 8)
        im = im.filter(ImageFilter.MaxFilter(2 * k + 1))
        n -= k
    return np.asarray(im) > 127


def round_grow(m, n):
    """Grown by a disc, not a square: a blur-free ring of the same width all round."""
    out = m.copy()
    for dy in range(-n, n + 1):
        dx = int((n * n - dy * dy) ** 0.5)
        row = m
        acc = np.zeros_like(m)
        c = np.cumsum(np.pad(row, ((0, 0), (dx + 1, dx)), constant_values=False).astype(int), 1)
        acc = (c[:, 2 * dx + 1:] - c[:, : -2 * dx - 1]) > 0 if dx else row
        acc = acc[:, :N]
        s = np.zeros_like(m)
        if dy >= 0:
            s[dy:] = acc[: N - dy] if dy else acc
        else:
            s[:dy] = acc[-dy:]
        out |= s
    return out


def flood(ok, seeds):
    out = np.zeros_like(ok)
    q = deque(seeds)
    while q:
        x, y = q.popleft()
        if 0 <= x < N and 0 <= y < N and ok[y, x] and not out[y, x]:
            out[y, x] = True
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return out


def edge_seeds():
    return [(x, y) for x in range(N) for y in (0, N - 1)] + [(x, y) for y in range(N) for x in (0, N - 1)]


def inside(rgb, x, y):
    """The area inside the dark outline that holds (x, y), its own dark marks filled in."""
    light = rgb.max(2) > 95
    a = flood(light, [(x, y)])
    return ~flood(~a, edge_seeds())


def shrink(m, n):
    return ~round_grow(~m, n)


def soft(mask, r=0.8):
    return np.asarray(Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255


def carry(rgb, have, want, n):
    """Fills want from the nearest pixels of have, ring by ring, n px deep."""
    ys, xs = np.where(want & grow(have, n + 2))
    y0, y1, x0, x1 = max(ys.min() - 3, 0), ys.max() + 4, max(xs.min() - 3, 0), xs.max() + 4
    full, all_done = rgb.copy(), have.copy()
    col, done, want = full[y0:y1, x0:x1].copy(), have[y0:y1, x0:x1].copy(), want[y0:y1, x0:x1]
    for _ in range(n):
        acc, cnt = np.zeros_like(col), np.zeros(done.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            s = np.roll(done, (dy, dx), (0, 1))
            acc += np.roll(col, (dy, dx), (0, 1)) * s[..., None]
            cnt += s
        new = (cnt > 0) & ~done & want
        if not new.any():
            break
        col[new] = acc[new] / cnt[new][:, None]
        done |= new
    full[y0:y1, x0:x1], all_done[y0:y1, x0:x1] = col, done
    return full, all_done


def heal(rgb, hole):
    """The hole filled smoothly from its rim (the skin has no marks to keep)."""
    col, _ = carry(rgb, ~hole, hole, 200)
    ys, xs = np.where(hole)
    box = np.s_[ys.min() - 2:ys.max() + 3, xs.min() - 2:xs.max() + 3]
    c, h = col[box], hole[box]
    for _ in range(1500):
        m = (np.roll(c, 1, 0) + np.roll(c, -1, 0) + np.roll(c, 1, 1) + np.roll(c, -1, 1)) / 4
        c[h] = m[h]
    col[box] = c
    return col


def save(folder, name, col, alpha):
    Image.fromarray(np.dstack([np.clip(col, 0, 255), alpha * 255]).astype("uint8"), "RGBA").save(os.path.join(folder, f"{name}.png"))


def ellipse(x, y, rx, ry):
    yy, xx = np.mgrid[0:N, 0:N]
    return ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 <= 1


# Read off cats/C1_kit.png: the eyes and the mouth with the white edge round them, as x, y, half width, half height.
FACE = {"eyeL": (365, 510, 92, 98), "eyeR": (658, 510, 92, 98), "mouth": (512, 606, 62, 44)}
ORDER = ["antL", "antR", "earL", "earR", "body", "head", "eyeL", "eyeR", "mouth"]


def cut(src, out):
    rgb = load(src)
    os.makedirs(out, exist_ok=True)
    ground = flood(rgb.min(2) > 225, edge_seeds())
    cat = ~ground
    skull = inside(rgb, 512, 680)
    wide = round_grow(skull, OUT)
    head = round_grow(skull, OUT - 2) & cat
    rest = cat & ~wide
    # a point in each part; the disc (x, y, radius) its hidden root may fill; how deep
    parts = {"earL": ((150, 250), (288, 370, 117)), "earR": ((875, 250), (736, 370, 117)), "antL": ((316, 115), (398, 262, 22)),
             "antR": ((704, 115), (622, 262, 22)), "body": ((512, 900), (512, 760, 235))}
    for k, ((x, y), (cx, cy, r)) in parts.items():
        m = flood(rest, [(x, y)])
        if not 2000 < m.sum() < 200000:
            sys.exit(f"{k}: {m.sum()} px, not one part")
        keep = m & ~round_grow(wide, 3)  # without the head's own edge
        col, have = carry(rgb, keep, round_grow(wide, 3) & ellipse(cx, cy, r, r), 110)
        if k.startswith("ear"):  # the hidden root gets the outline too, so a drooped ear is closed all round
            col[have & ~m & ~shrink(have, 12)] = (0, 42, 38)
        save(out, k, unmix(rgb, col, keep, ground), np.where(m, alpha_of(rgb, m | have, ground), soft(have, 0.6)))
    hole = np.zeros((N, N), bool)
    for k in FACE:
        hole |= ellipse(*FACE[k])
    save(out, "head", unmix(rgb, heal(rgb, hole), head, ground), alpha_of(rgb, head, ground))
    for k, e in FACE.items():
        save(out, k, rgb, np.clip(soft(ellipse(e[0], e[1], e[2] - 4, e[3] - 4), 2.5), 0, 1))


def alpha_of(rgb, m, ground):
    """The part's own soft edge: against the white ground the outline's share of the pixel, else a thin blur."""
    near = grow(ground, 3) & m
    mix = np.clip((250 - rgb.min(2)) / 235, 0, 1)
    return np.where(near, np.minimum(mix, 1), soft(m, 0.6) * m)


def unmix(rgb, col, m, ground):
    near = grow(ground, 3) & m
    a = np.clip((250 - rgb.min(2)) / 235, 0.05, 1)[..., None]
    return np.where(near[..., None], np.clip((rgb - (1 - a) * 252) / a, 0, 255), col)


def stack(out):
    im = Image.new("RGBA", (N, N), "white")
    for k in ORDER:
        im.alpha_composite(Image.open(os.path.join(out, f"{k}.png")))
    return im.convert("RGB")


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if "--check" in sys.argv:
        d = np.abs(np.asarray(stack(a[1])).astype(float) - load(a[0])).max(2)
        off = float((d > 40).mean())
        print("OK  " if off < 0.002 else "FAIL", a[1], f"pixels off by more than 40 of 255: {off:.3%}")
        sys.exit(0 if off < 0.002 else 1)
    cut(*a)
    stack(a[1]).save(os.path.join(a[1], "_stack.png"))
    print(json.dumps(sorted(os.listdir(a[1]))))
