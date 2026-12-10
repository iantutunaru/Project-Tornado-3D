"""A made-up town for the map measures' self-check (self_check.py runs it; TOR-T17): python -I synth_town.py <SX> <SY> <out.json>.
A made-up town: north-south streets every SX m, east-west every SY m, crossing nodes shared; one block of
buildings along the north side of 'Main Street' (y=0) from x=0 to 100, 8 to 20 m off its centreline."""
import json, sys
SX, SY, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
xs = [i * SX for i in range(-4, 5)]; ys = [j * SY for j in range(-4, 5)]
nid = lambda i, j: 1000 + (i + 10) * 100 + (j + 10)
roads = []
for i, x in enumerate(xs):
    roads.append({"id": i, "hw": "residential", "name": f"NS {i}", "pts": [[x, y] for y in ys], "nodes": [nid(i, j) for j in range(len(ys))]})
for j, y in enumerate(ys):
    roads.append({"id": 100 + j, "hw": "residential", "name": "Main Street" if y == 0 else f"EW {j}", "pts": [[x, y] for x in xs], "nodes": [nid(i, j) for i in range(len(xs))]})
b = [{"id": 1, "b": "yes", "shop": "", "amenity": "", "name": "", "pts": [[0, 8], [100, 8], [100, 20], [0, 20], [0, 8]]}]
json.dump({"name": "Synth", "lat": 0, "lon": 0, "half": 600, "roads": roads, "buildings": b, "landuse": []}, open(out, "w"))
