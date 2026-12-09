"""Synty's demo scene: how many trees, hedge rows, grass patches, flowers, pebbles, fence pieces and yard props stand
within 12 and 25 m of a building, a 100 m2 (TOR-T12 chat 9). Usage: near_buildings.py instances.json (from
parse_scene.py). The area is counted on a 1 m grid. Its grass and flowers together (1.6) and its fences and hedge
rows together (1.0) match chat 8's separate count at 12 m (1.7 tufts, 1.0 fence piece)."""
import json, sys, math, re, collections
d = json.load(open(sys.argv[1], encoding='utf-8'))
B = [(i['x'], i['z']) for i in d if i['group'].startswith('Buildings') and i['prefab'].startswith('SM_Bld_')]
print(len(B), 'buildings')
def near(i, r):
    return any(math.hypot(i['x'] - x, i['z'] - z) <= r for x, z in B)
# area within r of any building, by sampling a 1 m grid
def area(r):
    xs = [b[0] for b in B]; zs = [b[1] for b in B]
    n = 0
    for x in range(int(min(xs) - r), int(max(xs) + r) + 1):
        for z in range(int(min(zs) - r), int(max(zs) + r) + 1):
            if any((x - bx) ** 2 + (z - bz) ** 2 <= r * r for bx, bz in B): n += 1
    return n
groups = {
 'tree': lambda p: p.startswith(('SM_Env_Tree', 'SM_Generic_Tree')) and 'Stump' not in p,
 'hedge row': lambda p: 'Bush_Round_Row' in p,
 'grass patch': lambda p: p.startswith('SM_Generic_Grass'),
 'flowers': lambda p: p.startswith('SM_Env_Flowers'),
 'pebbles': lambda p: 'Pebbles' in p,
 'fence': lambda p: 'Fence' in p,
 'hay/barrel/crate/sack': lambda p: re.search('Hay|Barrel|Crate|Sack|Box|Pallet', p) is not None,
}
for r in (12, 25):
    a = area(r)
    print(f'within {r} m of a building: area {a} m2 (1 m grid)')
    for name, f in groups.items():
        n = sum(1 for i in d if f(i['prefab']) and near(i, r))
        tot = sum(1 for i in d if f(i['prefab']))
        print(f'  {name}: {n} of {tot} in the scene, {100 * n / a:.2f} a 100 m2')
