"""A sketch of the Farm's ten levels rebuilt by map-rules.md's game rules (TOR-T17 chat 2), drawn at the scale of
today's plans (plans.py, 3 px a metre) so the two sit side by side. Not the game's code: TOR-T21 builds the placement.
Rules sketched (map-rules.md, "The rules in game terms"): M1 roads first (road A across the screen at the start's
up edge, road B up the screen on bigger levels), M2 plots line the roads, fronts to the road, square to it, grouped into holdings that share sides, M3 fields
fill the land between the roads edge to edge in strips, M4 woods fill what is left and the world's edge, M5 the
farmstead up the screen across road A with its windbreak behind, M6 the hamlet strung along road B.
A row's farmstead=True places the farmstead, silo=True adds its silo (level 10 only, as in levels.ts).
Run: python sketch.py today.json out_prefix"""
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFont

src, prefix = sys.argv[1], sys.argv[2]
today = {L["id"]: L for L in json.load(open(src, encoding="utf-8"))}
PX = 3
ROAD = 1.5  # half a road's width, m
COL = {"field": (196, 170, 110), "fencedField": (176, 150, 90), "yard": (170, 160, 140), "machineYard": (150, 150, 150),
       "housePlot": (150, 190, 120), "greenhouseRow": (120, 180, 170), "farmstead": (200, 120, 100), "filler": (214, 196, 140)}
GRASS = (110, 150, 80)
WOOD = (58, 96, 52)
ROADC = (90, 80, 70)
# Footprints with the 1 m margin (place.ts rectOf): along the road (w) and back from it (d).
SIZE = {"yard": (10, 10), "machineYard": (16, 11), "housePlot": (18, 12), "greenhouseRow": (24, 11), "farmstead": (34, 23)}
RING0 = {"yard": 8, "machineYard": 16, "housePlot": 24, "greenhouseRow": 24, "farmstead": 13}
SET = {"yard": 0.5, "machineYard": 0.5, "housePlot": 1.0, "greenhouseRow": 0.5, "farmstead": 0.5}
# Buildings in a template, (u across the front, v back from the front edge, radius): place.ts's plans.
BLD = {"machineYard": [(-4, 8, 1.6), (0, 8, 1.6), (4, 8, 1.6)], "housePlot": [(-4, 4.5, 3.0), (-4, 9.7, 1.6)],
       "greenhouseRow": [(-8, 5.5, 3.0), (0, 5.5, 3.0), (8, 5.5, 3.0)],
       "farmstead": [(-7, 4.5, 3.0), (-5.5, 16, 5.0), (5.5, 16, 5.0), (-12, 8, 1.6), (12, 8, 1.6)], "yard": []}

LEVELS = {
    1: dict(roads=[], hold=[], fields=4),
    2: dict(roads=[], up="yard", hold=[["yard"], ["yard"]], fields=4),
    3: dict(roads=[], start="fencedField", hold=[["yard"]], fields=6, fenced=4),
    4: dict(roads=[20], up="machineYard", hold=[["yard"], ["yard", "machineYard"], ["yard"]], fields=6, fenced=2),
    5: dict(roads=[-22], up="housePlot", hold=[["yard", "housePlot"], ["machineYard", "housePlot"], ["yard", "housePlot"],
                                                ["yard", "machineYard"]], fields=5),
    6: dict(roads=[40], farmstead=True, silo=False, trail=True, gap=(3, 7),
            hold=[["yard", "housePlot"]] * 4 + [["machineYard"]] * 4 + [["housePlot"]] * 5, fields=7),
    7: dict(roads=[-18], hold=[["yard", "machineYard"]] * 3 + [["machineYard"]] * 2, fields=7),
    8: dict(roads=[], hamlet=5, hold=[["yard", "machineYard"], ["yard", "machineYard"], ["yard"]], fields=5),
    9: dict(roads=[-30], up="greenhouseRow", hold=[["housePlot", "greenhouseRow"], ["machineYard", "greenhouseRow"],
                                                    ["yard", "machineYard"], ["yard"], ["yard"], ["yard"]], fields=7, gap=(24, 34)),
    10: dict(roads=[30], farmstead=True, silo=True, trail=True,
             hold=[["machineYard", "housePlot"]] * 3 + [["housePlot", "greenhouseRow"], ["yard", "machineYard"], ["yard"]], fields=7),
}


def overlap(a, b, pad=0.0):
    return a[0] < b[2] + pad and a[2] > b[0] - pad and a[1] < b[3] + pad and a[3] > b[1] - pad


class Level:
    def __init__(self, lid, spec):
        self.id, self.s = lid, spec
        t = today[lid]
        self.half = t["half"]
        self.goal = t["goal"]
        self.r = random.Random(lid * 7919)
        h = self.half
        self.roads = [("x", -1.5, -h, h)]  # road A: along x at z -1.5
        for x in spec["roads"]:
            self.roads.append(("z", x, -h, h))
        if spec.get("hamlet"):
            self.roads.append(("z", 0.0, -h, -1.5))  # road B up the screen from road A (a T)
        self.rects = []  # (x0, z0, x1, z1, type, tag, front axis info)
        self.blocks = [self.road_rect(r) for r in self.roads]
        self.obst = list(self.blocks)

    def road_rect(self, r):
        ax, c, a, b = r
        return (a, c - ROAD, b, c + ROAD) if ax == "x" else (c - ROAD, a, c + ROAD, b)

    def free(self, rc, pad=0.4):
        h = self.half - 1
        if rc[0] < -h or rc[2] > h or rc[1] < -h or rc[3] > h:
            return False
        return not any(overlap(rc, o, pad) for o in self.obst) and not any(overlap(rc, o[:4], pad) for o in self.rects)

    def frontage(self, road, side, station, w, d, setback):
        """A patch's rect on one side of a road: side -1 is up (minus z) or left (minus x)."""
        ax, c, _, _ = road
        near = c + side * (ROAD + setback)
        far = near + side * d
        lo, hi = sorted((near, far))
        if ax == "x":
            return (station - w / 2, lo, station + w / 2, hi)
        return (lo, station - w / 2, hi, station + w / 2)

    def put(self, rc, typ, tag, road, side):
        self.rects.append((*rc, typ, tag, road, side))

    def build(self):
        s, A = self.s, self.roads[0]
        # The start patch: below road A, its front at the road, the saucer at (0, 0) on its edge.
        st = s.get("start", "field")
        self.put(self.frontage(A, 1, 0, 10, 18, 0.0), st, "start", A, 1)
        # The farmstead across road A, centred up the screen, the trail beside it as one holding.
        if s.get("farmstead"):
            w, d = SIZE["farmstead"]
            fs = self.frontage(A, -1, 0, w, d, SET["farmstead"])
            self.put(fs, "farmstead", "landmark", A, -1)
            if s.get("trail"):
                my = self.frontage(A, -1, fs[0] - 0.5 - SIZE["machineYard"][0] / 2, *SIZE["machineYard"], 0.5)
                yd = self.frontage(A, -1, fs[2] + 0.5 + SIZE["yard"][0] / 2, *SIZE["yard"], 0.5)
                self.put(my, "machineYard", "trail", A, -1)
                self.put(yd, "yard", "trail", A, -1)
            # The windbreak: a tree line along its back and its left side (north and west, rule 2).
            left = fs[0] - (SIZE["machineYard"][0] + 0.5 if s.get("trail") else 0)
            right = fs[2] + (SIZE["yard"][0] + 0.5 if s.get("trail") else 0)
            self.wind = [(left - 3, fs[1] - 3, right, fs[1] - 0.5), (left - 3, fs[1] - 3, left - 0.5, fs[3])]
            self.obst += self.wind
        if s.get("up"):
            typ = s["up"]
            self.put(self.frontage(A, -1, 0, *SIZE[typ], SET[typ]), typ, "up", A, -1)
        if s.get("hamlet"):
            B = self.roads[-1]
            nxt = {-1: -8.0, 1: -8.0}
            for k in range(s["hamlet"]):
                side = -1 if k % 2 == 0 else 1
                w, d = SIZE["housePlot"]
                rc = self.frontage(B, side, nxt[side] - w / 2, w, d, 1.0)
                self.put(rc, "housePlot", "hamlet", B, side)
                nxt[side] -= w + 3  # a garden's width between houses (Kelly's string, compressed)
        self.place_holdings()
        self.fill_fields()
        self.mark_fields()

    def place_holdings(self):
        """Each holding goes to the free frontage nearest the start; holdings keep a field's width or two apart."""
        gap = self.s.get("gap", (8, 18))
        cursors = []  # (road, side, dir, position along the road)
        for road in self.roads:
            ax, c, a, b = road
            for side in (-1, 1):
                for dr in (-1, 1):
                    cursors.append([road, side, dr, 0.0])
        for hold in self.s["hold"]:
            best = None
            for cur in cursors:
                road, side, dr, pos = cur
                wtot = sum(SIZE[t][0] for t in hold) + 0.5 * (len(hold) - 1)
                for step in range(0, 200, 2):
                    p0 = pos + dr * step
                    ok, rcs, x = True, [], p0
                    for t in hold:
                        w, d = SIZE[t]
                        cen = x + dr * w / 2
                        rc = self.frontage(road, side, cen, w, d, SET[t])
                        lo = RING0[t] * (1.3 if self.id == 9 else 1) - 2
                        if not self.free(rc, 0.4) or math.hypot((rc[0] + rc[2]) / 2, (rc[1] + rc[3]) / 2) < lo:
                            ok = False
                            break
                        rcs.append((rc, t))
                        x += dr * (w + 0.5)
                    if ok:
                        cx = sum((r[0] + r[2]) / 2 for r, _ in rcs) / len(rcs)
                        cz = sum((r[1] + r[3]) / 2 for r, _ in rcs) / len(rcs)
                        dist = math.hypot(cx, cz)
                        if best is None or dist < best[0]:
                            best = (dist, cur, rcs, x)
                        break
            if best is None:
                print(f"L{self.id}: no room for holding {hold}")
                continue
            _, cur, rcs, x = best
            for rc, t in rcs:
                self.put(rc, t, "hold", cur[0], cur[1])
            cur[3] = x + cur[2] * self.r.uniform(*gap)

    def fill_fields(self):
        """Field strips at right angles to each road, two tiers deep, edge to edge; then a pass along the world's
        remaining open ground for blocks of fields between them."""
        for tier in (0, 1):
            for road in self.roads:
                ax, c, a, b = road
                for side in (-1, 1):
                    p = a
                    while p < b:
                        w = self.r.uniform(8, 12)
                        start = ROAD + 0.5 + tier * 20.5
                        best = None
                        for d in (20, 18, 16, 14, 12, 10, 8):
                            rc = self.frontage(road, side, p + w / 2, w, d, start - ROAD)
                            if self.free(rc, 0.2):
                                best = rc
                                break
                        if best:
                            self.put(best, "filler", "fill", road, side)
                            p += w + 0.5
                        else:
                            p += 1.0

    def mark_fields(self):
        """The row's own fields (which hold its liftable crops) are the filler fields nearest the start."""
        fills = [i for i, r in enumerate(self.rects) if r[4] == "filler"]
        fills.sort(key=lambda i: math.hypot((self.rects[i][0] + self.rects[i][2]) / 2, (self.rects[i][1] + self.rects[i][3]) / 2))
        n, nf = self.s["fields"] - 1, self.s.get("fenced", 0) - (1 if self.s.get("start") == "fencedField" else 0)
        for k, i in enumerate(fills[:n]):
            r = list(self.rects[i])
            r[4] = "fencedField" if k < nf else "field"
            self.rects[i] = tuple(r)

    def draw(self):
        h = self.half
        S = int(2 * h * PX)
        im = Image.new("RGB", (S, S + 30), WOOD)
        d = ImageDraw.Draw(im)
        T = lambda x, z: ((x + h) * PX, (z + h) * PX + 30)
        # open verge along the roads, then the patches, then the roads on top
        for rc in self.blocks:
            d.rectangle([*T(rc[0] - 1, rc[1] - 1), *T(rc[2] + 1, rc[3] + 1)], fill=GRASS)
        for rc in getattr(self, "wind", []):
            d.rectangle([*T(rc[0], rc[1]), *T(rc[2], rc[3])], fill=(40, 75, 40))
        for r in self.rects:
            x0, z0, x1, z1, typ, tag, road, side = r
            d.rectangle([*T(x0, z0), *T(x1, z1)], fill=COL[typ], outline=(70, 60, 40) if typ != "fencedField" else (240, 240, 240))
            if typ in ("field", "fencedField", "filler"):
                # crop rows along the strip's long side
                along_x = (x1 - x0) >= (z1 - z0)
                n = int(((z1 - z0) if along_x else (x1 - x0)) / 1.5)
                for k in range(1, n):
                    if along_x:
                        zz = z0 + k * (z1 - z0) / n
                        d.line([T(x0 + 0.5, zz), T(x1 - 0.5, zz)], fill=(160, 135, 80) if typ == "filler" else (110, 140, 60), width=1)
                    else:
                        xx = x0 + k * (x1 - x0) / n
                        d.line([T(xx, z0 + 0.5), T(xx, z1 - 0.5)], fill=(160, 135, 80) if typ == "filler" else (110, 140, 60), width=1)
            for (u, v, rad) in BLD.get(typ, []):
                if typ == "farmstead" and not self.s.get("silo") and u > 0 and rad == 5.0:
                    continue  # no silo before level 10
                ax, c, _, _ = road
                if ax == "x":
                    front = z0 if side == 1 else z1
                    cx, cz = (x0 + x1) / 2 + u, front + side * v
                else:
                    front = x0 if side == 1 else x1
                    cx, cz = front + side * v, (z0 + z1) / 2 + u
                d.rectangle([*T(cx - rad, cz - rad), *T(cx + rad, cz + rad)], fill=(120, 40, 35) if rad == 5.0 else (90, 70, 60))
        for rc in self.blocks:
            d.rectangle([*T(rc[0], rc[1]), *T(rc[2], rc[3])], fill=ROADC)
        # the first screen at step 1 (sight.ts sightBox(9): up 20.9, down 14.6, sides 11.9 and 7.0)
        d.polygon([T(-11.9, -20.9), T(11.9, -20.9), T(7.0, 14.6), T(-7.0, 14.6)], outline=(80, 170, 255))
        sx, sy = T(0, 0)
        d.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], outline=(0, 120, 255), width=3)
        d.rectangle([0, 0, S, 30], fill=(30, 30, 30))
        try:
            font = ImageFont.truetype("arial.ttf", 22)
        except OSError:
            font = ImageFont.load_default()
        d.text((6, 3), f"L{self.id} sketch  {2*h} m  goal {','.join(self.goal)}", fill=(255, 255, 255), font=font)
        return im

    def report(self):
        P = [r for r in self.rects]
        world = (2 * self.half) ** 2
        cover = sum((r[2] - r[0]) * (r[3] - r[1]) for r in P) / world
        roads = sum((b[2] - b[0]) * (b[3] - b[1]) for b in self.blocks) / world
        RING = {"field": (0, 14), "fencedField": (0, 14), "yard": (8, 22), "machineYard": (16, 34), "housePlot": (24, 48),
                "greenhouseRow": (24, 48), "farmstead": (13, 15)}
        out = []
        for r in P:
            if r[4] in RING and r[5] not in ("fill",):
                dist = math.hypot((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
                lo, hi = RING[r[4]]
                sp = 1.3 if self.id == 9 else 1
                if not (lo * sp - 4 <= dist <= hi * sp + 4) and r[5] not in ("start",):
                    out.append(f"{r[4]}@{dist:.0f}")
        return cover, roads, out


rows, ims = [], []
for lid in range(1, 11):
    L = Level(lid, LEVELS[lid])
    L.build()
    ims.append(L.draw())
    cover, roads, off = L.report()
    nf = sum(1 for r in L.rects if r[4] == "filler")
    print(f"L{lid}: patches+fields cover {cover:.0%} of the world, roads {roads:.0%}; filler fields {nf}; "
          f"outside their ring (+-4 m): {', '.join(off) or 'none'}")
    ims[-1].save(f"{prefix}L{lid}.png")
W = max(im.width for im in ims); H = max(im.height for im in ims)
sheet = Image.new("RGB", (5 * W + 6 * 10, 2 * H + 3 * 10), (210, 214, 219))
for i, im in enumerate(ims):
    sheet.paste(im, (10 + (i % 5) * (W + 10), 10 + (i // 5) * (H + 10)))
sheet.save(f"{prefix}sheet.png")
