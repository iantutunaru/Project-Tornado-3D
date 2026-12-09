"""List a .unitypackage (a tar.gz of GUID folders, each with `pathname` and `asset`) and write the GUID-to-path map,
plus the `asset` of every .unity scene, into an output folder. Reads only; nothing from the package is run."""
import json
import os
import sys
import tarfile
import time

pkg, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
t0 = time.time()
paths: dict[str, str] = {}
assets: dict[str, bytes] = {}
with tarfile.open(pkg, 'r:gz') as tf:
    for m in tf:
        parts = m.name.strip('./').split('/')
        if len(parts) != 2 or not m.isfile():
            continue
        g, leaf = parts
        if leaf == 'pathname':
            paths[g] = tf.extractfile(m).read().decode('utf-8').splitlines()[0]
        elif leaf == 'asset' and m.size < 30_000_000:
            data = tf.extractfile(m).read()
            if data[:5] == b'%YAML':
                assets[g] = data
with open(os.path.join(out, 'guid_paths.json'), 'w', encoding='utf-8') as f:
    json.dump(paths, f, indent=0)
# Each prefab's root transform: the Transform whose m_Father is 0 (its fileID is the modification target to read).
import re
roots = {}
for g, p in paths.items():
    if p.endswith('.prefab') and g in assets:
        text = assets[g].decode('utf-8', 'replace')
        for m in re.finditer(r'^--- !u!4 &(-?\d+)\n(.*?)(?=^--- )', text + '\n--- ', flags=re.M | re.S):
            if re.search(r'm_Father: \{fileID: 0\}', m.group(2)):
                roots[g] = m.group(1)
                break
with open(os.path.join(out, 'prefab_roots.json'), 'w', encoding='utf-8') as f:
    json.dump(roots, f, indent=0)
print(len(roots), 'prefab roots')
scenes = 0
for g, p in paths.items():
    if p.endswith('.unity') and g in assets:
        name = os.path.basename(p)
        with open(os.path.join(out, name), 'wb') as f:
            f.write(assets[g])
        scenes += 1
        print('scene', g, p, len(assets[g]))
print(len(paths), 'assets,', scenes, 'scenes,', round(time.time() - t0, 1), 's')
