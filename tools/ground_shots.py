"""Shots of Synty ground pieces for a contact sheet: each FBX imported, its slots given the albedo its pack's material
list names (first Albedo line, found anywhere under the pack's folder), rendered by Workbench from 50 degrees above,
orthographic, with a 1.7 m red post at a corner for scale. Reads Synty files only; writes PNGs to the out folder.
Run: blender -b --factory-startup --python tools/ground_shots.py -- tools/ground_shots.json outdir
(a job may name its atlas as "tex": the City and Mini City lists name files their packs hold under other names).
A slot with no texture found prints NO TEX and renders untextured (seen on the first run, before the lookup by slot
order). Sheet: art/sheets/TOR-T12-ground-pieces.png (TOR-T12 chat 12)."""
import bpy, sys, os, json, math, re
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
jobs = json.load(open(args[0], encoding='utf-8'))
outdir = args[1]
ROOT = r"E:\GameDev Assets\Models\FBX\POLYGON"
lists, files = {}, {}


def mat_list(pack):
    if pack in lists:
        return lists[pack]
    meshes, cur, slot = {}, None, None
    pdir = os.path.join(ROOT, pack)
    paths = [os.path.join(dp, f) for dp, _, fs in os.walk(pdir) for f in fs if f.startswith('MaterialList') and f.endswith('.txt')]
    slot_tex = {}
    for p in paths:
        for raw in open(p, encoding='utf-8', errors='replace'):
            line = raw.strip()
            if line.startswith('Mesh Name:'):
                cur = line.split(':', 1)[1].strip(); meshes.setdefault(cur, [])
            elif line.startswith('Slot:'):
                slot = line.split(':', 1)[1].strip(); meshes[cur].append(slot)
            elif line.startswith('Albedo:') and slot and slot not in slot_tex:
                slot_tex[slot] = line.split(':', 1)[1].strip().split(' (')[0]
    idx = {}
    for dp, _, fs in os.walk(pdir):
        for f in fs:
            idx.setdefault(f.lower(), os.path.join(dp, f))
    lists[pack] = (meshes, slot_tex, idx)
    return lists[pack]


def find_fbx(pack, model):
    for dp, _, fs in os.walk(os.path.join(ROOT, pack)):
        for f in fs:
            if f.lower() == model.lower() + '.fbx':
                return os.path.join(dp, f)
    raise SystemExit('missing ' + model)


sc = bpy.context.scene
sc.render.engine = 'BLENDER_WORKBENCH'
sc.display.shading.light = 'STUDIO'
sc.display.shading.color_type = 'TEXTURE'
sc.render.resolution_x = sc.render.resolution_y = 420
sc.render.film_transparent = False
sc.world = bpy.data.worlds.new('w') if not sc.world else sc.world
sc.display.shading.background_type = 'VIEWPORT' if hasattr(sc.display.shading, 'background_type') else None

for job in jobs:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    pack, model = job['pack'], job['model']
    bpy.ops.import_scene.fbx(filepath=find_fbx(pack, model))
    meshes, slot_tex, idx = mat_list(pack)
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH':
            continue
        if re.search(r'LOD[1-9]', o.name):
            bpy.data.objects.remove(o, do_unlink=True); continue
        for i, slot in enumerate(o.material_slots):
            slots = meshes.get(model) or meshes.get(re.sub(r'\.\d+$', '', o.name)) or []
            name = slots[i] if i < len(slots) else (slots[0] if slots else '')
            tex = job.get('tex') or slot_tex.get(name)
            m = bpy.data.materials.new(model + str(i)); m.use_nodes = True
            bsdf = m.node_tree.nodes['Principled BSDF']
            path = os.path.abspath(tex) if tex and os.path.exists(tex) else idx.get((tex or '').lower())
            if path:
                im = m.node_tree.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path)
                m.node_tree.links.new(im.outputs[0], bsdf.inputs[0]); m.node_tree.nodes.active = im
            else:
                print('NO TEX', model, name, tex)
            slot.material = m
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    size = hi - lo
    if max(size.x, size.y) < 0.5:
        for o in bpy.context.scene.objects:
            if o.parent is None:
                o.scale = o.scale * 100; o.location = o.location * 100
        bpy.context.view_layer.update()
        lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
        for o in bpy.context.scene.objects:
            if o.type == 'MESH':
                for c in o.bound_box:
                    w = o.matrix_world @ Vector(c)
                    lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
        size = hi - lo
    centre = (lo + hi) / 2
    bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=1.7, location=(lo.x - 0.4, lo.y - 0.4, lo.z + 0.85))
    post = bpy.context.object
    pm = bpy.data.materials.new('post'); pm.diffuse_color = (0.9, 0.1, 0.1, 1); post.data.materials.append(pm)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'
    cam.ortho_scale = max(size.x, size.y) * 1.35 + 1.5
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    tilt = math.radians(40)
    d = 60
    co.location = centre + Vector((0, -d * math.sin(tilt), d * math.cos(tilt)))
    co.rotation_euler = (tilt, 0, 0)
    sc.render.filepath = os.path.join(outdir, job['out'])
    bpy.ops.render.render(write_still=True)
    print('SHOT', job['out'], [round(v, 2) for v in size])
