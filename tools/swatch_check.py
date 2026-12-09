"""Is each face of a Synty piece one flat colour? For every triangle, its UV extent in atlas pixels; a face is flat
when it spans at most 4 px (inside one swatch), so moving its UVs to another swatch recolours it whole (TOR-T12-Q59).
Prints per model: faces, share flat, distinct centre colours, the largest extent. Shown on the Farm gravel road piece
(0% flat, faces up to 98 px, its stripes) against SM_Env_Dirt_01 (100%, 0 px). A first version compared colours
sampled at the corners and passed a random-noise atlas (the corners share one point), so it was dropped (chat 12).
Run: blender -b --factory-startup --python tools/swatch_check.py -- out.json atlas.png a.fbx [atlas2.png b.fbx ...]"""
import bpy, sys, json, os
args = sys.argv[sys.argv.index('--') + 1:]
out, pairs = args[0], list(zip(args[1::2], args[2::2]))
TOL = 12
rows = []
cache = {}
for atlas, path in pairs:
    if atlas not in cache:
        im = bpy.data.images.load(atlas)
        w, h = im.size
        px = list(im.pixels)
        cache[atlas] = (w, h, px)
    w, h, px = cache[atlas]

    def col(u, v):
        x = min(w - 1, max(0, int((u % 1.0) * w))); y = min(h - 1, max(0, int((v % 1.0) * h)))
        i = (y * w + x) * 4
        return tuple(int(px[i + k] * 255) for k in range(3))
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.import_scene.fbx(filepath=path)
    faces = flat = 0
    centres = set(); big = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or ('LOD' in o.name and not o.name.endswith('LOD0') and 'LOD0' not in o.name and o.name[-4:-1] == 'LOD'):
            continue
        me = o.data; me.calc_loop_triangles(); uv = me.uv_layers[0].data
        for t in me.loop_triangles:
            cs = [uv[l].uv for l in t.loops]
            cu = sum(c[0] for c in cs) / 3; cv = sum(c[1] for c in cs) / 3
            samples = [col(c[0], c[1]) for c in cs] + [col(cu, cv)]
            # pull corners 20% toward the centre: a corner on a swatch's edge is not a second colour
            samples = [col(c[0] * 0.8 + cu * 0.2, c[1] * 0.8 + cv * 0.2) for c in cs] + [col(cu, cv)]
            ext = max((max(c[0] for c in cs) - min(c[0] for c in cs)) * w, (max(c[1] for c in cs) - min(c[1] for c in cs)) * h)
            faces += 1; flat += ext <= 4.0
            big.append(ext)
            centres.add(tuple(v // 8 for v in samples[-1]))
    rows.append({'model': os.path.basename(path)[:-4], 'faces': faces, 'flat': round(flat / max(1, faces), 3), 'colours': len(centres), 'max_px': round(max(big), 1)})
json.dump(rows, open(out, 'w'), indent=0)
