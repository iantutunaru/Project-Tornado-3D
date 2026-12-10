"""The main street's frontage block by block: points every 2 m along the named street, at an offset each side of its
centreline; the share inside a building, binned along the street. Run: python -I frontage.py <place.json> <name substring>
<axis x|y> <bin m> <offset m> <from> <to>"""
import json, math, sys
P = json.load(open(sys.argv[1]))
NAME, AX, BIN, OFF, A0, A1 = sys.argv[2].lower(), sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7])

def inside(pt, poly):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-12) + x1:
            c = not c
    return c

polys = [[tuple(p) for p in b["pts"]] for b in P["buildings"] if len(b["pts"]) > 2]
streets = [r for r in P["roads"] if NAME in r["name"].lower() and r["hw"] not in ("footway", "service", "cycleway")]
bins = {}
for r in streets:
    for a, b in zip(r["pts"], r["pts"][1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 1:
            continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        for s in range(0, int(L), 2):
            p = (a[0] + ux * s, a[1] + uy * s)
            along = p[0] if AX == "x" else p[1]
            if not (A0 <= along <= A1):
                continue
            k = int((along - A0) // BIN)
            for side in (1, -1):
                t = (p[0] - uy * OFF * side, p[1] + ux * OFF * side)
                near = [pl for pl in polys if abs(pl[0][0] - t[0]) < 120 and abs(pl[0][1] - t[1]) < 120]
                h, n = bins.get(k, (0, 0))
                bins[k] = (h + any(inside(t, pl) for pl in near), n + 1)
for k in sorted(bins):
    h, n = bins[k]
    print(f"{A0 + k * BIN:7.0f} to {A0 + (k + 1) * BIN:7.0f}: {100 * h / n:3.0f}% of {n} points {OFF:.0f} m out inside a building")
