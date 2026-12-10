"""Reads one state's OSM extract round a place and writes its roads, buildings and land use in local metres (x east,
y north from the place's centre) to JSON. Run: python -I osm_read.py <file.pbf> <name> <lat> <lon> <half_m> <out.json>"""
import json, math, sys, time
import osmium

pbf, name, lat0, lon0, half, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
KX = 111320 * math.cos(math.radians(lat0))
KY = 110574
dlat, dlon = half / KY, half / KX
S, N, W, E = lat0 - dlat, lat0 + dlat, lon0 - dlon, lon0 + dlon

def xy(lat, lon):
    return round((lon - lon0) * KX, 1), round((lat - lat0) * KY, 1)

roads, buildings, landuse = [], [], []
t0 = time.time()
fp = (osmium.FileProcessor(pbf)
      .with_locations()
      .with_filter(osmium.filter.KeyFilter("highway", "building", "landuse", "natural", "amenity", "shop"))
      .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)))
n = 0
for w in fp:
    n += 1
    try:
        pts = [(nd.lat, nd.lon) for nd in w.nodes]
    except osmium.InvalidLocationError:
        continue
    if not pts:
        continue
    if not any(S <= a <= N and W <= b <= E for a, b in pts):
        continue
    g = [xy(a, b) for a, b in pts]
    tags = {t.k: t.v for t in w.tags}
    if "highway" in tags:
        roads.append({"id": w.id, "hw": tags["highway"], "name": tags.get("name", ""), "pts": g,
                      "nodes": [nd.ref for nd in w.nodes]})
    if "building" in tags and w.is_closed():
        buildings.append({"id": w.id, "b": tags["building"], "shop": tags.get("shop", ""), "amenity": tags.get("amenity", ""),
                          "name": tags.get("name", ""), "pts": g})
    elif w.is_closed() and ("landuse" in tags or "natural" in tags):
        landuse.append({"id": w.id, "lu": tags.get("landuse", ""), "nat": tags.get("natural", ""), "pts": g})
json.dump({"name": name, "lat": lat0, "lon": lon0, "half": half, "roads": roads, "buildings": buildings, "landuse": landuse},
          open(out, "w"))
print(f"{name}: {len(roads)} road ways, {len(buildings)} buildings, {len(landuse)} land use; {n} ways read in {time.time()-t0:.0f} s")
