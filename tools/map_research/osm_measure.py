"""Measures one place read by osm_read.py: roads (grid share, block lengths between crossings), buildings (size,
setback from the nearest road, turn against it, spacing), farmsteads (building clusters outside the settled core),
the main street's frontage, land use. Roads and land use are clipped to the place's square and runs between crossings
are counted only with both ends in it (osm_read.py keeps whole ways, and crossings beyond the square are not read).
Draws the place too (our own drawing, for this chat's eyes only).
Writes <out_prefix>farmsteads.json and <out_prefix>plan.png: keep the prefix outside the repo, beside the extracts.
Run: python -I osm_measure.py <place.json> <core_m> <main_street_substring> <out_prefix>
Checked by self_check.py."""
import json, math, os, sys
from collections import defaultdict
from statistics import median
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python -I leaves the script's folder off the path
from osm_common import DRIVE, load, seglen, degrees, runs, inbox, clip_segment, clip_polygon, ring_area, near_buildings, \
    with_box, inside

P = load(sys.argv[1])
CORE = float(sys.argv[2])
MAIN = sys.argv[3].lower()
OUT = sys.argv[4]
H = P["half"]
roads = [r for r in P["roads"] if r["hw"] in DRIVE]
tracks = [r for r in P["roads"] if r["hw"] in ("track", "service")]

def q(xs, f=0):
    xs = sorted(xs)
    if not xs:
        return "none"
    pick = lambda p: xs[min(len(xs) - 1, int(p * len(xs)))]
    return f"n={len(xs)} p25 {pick(.25):.{f}f} med {median(xs):.{f}f} p75 {pick(.75):.{f}f}"

def inzone(p, core):
    d = math.hypot(*p)
    return d <= CORE if core else d > CORE

# ---- Roads: length by class, grid share, crossings and block lengths.
deg = degrees(roads)
print(f"== {P['name']}: core radius {CORE:.0f} m, world {2*P['half']:.0f} m square")
for core in (True, False):
    L = defaultdict(float)
    grid = tot = 0.0
    for r in roads:
        for a0, b0 in zip(r["pts"], r["pts"][1:]):
            part = clip_segment(a0, b0, H)
            if part is None:
                continue
            a, b = part
            if not inzone(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), core):
                continue
            l = seglen(a, b)
            L[r["hw"]] += l
            ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 90
            tot += l
            if ang < 10 or ang > 80:
                grid += l
    area = math.pi * CORE ** 2 if core else (2 * P["half"]) ** 2 - math.pi * CORE ** 2
    print(f"{'core' if core else 'outside'}: roads {tot/1000:.1f} km, {tot/1000/(area/1e6):.1f} km per km2, "
          f"{100*grid/max(tot,1):.0f}% within 10 deg of north-south or east-west; by class "
          + ", ".join(f"{k} {v/1000:.1f}" for k, v in sorted(L.items(), key=lambda kv: -kv[1])))
# block lengths: road length between consecutive crossings (degree >= 3), walked on across way ends, both ends in
# the square
blocks = {True: [], False: []}
for run, a, b in runs(roads, deg):
    if run > 15 and inbox(a, H) and inbox(b, H):
        blocks[inzone(a, True)].append(run)
print("block lengths, crossing to crossing, core:", q(blocks[True]), "| outside:", q(blocks[False]))
# dead ends in the core
dead = sum(1 for r in roads for i in (0, -1) if deg[r["nodes"][i]] == 1 and inzone(r["pts"][i], True))
print(f"dead ends in the core: {dead}")

# ---- Buildings.
def area(pts):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))) / 2

def centroid(pts):
    xs = [p[0] for p in pts[:-1]] or [pts[0][0]]
    ys = [p[1] for p in pts[:-1]] or [pts[0][1]]
    return sum(xs) / len(xs), sum(ys) / len(ys)

def axis(pts):
    best = max(zip(pts, pts[1:]), key=lambda e: seglen(*e))
    (a, b) = best
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180, seglen(a, b)

def nearest_road(c):
    best = (1e9, None, 0.0)
    for r in roads:
        for a, b in zip(r["pts"], r["pts"][1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]
            L2 = dx * dx + dy * dy or 1e-9
            t = max(0, min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L2))
            d = math.hypot(a[0] + t * dx - c[0], a[1] + t * dy - c[1])
            if d < best[0]:
                best = (d, r, math.degrees(math.atan2(dy, dx)) % 180)
    return best

B = []
for b in P["buildings"]:
    pts = [tuple(p) for p in b["pts"]]
    c = centroid(pts)
    if abs(c[0]) > P["half"] or abs(c[1]) > P["half"]:
        continue
    A = area(pts)
    ax, long = axis(pts)
    d, r, rang = nearest_road(c)
    turn = abs(((ax - rang) + 90) % 180 - 90)
    turn = min(turn, 90 - turn)  # 0 = square to the road (parallel or perpendicular)
    B.append({"c": c, "A": A, "long": long, "d": d, "road": r["hw"] if r else "", "rname": (r["name"] if r else "").lower(),
              "turn": turn, "b": b["b"], "shop": b["shop"] or b["amenity"]})
print(f"buildings: {len(B)} ({sum(1 for b in B if inzone(b['c'], True))} in the core)")
for core in (True, False):
    Z = [b for b in B if inzone(b["c"], core)]
    if not Z:
        continue
    print(f" {'core' if core else 'outside'}: footprint m2 {q([b['A'] for b in Z])}; long side m {q([b['long'] for b in Z])}")
    small = [b for b in Z if 50 <= b["A"] <= 300]
    print(f"   houses-size (50-300 m2): centre to road m {q([b['d'] for b in small], 1)}; turn from square to road deg {q([b['turn'] for b in small])};"
          f" within 10 deg {100*sum(1 for b in small if b['turn']<=10)/max(1,len(small)):.0f}%")
    big = [b for b in Z if b["A"] > 300]
    print(f"   big (>300 m2): centre to road m {q([b['d'] for b in big], 1)}; footprint {q([b['A'] for b in big])}")
    # spacing: nearest neighbour among house-size buildings
    nn = []
    for b in small:
        ds = [math.hypot(b["c"][0] - o["c"][0], b["c"][1] - o["c"][1]) for o in small if o is not b]
        if ds:
            nn.append(min(ds))
    print(f"   houses-size nearest neighbour m {q(nn, 1)}")
tags = defaultdict(int)
for b in B:
    tags[b["b"]] += 1
print(" building tags:", dict(sorted(tags.items(), key=lambda kv: -kv[1])[:10]))

# ---- Farmsteads: clusters of buildings outside the core, single link 60 m.
out = [b for b in B if not inzone(b["c"], True)]
parent = list(range(len(out)))
def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]
        i = parent[i]
    return i
for i in range(len(out)):
    for j in range(i + 1, len(out)):
        if math.hypot(out[i]["c"][0] - out[j]["c"][0], out[i]["c"][1] - out[j]["c"][1]) <= 60:
            parent[find(i)] = find(j)
groups = defaultdict(list)
for i in range(len(out)):
    groups[find(i)].append(out[i])
fs = [g for g in groups.values() if len(g) >= 3 and max(b["A"] for b in g) >= 250]
print(f"farmsteads (3+ buildings within 60 m links, one of 250 m2 or more, outside the core): {len(fs)}; lone or pairs: "
      f"{sum(1 for g in groups.values() if len(g) < 3)}")
if fs:
    ext = []
    for g in fs:
        xs = [b["c"][0] for b in g]; ys = [b["c"][1] for b in g]
        ext.append(max(max(xs) - min(xs), max(ys) - min(ys)))
    print(f" buildings each {q([len(g) for g in fs])}; extent of centres m {q(ext)}; biggest footprint m2 {q([max(b['A'] for b in g) for g in fs])}")
    print(f" nearest building to road m {q([min(b['d'] for b in g) for g in fs], 1)}; farthest m {q([max(b['d'] for b in g) for g in fs], 1)}")
    print(f" turn from square to road deg (all their buildings) {q([b['turn'] for g in fs for b in g])}")
    cs = [(sum(b['c'][0] for b in g) / len(g), sum(b['c'][1] for b in g) / len(g)) for g in fs]
    nn = [min(math.hypot(a[0] - b[0], a[1] - b[1]) for b in cs if b is not a) for a in cs] if len(cs) > 1 else []
    print(f" farmstead to nearest farmstead m {q(nn)}")
    with open(OUT + "farmsteads.json", "w", encoding="utf-8") as f:
        json.dump([{"c": c, "n": len(g)} for c, g in zip(cs, fs)], f)

# ---- Main street frontage: points along it every 2 m, 8 to 25 m to each side: inside a building?
mains = [r for r in roads if MAIN and MAIN in r["name"].lower()]
if mains:
    polys = [with_box([tuple(p) for p in b["pts"]]) for b in P["buildings"] if len(b["pts"]) > 2]
    near = lambda p: near_buildings(polys, p, 0)
    for off in (8, 12, 16, 25):
        hit = n = 0
        for r in mains:
            for a, b in zip(r["pts"], r["pts"][1:]):
                L = seglen(a, b)
                if L < 1 or not inzone(a, True):
                    continue
                ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                for s in range(0, int(L), 2):
                    p = (a[0] + ux * s, a[1] + uy * s)
                    for side in (1, -1):
                        t = (p[0] - uy * off * side, p[1] + ux * off * side)
                        n += 1
                        if any(inside(t, pl) for pl in near(t)):
                            hit += 1
        print(f"main street '{MAIN}' in the core: {100*hit/max(1,n):.0f}% of frontage points {off} m from the centreline fall inside a building ({n} points)")

# ---- Land use, clipped to the square, holes (a multipolygon's inner rings) taken out. Overlapping polygons of one
# kind are summed, not merged.
lu = defaultdict(float)
for l in P["landuse"]:
    a = ring_area(clip_polygon(l["pts"], H)) - sum(ring_area(clip_polygon(hole, H)) for hole in l.get("holes", []))
    lu[l["lu"] or l["nat"]] += a
print(" land use mapped in the square (km2):", {k: round(v / 1e6, 2) for k, v in sorted(lu.items(), key=lambda kv: -kv[1])[:8]})

# ---- Drawing.
try:
    from PIL import Image, ImageDraw
    S = 1000; h = P["half"]; k = S / (2 * h)
    im = Image.new("RGB", (S, S), (235, 235, 225)); d = ImageDraw.Draw(im)
    T = lambda p: ((p[0] + h) * k, (h - p[1]) * k)
    for l in P["landuse"]:
        col = {"farmland": (230, 215, 160), "forest": (150, 190, 140), "wood": (150, 190, 140), "residential": (225, 205, 205),
               "meadow": (200, 225, 170), "farmyard": (220, 180, 140), "retail": (240, 180, 180), "commercial": (240, 190, 170),
               "industrial": (200, 190, 220)}.get(l["lu"] or l["nat"])
        if col and len(l["pts"]) > 2:
            d.polygon([T(p) for p in l["pts"]], fill=col)
    for r in tracks:
        d.line([T(p) for p in r["pts"]], fill=(170, 150, 120), width=1)
    for r in roads:
        w = 3 if r["hw"] in ("primary", "secondary", "trunk") else 2
        d.line([T(p) for p in r["pts"]], fill=(80, 80, 80), width=w)
    for b in P["buildings"]:
        if len(b["pts"]) > 2:
            d.polygon([T(p) for p in b["pts"]], fill=(160, 40, 40))
    cx = T((0, 0)); r0 = CORE * k
    d.ellipse([cx[0] - r0, cx[1] - r0, cx[0] + r0, cx[1] + r0], outline=(0, 90, 200))
    im.save(OUT + "plan.png")
except Exception as e:
    print("drawing failed", e)
