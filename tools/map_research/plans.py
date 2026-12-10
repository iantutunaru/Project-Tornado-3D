"""Draws each level's layout from above (patches by type, lanes, things by size class) and measures it.
Run: python plans.py today.json out_prefix"""
import json, sys, math
from PIL import Image, ImageDraw, ImageFont

src, prefix = sys.argv[1], sys.argv[2]
levels = json.load(open(src, encoding="utf-8"))

COL = {"field": (196, 170, 110), "fencedField": (176, 150, 90), "yard": (170, 160, 140),
       "machineYard": (150, 150, 150), "housePlot": (150, 190, 120), "greenhouseRow": (120, 180, 170),
       "farmstead": (200, 120, 100)}
GRASS = (110, 150, 80)
THING = {1: (250, 250, 250), 2: (255, 230, 120), 3: (255, 160, 60), 4: (230, 70, 60), 5: (150, 30, 160)}
RAD = [0.35, 0.8, 1.6, 3.0, 5.0]
PX = 3  # px per metre
try:
    font = ImageFont.truetype("arial.ttf", 22)
except OSError:
    font = ImageFont.load_default()

def draw(L):
    h = L["half"]
    S = int(2 * h * PX)
    im = Image.new("RGB", (S, S + 30), GRASS)
    d = ImageDraw.Draw(im)
    T = lambda x, z: ((x + h) * PX, (z + h) * PX + 30)
    for p in L["patches"]:
        d.rectangle([*T(p["x0"], p["z0"]), *T(p["x1"], p["z1"])], fill=COL[p["type"]], outline=(60, 60, 60))
    for l in L["lanes"]:
        w = 3 * PX if l["cls"] == "main" else 2 * PX
        d.line([T(l["x0"], l["z0"]), T(l["x1"], l["z1"])], fill=(90, 80, 70), width=w)
    for t in L["things"]:
        x, y = T(t["x"], t["z"])
        r = max(1.5, RAD[t["c"] - 1] * PX)
        d.ellipse([x - r, y - r, x + r, y + r], fill=THING[t["c"]], outline=(30, 30, 30))
    sx, sy = T(0, 0)
    d.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], outline=(0, 120, 255), width=3)
    d.rectangle([0, 0, S, 30], fill=(30, 30, 30))
    d.text((6, 3), f"L{L['id']}  {2*h} m square  goal {','.join(L['goal'])}", fill=(255, 255, 255), font=font)
    return im

def gap(a, b):
    dx = max(a["x0"] - b["x1"], b["x0"] - a["x1"], 0)
    dz = max(a["z0"] - b["z1"], b["z0"] - a["z1"], 0)
    return math.hypot(dx, dz)

def shares_edge(a, b, tol=3.0):
    """True when two rects face each other across a gap of at most tol along at least 3 m of shared side."""
    ox = min(a["x1"], b["x1"]) - max(a["x0"], b["x0"])
    oz = min(a["z1"], b["z1"]) - max(a["z0"], b["z0"])
    gx = max(a["x0"] - b["x1"], b["x0"] - a["x1"])
    gz = max(a["z0"] - b["z1"], b["z0"] - a["z1"])
    return (ox >= 3 and 0 <= gz <= tol) or (oz >= 3 and 0 <= gx <= tol)

rows = []
ims = []
for L in levels:
    ims.append(draw(L))
    P = L["patches"]
    world = (2 * L["half"]) ** 2
    area = sum((p["x1"] - p["x0"]) * (p["z1"] - p["z0"]) for p in P)
    # settled area: bounding box of the patches
    bx0 = min(p["x0"] for p in P); bx1 = max(p["x1"] for p in P)
    bz0 = min(p["z0"] for p in P); bz1 = max(p["z1"] for p in P)
    bbox = (bx1 - bx0) * (bz1 - bz0)
    nn = [min(gap(a, b) for b in P if b is not a) for a in P] if len(P) > 1 else [0]
    edges = sum(1 for i, a in enumerate(P) for b in P[i + 1:] if shares_edge(a, b))
    lanelen = sum(abs(l["x1"] - l["x0"]) + abs(l["z1"] - l["z0"]) for l in L["lanes"])
    # lane ends: endpoints used once
    from collections import Counter
    ends = Counter()
    for l in L["lanes"]:
        ends[(l["x0"], l["z0"])] += 1; ends[(l["x1"], l["z1"])] += 1
    dead = sum(1 for v in ends.values() if v == 1)
    turns = sum(1 for v in ends.values() if v == 2)
    junc = sum(1 for v in ends.values() if v >= 3)
    sizes = sorted(round((p["x1"] - p["x0"]) * (p["z1"] - p["z0"])) for p in P)
    rows.append(dict(id=L["id"], world=world, patches=len(P), cover=area / world, bbox_cover=area / bbox,
                     nn_med=sorted(nn)[len(nn) // 2], nn_max=max(nn), edges=edges, lanelen=lanelen,
                     lane_per_patch=lanelen / max(1, len(P)), dead=dead, turns=turns, junc=junc,
                     segs=len(L["lanes"]), sizes=sizes, things=len(L["things"])))
    ims[-1].save(f"{prefix}L{L['id']}.png")

# contact sheet: each plan scaled to a common metre scale, 5 per row
W = max(im.width for im in ims); H = max(im.height for im in ims)
sheet = Image.new("RGB", (5 * W + 6 * 10, 2 * H + 3 * 10), (210, 214, 219))
for i, im in enumerate(ims):
    sheet.paste(im, (10 + (i % 5) * (W + 10), 10 + (i // 5) * (H + 10)))
sheet.save(f"{prefix}sheet.png")
json.dump(rows, open(f"{prefix}metrics.json", "w"), indent=1)
for r in rows:
    print(f"L{r['id']:>2} world {r['world']:>6} patches {r['patches']:>2} cover {r['cover']:.2f} in-bbox {r['bbox_cover']:.2f} "
          f"nn-gap med {r['nn_med']:.1f} max {r['nn_max']:.1f} shared-edges {r['edges']:>2} lanes {r['lanelen']:>4.0f} m "
          f"({r['lane_per_patch']:.0f}/patch, {r['segs']} runs, dead {r['dead']}, turns {r['turns']}, junc {r['junc']})")
