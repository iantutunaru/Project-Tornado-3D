"""TOR-T22's map sheet: levels 1 to 20 from above at one scale, every thing drawn at its size, five levels a row. Hedges,
crops, orchards and woods are drawn as planned for the view; the rest is the game's own layout. Run from the project root:
node tools/map_research/layout_dump.ts <maps.json>, then python art/sheets/TOR-T22-maps.py <maps.json> [out.png]. Made from
TOR-T21-maps.py."""
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFont

levels = {L["id"]: L for L in json.load(open(sys.argv[1], encoding="utf-8"))}
OUT = sys.argv[2] if len(sys.argv) > 2 else "art/sheets/TOR-T22-maps.png"
PX, AA = 2.6, 3
K = PX * AA
BOX = {"shed": (1.47, 1.07), "house": (3.14, 2.56), "greenhouse": (1.3, 1.8), "barn": (4.0, 3.05), "silo": (4.44, 2.24),
       "windmill": (3.09, 3.97),
       "tractor": (0.7, 1.1), "cart": (0.8, 1.7), "crate": (0.45, 0.45), "fence": (1.1, 0.14)}
COL = {"shed": "#8d6a4a", "house": "#f2ead8", "greenhouse": "#a9dfe6", "barn": "#c0392b", "silo": "#7d3fa0", "windmill": "#ff4fa3",
       "tractor": "#e0b020", "cart": "#9a5a2a", "crate": "#e2b36b", "fence": "#ffffff", "crop": "#f08a1d",
       "farmer": "#2f6fd6", "bucket": "#cfd6dc", "scarecrow": "#5b3a1e"}
DOT = {"crop": 0.42, "farmer": 0.5, "bucket": 0.32, "scarecrow": 0.55}
GROUND = {"field": "#b98d58", "fencedField": "#b98d58", "yard": "#bdb3a2", "machineYard": "#a5a19a", "housePlot": "#9cc873",
          "greenhouseRow": "#b9ad8c", "farmstead": "#c9c1b2"}
WOODS, HEDGE, ROAD = "#4f8040", "#3f7a35", "#93765a"


def font(n, bold=False):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf", n)


def plan(L):
    h = L["half"]
    S = int(2 * h * K)
    im = Image.new("RGB", (S, S), WOODS)
    d = ImageDraw.Draw(im)
    T = lambda x, z: ((x + h) * K, (z + h) * K)
    rect = lambda q, c, g=0.0: d.rectangle([*T(q["x0"] - g, q["z0"] - g), *T(q["x1"] + g, q["z1"] + g)], fill=c)
    rnd = random.Random(L["id"])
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
        if f["kind"] == "orchard":  # lawn with rows of trees 4 m apart, a third of them in fruit: the idea of src/view/fillers.ts, not its count
            rect(p, GROUND["housePlot"])
            fruit = rnd.choice(["#d8452e", "#f0932b"])
            nx, nz = (max(1, int((f[b] - f[a]) // 4)) for a, b in (("x0", "x1"), ("z0", "z1")))
            for i in range(nx):
                for j in range(nz):
                    x, z = f["x0"] + (i + 0.5) * (f["x1"] - f["x0"]) / nx, f["z0"] + (j + 0.5) * (f["z1"] - f["z0"]) / nz
                    d.ellipse([*T(x - 1.3, z - 1.3), *T(x + 1.3, z + 1.3)], fill="#3f7d3a", outline="#2c5a2a")
                    if (i + j) % 3 == 0:
                        d.ellipse([*T(x - 0.6, z - 0.6), *T(x + 0.6, z + 0.6)], fill=fruit)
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
    return im.resize((int(S / AA), int(S / AA)), Image.LANCZOS)


GOAL = {1: "farmers", 2: "crates", 3: "pumpkins, fences", 4: "tractors", 5: "houses", 6: "the barn", 7: "farmers, sheds", 8: "houses, carts",
        9: "greenhouses", 10: "the silos", 11: "14 farmers, 5 scarecrows", 12: "6 tractors, 4 carts", 13: "5 houses",
        14: "6 greenhouses, 10 crates", 15: "the windmill", 16: "60 pumpkins, 14 fences", 17: "4 houses, 8 sheds",
        18: "7 houses, 20 farmers", 19: "7 greenhouses, 7 tractors", 20: "the barn and the silos"}
G, LAB = 18, 52
rows = [[(i, plan(levels[i])) for i in range(a, a + 5)] for a in (1, 6, 11, 16)]
W = max(sum(m.width + G for _, m in r) for r in rows) + G
H = sum(max(m.height for _, m in r) + LAB + G for r in rows) + 110
im = Image.new("RGB", (W, H), "#d2d6db")
d = ImageDraw.Draw(im)
y = 10
for r in rows:
    x = G
    for i, m in r:
        d.text((x, y), f"Level {i}", fill="#141414", font=font(22, True))
        d.text((x, y + 26), GOAL[i], fill="#141414", font=font(16))
        im.paste(m, (x, y + LAB))
        x += m.width + G
    y += max(m.height for _, m in r) + LAB + G
items = [("crop", "pumpkins"), ("farmer", "farmer"), ("bucket", "bucket"), ("crate", "crate"), ("fence", "fence"), ("scarecrow", "scarecrow"),
         ("tractor", "tractor"), ("cart", "cart"), ("shed", "shed"), ("house", "house"), ("greenhouse", "greenhouse"), ("barn", "barn"),
         ("silo", "silos"), ("windmill", "windmill")]
plain = [("#5f9440", "corn"), ("#e3c565", "wheat"), ("#a67c4c", "bare field"), ("#3f7d3a", "orchard"), (HEDGE, "hedge"), (WOODS, "woods"),
         ("#2e5a28", "windbreak"), (ROAD, "road")]
for row, its in enumerate(([(COL[k], t) for k, t in items], plain)):
    x = G
    for c, t in its:
        d.rectangle([x, y + row * 34, x + 20, y + row * 34 + 20], fill=c, outline="#3a2d20")
        d.text((x + 26, y + row * 34 - 1), t, fill="#141414", font=font(18))
        x += 44 + int(d.textlength(t, font=font(18)))
    d.text((x + 10, y + row * 34 - 1), ("liftable" if row == 0 else "nothing to lift; blue: the start and the phone's first screen"),
           fill="#141414", font=font(18, True))
im.save(OUT, optimize=True)
print(OUT, im.size)
