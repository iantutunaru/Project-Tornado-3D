"""Settles the town block length conflict (map-rules.md, Towns): measures the spacing of parallel streets in the core
two ways and splits the crossing-to-crossing runs by direction.
1. Parallel spacing: every drivable street piece in the core that runs within 10 degrees of north-south gives its
   x at the piece's middle, weighted by length; pieces of one named street are pooled to one position (the length-
   weighted median); sorted positions, gaps between neighbours. The same for east-west with y.
2. Crossing to crossing (osm_measure.py's measure, osm_common.runs: walked on across way ends) split into runs along
   north-south and along east-west streets, by the line from one crossing to the next.
Run: python -I street_spacing.py <place.json> <core_m> [cx cy]   (cx cy recentres the core, metres)
Checked by self_check.py."""
import math, os, sys
from collections import defaultdict
from statistics import median
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python -I leaves the script's folder off the path
from osm_common import DRIVE, load, degrees, runs

P = load(sys.argv[1])
CORE = float(sys.argv[2])
CX, CY = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (0.0, 0.0)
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
by_dir = {"ns": [], "ew": [], "other": []}
for run, a, b in runs(roads, degrees(roads)):
    if run > 15 and inc(a):
        ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
        by_dir["ns" if abs(ang - 90) < 10 else "ew" if (ang < 10 or ang > 170) else "other"].append(run)
for d, xs in by_dir.items():
    print(f"{P['name']} crossing to crossing along {d} streets in the core: {q(xs)}")
