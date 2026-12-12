# TOR-T32 chat 6 scratch: share5.json per group, things matched to farm_kinds.json by triangles per instance.
import json, sys, re, collections
d = json.load(open(sys.argv[1]))
kinds = json.load(open('art/synty-converted/farm_kinds.json'))['models']
by_tris = collections.defaultdict(list)
for m in kinds: by_tris[m['tris']].append(f"{m.get('kind', m['role'])}:{m['model']}")
TREES = re.compile(r'TreeCrown|Tree_')
def group(k):
    if k.startswith('farmer'): return 'farmers'
    if k.startswith('scenery '):
        m = k[8:]
        if TREES.search(m): return 'trees'
        if m in ('hedge',): return 'hedges'
        if m in ('corn',): return 'corn'
        if m == 'stonewall': return 'wall'
        if 'Bush' in m or 'Grass' in m or 'Wildflower' in m: return 'low plants'
        return 'other scenery'
    if k.startswith('thing'): return 'things'
    if k.startswith('shader cast'): return 'moving shadows'
    return 'other'
for s in d:
    g = collections.Counter(); gv = collections.Counter(); things = []
    for k, v in s['rows'].items():
        g[group(k)] += v['tri']; gv[group(k)] += v['vtx']
        if k.startswith('thing') and v['n']:
            per = round(v['tri'] / v['n']); things.append((v['tri'], v['n'], per, by_tris.get(per, ['?'])[:2]))
    tot = sum(g.values())
    print(f"\n{s['name']} L{s['level']} ({s['x']},{s['z']}) renderer {s['triangles']:,} hook {round(tot):,}")
    for k, v in g.most_common(): print(f"  {k:15s} {v:9,.0f} {100*v/tot:5.1f}%  vtx {gv[k]:9,}")
    for t in sorted(things, reverse=True)[:8]: print(f"    thing {t[0]:8,.0f} = {t[1]:4d} x {t[2]:6d}  {t[3]}")
