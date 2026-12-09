"""The distinct UV points (to 1/512) each model's faces use, with the atlas colour there and the face count: where a
swatch sits in an atlas, for recolouring by UV (TOR-T12-Q59, chat 12's swatch list in the ticket's hand-over).
Run: blender -b --factory-startup --python tools/uv_points.py -- out.json atlas.png a.fbx b.fbx ..."""
import bpy, sys, json, os
args = sys.argv[sys.argv.index('--') + 1:]
out, atlas, files = args[0], args[1], args[2:]
im = bpy.data.images.load(atlas); w, h = im.size; px = list(im.pixels)
def col(u, v):
    x = min(w - 1, max(0, int((u % 1.0) * w))); y = min(h - 1, max(0, int((v % 1.0) * h)))
    i = (y * w + x) * 4
    return [int(px[i + k] * 255) for k in range(3)]
rows = {}
for path in files:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.import_scene.fbx(filepath=path)
    pts = {}
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or 'LOD1' in o.name or 'LOD2' in o.name or 'LOD3' in o.name:
            continue
        me = o.data; me.calc_loop_triangles(); uv = me.uv_layers[0].data
        for t in me.loop_triangles:
            cs = [uv[l].uv for l in t.loops]
            u = sum(c[0] for c in cs) / 3; v = sum(c[1] for c in cs) / 3
            k = (round(u * 512) / 512, round(v * 512) / 512)
            pts[k] = pts.get(k, 0) + 1
    rows[os.path.basename(path)[:-4]] = sorted(([k[0], k[1], n, col(*k)] for k, n in pts.items()), key=lambda r: -r[2])[:8]
json.dump(rows, open(out, 'w'), indent=0)
