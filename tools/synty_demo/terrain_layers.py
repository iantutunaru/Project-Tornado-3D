"""Read every .terrainlayer in a .unitypackage: its diffuse texture's path and its tile size (metres a repeat).
Reads only."""
import re
import sys
import tarfile

pkg = sys.argv[1]
paths, assets = {}, {}
with tarfile.open(pkg, 'r:gz') as tf:
    for m in tf:
        parts = m.name.strip('./').split('/')
        if len(parts) != 2 or not m.isfile():
            continue
        g, leaf = parts
        if leaf == 'pathname':
            paths[g] = tf.extractfile(m).read().decode('utf-8').splitlines()[0]
        elif leaf == 'asset' and m.size < 200_000:
            data = tf.extractfile(m).read()
            if b'TerrainLayer:' in data[:400]:
                assets[g] = data.decode('utf-8', 'replace')
rows = []
for g, text in assets.items():
    tex = re.search(r'm_DiffuseTexture: \{fileID: \d+, guid: ([0-9a-f]+)', text)
    tile = re.search(r'm_TileSize: \{x: ([\d.]+), y: ([\d.]+)\}', text)
    rows.append((paths.get(g, g).rsplit('/', 1)[-1], paths.get(tex.group(1), '?').rsplit('/', 1)[-1] if tex else '-',
                 tile.groups() if tile else '-'))
for r in sorted(rows):
    print(*r, sep=' | ')
print(len(rows), 'terrain layers')
