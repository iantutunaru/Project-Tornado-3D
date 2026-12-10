"""Settles the town block length conflict (map-rules.md, Towns): measures the spacing of parallel streets in the core
two ways and splits the crossing-to-crossing runs by direction.
1. Parallel spacing: every drivable street piece in the core that runs within 10 degrees of north-south gives its
   x at the piece's middle, weighted by length; pieces of one named street are pooled to one position (the length-
   weighted median); sorted positions, gaps between neighbours. The same for east-west with y.
2. Crossing to crossing (osm_measure.py's measure) split into runs along north-south and along east-west streets.
Run: python -I street_spacing.py <place.json> <core_m> [cx cy]   (cx cy recentres the core, metres)"""
import json, math, sys
from collections import defaultdict
from statistics import median

P = json.load(open(sys.argv[1]))
CORE = float(sys.argv[2])
CX, CY = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (0.0, 0.0)
DRIVE = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street", "road"}
roads = [r for r in P["roads"] if r["hw"] in DRIVE]
inc = lambda p: math.hypot(p[0] - CX, p[1] - CY) <= CORE

def q(xs, f=0):
    xs = sorted(xs)
    if not xs:
        return "none"
    pick = lambda p: xs[min(len(xs) - 1, int(p * len(xs)))]
    return f"n={len(xs)} p10 {pick(.10):.{f}f} p25 {pick(.25):.{f}f} med {median(xs):.{f}f} p75 {pick(.75):.{f}f} p90 {pick(.9):.{f}f}"

# 1. parallel spacing
pos = {"ns": defaultdict(list), "ew": defaultdict(list)}
for r in roads:
    for a, b in zip(r["pts"], r["pts"][1:]):
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if not inc(m):
            continue
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 5:
            continue
        ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
        key = r["name"] or f"#{r['id']}"
        if abs(ang - 90) < 10:
            pos["ns"][key].append((m[0], L))
        elif ang < 10 or ang > 170:
            pos["ew"][key].append((m[1], L))
for d in ("ns", "ew"):
    xs = []
    for key, pl in pos[d].items():
        tot = sum(L for _, L in pl)
        if tot < 150:  # a stub or a piece of a crossing street, not a street through the core
            continue
        pl.sort()
        acc = 0
        for x, L in pl:
            acc += L
            if acc >= tot / 2:
                xs.append((x, key, tot))
                break
    xs.sort()
    # a street with a north and a south name, or a split carriageway, lands within 25 m: merge those
    merged = []
    for x, k, t in xs:
        if merged and x - merged[-1][0] < 25:
            continue
        merged.append((x, k, t))
    gaps = [b[0] - a[0] for a, b in zip(merged, merged[1:])]
    print(f"{P['name']} {'north-south streets (spacing across x)' if d == 'ns' else 'east-west streets (spacing across y)'}: "
          f"{len(merged)} streets of 150 m or more in the core; gaps m {q(gaps)}")
    print("   ", ", ".join(f"{k[:18]}@{x:.0f}" for x, k, _ in merged))

# 2. crossing to crossing, by direction
deg = defaultdict(int)
for r in roads:
    for i, nd in enumerate(r["nodes"]):
        deg[nd] += 1 if i in (0, len(r["nodes"]) - 1) else 2
runs = {"ns": [], "ew": [], "other": []}
for r in roads:
    run, start = 0.0, None
    for i, (nd, p) in enumerate(zip(r["nodes"], r["pts"])):
        if i:
            run += math.hypot(p[0] - r["pts"][i - 1][0], p[1] - r["pts"][i - 1][1])
        if deg[nd] >= 3 or i == 0 or i == len(r["nodes"]) - 1:
            if start is not None and deg[nd] >= 3 and deg[r["nodes"][start]] >= 3 and run > 15 and inc(r["pts"][start]):
                a, b = r["pts"][start], p
                ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
                runs["ns" if abs(ang - 90) < 10 else "ew" if (ang < 10 or ang > 170) else "other"].append(run)
            start, run = i, 0.0
for d, xs in runs.items():
    print(f"{P['name']} crossing to crossing along {d} streets in the core: {q(xs)}")
