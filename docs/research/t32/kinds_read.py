# TOR-T32 chat 10 scratch (TOR-T32-Q18): what the lighter models save at each spot of kinds_played.mjs's output.
# Each thing primitive drawn (triangles and vertices an instance) is matched to its row of simplify_probe.mjs's output
# (the same triangles and vertices in farm_kinds.glb); its saving an instance at a half and at a quarter is the original's
# triangles less the simplified copy's (a 2% error cap, Permissive), times the instances drawn.
# From the project root: python docs/research/t32/kinds_read.py docs/research/t32/kinds_played_low.json docs/research/t32/simplify_permissive.json [--need 520000]
import json, sys
spots = json.load(open(sys.argv[1], encoding='utf-8'))
simp = json.load(open(sys.argv[2], encoding='utf-8'))
need = int(sys.argv[sys.argv.index('--need') + 1]) if '--need' in sys.argv else 520000
by = {}
for r in simp:
    run = {(x['maxErr'], x['target']): x['tris'] for x in r['runs']}
    by[(r['tris'], r['verts'])] = (r['name'], run[(0.02, 0.5)], run[(0.02, 0.25)])
for s in spots:
    hook_off = abs(s['hookTris'] - s['triangles']) / s['triangles']
    print(f"\nL{s['level']} ({s['x']}, {s['z']}) step {s['step']} lifted {s['lifted']}/{s['things']}: renderer {s['triangles']:,}, hook {s['hookTris']:,} ({100 * hook_off:.2f}% off)")
    half = quarter = 0
    rows = []
    for k, v in s['rows'].items():
        if not k.startswith('thing') or not v['n']:
            continue
        key = (round(v['per']), v['v'])
        if key not in by:
            continue
        name, h, q = by[key]
        sh, sq = v['n'] * (v['per'] - h), v['n'] * (v['per'] - q)
        half += sh; quarter += sq
        rows.append((name, v['n'], round(v['per']), round(v['tri']), round(sh), round(sq)))
    for name, n, per, tri, sh, sq in sorted(rows, key=lambda r: -r[3]):
        print(f"  {name:32s} {n:3d} x {per:6,} = {tri:8,}  saves {sh:7,} at a half, {sq:7,} at a quarter")
    over = s['triangles'] - need
    print(f"  total saved: {round(half):,} at a half -> {s['triangles'] - round(half):,}; {round(quarter):,} at a quarter -> {s['triangles'] - round(quarter):,};"
          f" needed for {need:,}: {max(0, over):,}")
