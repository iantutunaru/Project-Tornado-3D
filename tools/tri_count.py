"""Triangles and size (x, y, z in metres, z up) of FBX models, first level of detail only, in headless Blender
(TOR-T12 chat 9). Reads only. Run:
  blender -b --factory-startup --python tools/tri_count.py -- out.json a.fbx b.fbx ...
A file that does not import gets a row with "error" instead of "tris". Shown on SM_Generic_Tree_01 (598) and
SM_Prop_Pumpkin_01 (280), the counts in art/synty-converted/farm_kinds.json, and on a missing file (an error row)."""
import bpy, sys, os, json, re
args = sys.argv[sys.argv.index('--') + 1:]
out, files = args[0], args[1:]
rows = []
for path in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        bpy.ops.import_scene.fbx(filepath=path)
    except Exception as e:
        rows.append({'model': os.path.basename(path), 'error': str(e)[:80]}); continue
    tris = 0; lo = [1e9] * 3; hi = [-1e9] * 3
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or re.search(r'LOD[1-9]', o.name): continue
        me = o.data; me.calc_loop_triangles(); tris += len(me.loop_triangles)
        for v in me.vertices:
            w = o.matrix_world @ v.co
            for k in range(3): lo[k] = min(lo[k], w[k]); hi[k] = max(hi[k], w[k])
    rows.append({'model': os.path.basename(path)[:-4], 'tris': tris, 'size': [round(hi[k] - lo[k], 2) for k in range(3)]})
json.dump(rows, open(out, 'w'), indent=0)
