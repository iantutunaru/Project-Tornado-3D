"""TOR-T21's map sheets: the ten Farm levels from above, as they were (commit c76bc0d) over as the new map lays them,
at one scale, every thing drawn at its size. Hedges, corn, wheat and woods are drawn as planned for the view; the rest is
the game's own layout. Run: python art/sheets/TOR-T21-maps.py <old.json> <new.json>, each written by today's
tools/map_research/layout_dump.ts, the old one with src/sim as it was at that commit (the dump of then had no yaw)."""
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFont

old, new = (json.load(open(p, encoding="utf-8")) for p in sys.argv[1:3])
PX, AA = 4, 2
K = PX * AA
BOX = {"shed": (1.47, 1.07), "house": (3.14, 2.56), "greenhouse": (1.3, 1.8), "barn": (4.0, 3.05), "silo": (4.44, 2.24),
       "tractor": (0.7, 1.1), "cart": (0.8, 1.7), "crate": (0.45, 0.45), "fence": (1.1, 0.14)}
COL = {"shed": "#8d6a4a", "house": "#f2ead8", "greenhouse": "#a9dfe6", "barn": "#c0392b", "silo": "#7d3fa0",
       "tractor": "#e0b020", "cart": "#9a5a2a", "crate": "#e2b36b", "fence": "#ffffff", "crop": "#f08a1d",
       "farmer": "#2f6fd6", "bucket": "#cfd6dc", "scarecrow": "#5b3a1e"}
DOT = {"crop": 0.42, "farmer": 0.5, "bucket": 0.32, "scarecrow": 0.55}
GROUND = {"field": "#b98d58", "fencedField": "#b98d58", "yard": "#bdb3a2", "machineYard": "#a5a19a", "housePlot": "#9cc873",
          "greenhouseRow": "#b9ad8c", "farmstead": "#c9c1b2"}
GRASS, WOODS, HEDGE, ROAD = "#7fae57", "#4f8040", "#3f7a35", "#93765a"


def font(n, bold=False):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf", n)


def plan(L, is_new):
    h = L["half"]
    S = int(2 * h * K)
    im = Image.new("RGB", (S, S), WOODS if is_new else GRASS)
    d = ImageDraw.Draw(im)
    T = lambda x, z: ((x + h) * K, (z + h) * K)
    rect = lambda q, c, g=0.0: d.rectangle([*T(q["x0"] - g, q["z0"] - g), *T(q["x1"] + g, q["z1"] + g)], fill=c)
    rnd = random.Random(L["id"])
    if is_new:
        for _ in range(int(h * h * 0.5)):
            x, z, r = rnd.uniform(-h, h), rnd.uniform(-h, h), rnd.uniform(0.8, 1.5)
            d.ellipse([*T(x - r, z - r), *T(x + r, z + r)], fill=rnd.choice(["#456f37", "#5a8d49", "#4a783c"]))
        for p in L["patches"]:
            rect(p, HEDGE, 0.3)
    for p in L["patches"]:
        rect(p, GROUND[p["type"]])
        f = p.get("fill")
        if not f:
            continue
        rect(f, {"corn": "#5f9440", "wheat": "#e3c565", "bare": "#a67c4c"}[f["kind"]])
        along_x = p["fz"] != 0
        a0, a1, b0, b1 = (f["x0"], f["x1"], f["z0"], f["z1"]) if along_x else (f["z0"], f["z1"], f["x0"], f["x1"])
        line = {"corn": "#3d6e2b", "wheat": "#cfae4c", "bare": "#8a6339"}[f["kind"]]
        t = a0 + 0.5
        while t < a1:
            ends = (T(t, b0), T(t, b1)) if along_x else (T(b0, t), T(b1, t))
            d.line([*ends[0], *ends[1]], fill=line, width=int(K * (0.4 if f["kind"] == "corn" else 0.2)))
            t += 1.0
    for w in L.get("windbreak") or []:
        rect(w, "#2e5a28")
    for cls in ("branch", "main"):
        for l in L["lanes"]:
            if l["cls"] == cls:
                w = 2 if cls == "main" else 1.5
                d.rectangle([*T(min(l["x0"], l["x1"]) - (w if l["x0"] == l["x1"] else 0), min(l["z0"], l["z1"]) - (w if l["z0"] == l["z1"] else 0)),
                             *T(max(l["x0"], l["x1"]) + (w if l["x0"] == l["x1"] else 0), max(l["z0"], l["z1"]) + (w if l["z0"] == l["z1"] else 0))], fill=ROAD)
    for t in L["things"]:
        k = t["k"]
        if k in DOT:
            r = DOT[k]
            d.ellipse([*T(t["x"] - r, t["z"] - r), *T(t["x"] + r, t["z"] + r)], fill=COL[k])
            continue
        hx, hz = BOX[k]
        c, s = math.cos(t["yaw"]), math.sin(t["yaw"])
        pts = [T(t["x"] + u * c + v * s, t["z"] - u * s + v * c) for u, v in ((-hx, -hz), (hx, -hz), (hx, hz), (-hx, hz))]
        d.polygon(pts, fill=COL[k], outline="#3a2d20")
    # The first screen on the phone (src/sim/sight.ts, sightBox(9)) and the start.
    seen = [T(-11.91, -20.91), T(11.91, -20.91), T(6.97, 14.61), T(-6.97, 14.61)]
    d.line([*seen, seen[0]], fill="#1d4ed8", width=AA * 2)
    d.ellipse([*T(-1, -1), *T(1, 1)], outline="#1d4ed8", width=AA * 2)
    return im.resize((S // AA, S // AA), Image.LANCZOS)


def sheet(ids, out):
    G, LAB, TOP, LEG = 16, 70, 50, 76
    pairs = [(plan(next(L for L in old if L["id"] == i), False), plan(next(L for L in new if L["id"] == i), True)) for i in ids]
    W = max(LAB + sum(a.width + G for a, _ in pairs), 1500)
    H = max(a.height for a, _ in pairs)
    im = Image.new("RGB", (W, TOP + 2 * H + 2 * G + LEG), "#d2d6db")
    d = ImageDraw.Draw(im)
    x = LAB
    for i, (a, b) in zip(ids, pairs):
        d.text((x, 12), f"Level {i}", fill="#141414", font=font(24, True))
        im.paste(a, (x, TOP))
        im.paste(b, (x, TOP + H + G))
        x += a.width + G
    for y, t in ((TOP, "Old"), (TOP + H + G, "New")):
        d.text((8, y), t, fill="#141414", font=font(24, True))
    y = TOP + 2 * H + 2 * G + 4
    items = [("crop", "pumpkins"), ("farmer", "farmer"), ("bucket", "bucket"), ("crate", "crate"), ("fence", "fence"), ("tractor", "tractor"),
             ("cart", "cart"), ("shed", "shed"), ("house", "house"), ("greenhouse", "greenhouse"), ("barn", "barn"), ("silo", "silo")]
    plain = [("#5f9440", "corn"), ("#e3c565", "wheat"), ("#a67c4c", "bare field"), (HEDGE, "hedge"), (WOODS, "woods"), ("#2e5a28", "windbreak"), (ROAD, "road")]
    for row, its in enumerate(([(COL[k], t) for k, t in items], plain)):
        x = LAB
        for c, t in its:
            d.rectangle([x, y + row * 34, x + 20, y + row * 34 + 20], fill=c, outline="#3a2d20")
            d.text((x + 26, y + row * 34 - 1), t, fill="#141414", font=font(18))
            x += 44 + int(d.textlength(t, font=font(18)))
        d.text((x + 10, y + row * 34 - 1), ("liftable" if row == 0 else "nothing to lift; blue: the start and the phone's first screen"), fill="#141414", font=font(18, True))
    im.save(out, optimize=True)
    print(out, im.size)


sheet([1, 2, 3, 4, 5], "art/sheets/TOR-T21-maps-1to5.png")
sheet([6, 7, 8, 9, 10], "art/sheets/TOR-T21-maps-6to10.png")
