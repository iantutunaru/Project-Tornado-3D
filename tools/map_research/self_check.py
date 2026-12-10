"""The map measures' self-check (TOR-T17's read of the diff): made-up towns from synth_town.py, run through
street_spacing.py, frontage.py and osm_measure.py, each answer compared with what the town was built to give.
Exit 1 on a miss. Run: python -I self_check.py [scripts_folder]   (default: this folder; the old scripts, checked
out to a scratch folder, must fail it)
Cases: the grid's spacings and runs; a street split into two ways between crossings (runs walked on across way
ends); roads and land use reaching past the square (clipped back to it, a hole taken out); a long building whose
first corner lies far from the street (still counted); the frontage's last bin (none past <to>)."""
import json, os, re, subprocess, sys, tempfile

D = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
SYNTH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "synth_town.py")
T = tempfile.mkdtemp(prefix="map_check_")
misses = []


def run(script, *args):
    p = subprocess.run([sys.executable, "-I", os.path.join(D, script), *map(str, args)], capture_output=True,
                       text=True, encoding="utf-8", timeout=120, cwd=T)
    if p.returncode:
        misses.append(f"{script} {args} exited {p.returncode}: {p.stderr.strip()[-300:]}")
    return p.stdout


def town(sx, sy, name, change=None):
    path = os.path.join(T, name)
    subprocess.run([sys.executable, "-I", SYNTH, str(sx), str(sy), path], check=True, timeout=60)
    if change:
        with open(path, encoding="utf-8") as f:
            P = json.load(f)
        change(P)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(P, f)
    return path


def expect(what, got, want):
    print(f"{'ok  ' if got == want else 'MISS'} {what}: {got!r}" + ("" if got == want else f", want {want!r}"))
    if got != want:
        misses.append(what)


def medians(out, label):
    m = re.search(re.escape(label) + r".*?n=(\d+).*? med (\d+)", out)
    return (int(m.group(1)), int(m.group(2))) if m else None


def bins(out):
    return [(int(a), int(p)) for a, p in re.findall(r"^\s*(-?\d+) to\s+-?\d+:\s+(\d+)%", out, re.M)]


# 1. The grid: north-south streets every 100 m, east-west every 80 m; 9 by 9 streets, 8 runs each, less the 4 at
# the corners, where two road ends meet and the run turns the corner.
base = town(100, 80, "base.json")
out = run("street_spacing.py", base, 1000)
expect("parallel spacing, north-south", medians(out, "north-south streets"), (8, 100))
expect("parallel spacing, east-west", medians(out, "east-west streets"), (8, 80))
expect("runs along north-south streets", medians(out, "along ns streets"), (68, 80))
expect("runs along east-west streets", medians(out, "along ew streets"), (68, 100))
expect("frontage of the one block, bins -100 to 200", bins(run("frontage.py", base, "main street", "x", 100, 12, -100, 200)),
       [(-100, 0), (0, 50), (100, 0)])


# 2. Each north-south street split into two ways at a node between two crossings.
def split(P):
    out = []
    for r in P["roads"]:
        if r["name"].startswith("NS"):
            mid = [(r["pts"][3][0] + r["pts"][4][0]) / 2, (r["pts"][3][1] + r["pts"][4][1]) / 2]
            pts, nodes = r["pts"][:4] + [mid], r["nodes"][:4] + [r["id"] + 5000]
            out.append(dict(r, pts=pts, nodes=nodes))
            out.append(dict(r, id=r["id"] + 50, pts=[mid] + r["pts"][4:], nodes=[r["id"] + 5000] + r["nodes"][4:]))
        else:
            out.append(r)
    P["roads"] = out
out = run("street_spacing.py", town(100, 80, "split.json", split), 1000)
expect("runs along north-south streets, ways split between crossings", medians(out, "along ns streets"), (68, 80))


# 3. Roads, land use and a building reaching past a 500 m square; a hole in the land use.
def past(P):
    P["half"] = 250
    P["landuse"] = [{"id": 1, "lu": "forest", "nat": "", "pts": [[-500, -500], [500, -500], [500, 500], [-500, 500], [-500, -500]],
                     "holes": [[[-50, -150], [50, -150], [50, -50], [-50, -50]]]}]
    P["buildings"].append({"id": 2, "b": "yes", "shop": "", "amenity": "", "name": "",
                           "pts": [[-300, -8], [100, -8], [100, -20], [-300, -20], [-300, -8]]})
P = town(100, 80, "past.json", past)
out = run("osm_measure.py", P, 100, "main street", os.path.join(T, "past_"))
km = [float(x) for x in re.findall(r"roads ([\d.]+) km", out)]
# inside the square: north-south streets at -200 to 200 (5 x 500 m), east-west at -240 to 240 (7 x 500 m)
expect("road km inside the square, core and outside, within 0.1", abs(sum(km) - 6.0) <= 0.1, True)
blk = re.search(r"core: n=(\d+).*\| outside: (?:n=(\d+)|none)", out)
# crossings x in -200..200, y in -240..240: 4 x 7 runs along east-west streets, 5 x 6 along north-south ones
expect("runs with both ends in the square", blk and int(blk.group(1)) + int(blk.group(2) or 0), 4 * 7 + 5 * 6)
lu = re.search(r"land use mapped[^:]*: (\{.*\})", out)
expect("forest inside the square less its hole, km2", lu and lu.group(1), "{'forest': 0.24}")
expect("frontage of a long building on the south side, bins -100 to 200",
       bins(run("frontage.py", P, "main street", "x", 100, 12, -100, 200)), [(-100, 50), (0, 100), (100, 0)])

print(f"{len(misses)} missed" + (": " + "; ".join(misses) if misses else ""))
sys.exit(1 if misses else 0)
