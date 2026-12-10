"""What osm_measure.py and street_spacing.py share (TOR-T17's read of the diff): the drivable road classes, node
degrees, crossing-to-crossing runs walked across way ends, and clipping to the place's square (osm_read.py keeps a
whole way when any one of its nodes lies in the square, so lengths and areas are clipped back to it here)."""
import json, math, sys
from collections import defaultdict

DRIVE = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street",
         "motorway_link", "trunk_link", "primary_link", "secondary_link", "tertiary_link", "road"}


def load(path):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")  # street names may hold letters cp1252 cannot print
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def seglen(a, b):
    return math.hypot(b[0] - a[0], b[1] - a[1])


def degrees(roads):
    """Road ends meeting at each node: a way's end counts 1, a node inside a way 2; 3 or more is a crossing."""
    deg = defaultdict(int)
    for r in roads:
        for i, nd in enumerate(r["nodes"]):
            deg[nd] += 1 if i in (0, len(r["nodes"]) - 1) else 2
    return deg


def runs(roads, deg):
    """Every stretch of road between two crossings, walked on through nodes where only two road ends meet, so a
    street split into two ways at a node that is not a crossing gives one run. Yields (length, start point, end
    point); a run that ends in a dead end is left out."""
    adj = defaultdict(list)
    pos = {}
    for r in roads:
        for i in range(len(r["nodes"]) - 1):
            a, b = r["nodes"][i], r["nodes"][i + 1]
            if a == b:
                continue
            L = seglen(r["pts"][i], r["pts"][i + 1])
            adj[a].append((b, L))
            adj[b].append((a, L))
            pos[a], pos[b] = r["pts"][i], r["pts"][i + 1]
    seen = set()
    for s in adj:
        if deg[s] < 3:
            continue
        for n, L in adj[s]:
            if (s, n) in seen:
                continue
            seen.add((s, n))
            prev, cur, run = s, n, L
            while deg[cur] < 3 and len(adj[cur]) == 2:
                (n1, L1), (n2, L2) = adj[cur]
                nxt, Ln = ((n2, L2) if n1 == prev else (n1, L1))
                prev, cur, run = cur, nxt, run + Ln
                if cur == s:
                    break
            if deg[cur] < 3 or cur == s:
                continue
            seen.add((cur, prev))
            yield run, pos[s], pos[cur]


def inbox(p, h):
    return abs(p[0]) <= h and abs(p[1]) <= h


def clip_segment(a, b, h):
    """The part of segment a-b inside the square |x|, |y| <= h (Liang-Barsky), or None."""
    t0, t1 = 0.0, 1.0
    dx, dy = b[0] - a[0], b[1] - a[1]
    for p, q in ((-dx, a[0] + h), (dx, h - a[0]), (-dy, a[1] + h), (dy, h - a[1])):
        if p == 0:
            if q < 0:
                return None
            continue
        t = q / p
        if p < 0:
            t0 = max(t0, t)
        else:
            t1 = min(t1, t)
        if t0 > t1:
            return None
    return (a[0] + t0 * dx, a[1] + t0 * dy), (a[0] + t1 * dx, a[1] + t1 * dy)


def clip_polygon(poly, h):
    """A ring clipped to the square |x|, |y| <= h (Sutherland-Hodgman)."""
    pts = [tuple(p) for p in poly]
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    for ax, sgn in ((0, 1), (0, -1), (1, 1), (1, -1)):
        if not pts:
            break
        ins = lambda p: sgn * p[ax] <= h
        def cut(a, b):
            t = (sgn * h - a[ax]) / (b[ax] - a[ax])
            return a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])
        out = []
        for i in range(len(pts)):
            a, b = pts[i - 1], pts[i]
            if ins(b):
                if not ins(a):
                    out.append(cut(a, b))
                out.append(b)
            elif ins(a):
                out.append(cut(a, b))
        pts = out
    return pts


def ring_area(pts):
    if len(pts) < 3:
        return 0.0
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))) / 2


def near_buildings(polys, t, win):
    """Buildings whose bounding box comes within win metres of point t (polys: (ring, (x0, y0, x1, y1)) pairs)."""
    return [pl for pl, (x0, y0, x1, y1) in polys
            if x0 - win <= t[0] <= x1 + win and y0 - win <= t[1] <= y1 + win]


def with_box(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return ring, (min(xs), min(ys), max(xs), max(ys))


def inside(pt, poly):
    x, y = pt
    c = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-12) + x1:
            c = not c
    return c
