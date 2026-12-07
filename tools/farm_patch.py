"""Build the TOR-T01 test patch from the Synty POLYGON Farm pack and export it as one GLB.

Run with plain Python; it starts Blender headless on itself:

    python tools/farm_patch.py --pack "<...>/POLYGON_Farm_SourceFiles_v6" --out art/synty-converted/farm_patch.glb

Options: --blender <blender.exe> (default: BLENDER env, then the Blender 4.5 install path), --seed <int> (default 7).

What it does, in Blender: imports each listed FBX once, joins its parts into one mesh, applies the pack's
0.01 scale and 90-degree turn, gives every material slot its material from the pack's material list
(MaterialList_PolygonFarm.txt; the FBX files' own texture paths point to files that do not exist), then lays out
an 80 x 80 m farm patch from a fixed seed: ground, a road, buildings, vehicles, fields, fences, an orchard and a few
hundred small props. Every placed copy shares its model's mesh (glTF nodes reuse one mesh). Each node carries
glTF extras: role ("static" or "prop") and radius (m), so a page knows what the tornado may lift.

Fails, with an error and no GLB written, when a model, a material-list entry or a texture is missing. The GLB is
written to <out>.tmp and renamed only after the export succeeded. Prints the counts and the file size as one
line starting "COUNTS ".

Synty files are bought assets: the GLB goes to a git-ignored folder, never into git (AGENTS.md, Safety).
"""
import json
import math
import os
import random
import re
import subprocess
import sys

DEFAULT_BLENDER = r"E:\Program Files\Blender Foundation\Blender 4.5\blender.exe"

# Material-list slot -> how the material is made. Textures are file names in the pack's Textures folder.
SLOTS = {
    "PolygonFarm_01_A": {"tex": "PolygonFarm_Texture_01_A.png"},
    "Leaf_01": {"tex": "Leaves_Diff.tga", "clip": True},
    "Fence_01": {"tex": "Fence_Alpha.tga", "clip": True},
    "Signs_01": {"tex": "PolygonFarm_Signs.png"},
    "PolygonFarm_01_Glass": {"color": (0.55, 0.72, 0.85, 0.45)},
    "PolygonFarm_01_Plastic": {"color": (0.85, 0.85, 0.82, 1.0)},
    "PolygonFarm_01_Water": {"color": (0.25, 0.45, 0.6, 0.8)},
}

HALF = 40.0  # the patch spans -HALF..HALF on X and Y (Blender Z is up)

BUILDINGS = [  # name, x, y, rotation (degrees)
    ("SM_Bld_Barn_01", -22, 20, 0),
    ("SM_Bld_Farmhouse_01", 20, 24, 180),
    ("SM_Bld_Silo_01", -33, 31, 0),
    ("SM_Bld_Garage_01", 6, 30, 180),
    ("SM_Bld_Greenhouse_01", 29, -29, 90),
]
VEHICLES = [("SM_Veh_Tractor_01", -12, 12, 30), ("SM_Veh_TractorOld_01", 12, 14, -60)]
TREES = ["SM_Env_Tree_Apple_01", "SM_Env_Tree_Orange_01", "SM_Env_Tree_Pear_01", "SM_Env_Tree_Plum_01",
         "SM_Env_Tree_Peach_01", "SM_Env_Tree_Cherry_01"]
EDGE_TREES = ["SM_Generic_Tree_01", "SM_Generic_Tree_02", "SM_Generic_Tree_03", "SM_Env_Tree_Large_01"]
PROPS = [  # the things a tornado swallows, small to big
    "SM_Prop_Pumpkin_01_S", "SM_Prop_Pumpkin_01_M", "SM_Prop_Pumpkin_01_L", "SM_Prop_Cabbage_01_M",
    "SM_Prop_Lettuce_01_M", "SM_Prop_Tool_Bucket_01", "SM_Prop_GasCan_01", "SM_Prop_Can_01",
    "SM_Prop_GrainBag_01", "SM_Prop_Crate_01", "SM_Prop_Box_Apple_01", "SM_Prop_Box_Carrot_01",
    "SM_Prop_Barrel_01", "SM_Prop_Barrel_02", "SM_Prop_Tyre_01", "SM_Prop_Chair_01", "SM_Prop_Bench_01",
    "SM_Prop_Table_01", "SM_Prop_Wheelbarrow_01", "SM_Prop_Hay_Bale_Square_01", "SM_Prop_Hay_Bale_Round_01",
    "SM_Prop_Beehive_01", "SM_Prop_Scarecrow_01", "SM_Prop_Trough_01", "SM_Prop_Wood_Stack_01",
    "SM_Prop_PalletCrate_01", "SM_Prop_Chicken_Coop_01", "SM_Prop_Rusted_Drum_01",
]
FENCE = "SM_Prop_Fence_Wood_01"
GROUND = "SM_Generic_Ground_Flat_01"
ROAD = "SM_Env_Road_Dirt_Straight_01"
FIELD = "SM_Env_Vege_Rows_01"
FIELDS = [(10, -8, 4, 3), (-30, -8, 3, 3)]  # x, y of the first corner, columns, rows of vege-row tiles
PROP_COUNT = 320


def parse_args(argv):
    args = {"--seed": "7", "--blender": os.environ.get("BLENDER", DEFAULT_BLENDER)}
    i = 0
    while i < len(argv):
        if argv[i] in ("--pack", "--out", "--seed", "--blender"):
            args[argv[i]] = argv[i + 1]
            i += 2
        else:
            raise SystemExit(f"farm_patch: unknown argument {argv[i]}")
    for key in ("--pack", "--out"):
        if key not in args:
            raise SystemExit(f"farm_patch: {key} is required")
    return args


def launch_blender(argv):
    args = parse_args(argv)
    blender = args["--blender"]
    if not os.path.isfile(blender):
        raise SystemExit(f"farm_patch: Blender not found at {blender} (set BLENDER or --blender)")
    cmd = [blender, "-b", "--factory-startup", "--python-exit-code", "1", "--python", os.path.abspath(__file__),
           "--"] + argv
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
    lines = (proc.stdout + proc.stderr).splitlines()
    for line in lines:
        if line.startswith(("COUNTS ", "farm_patch:")) or "Error" in line:
            print(line)
    if proc.returncode != 0:
        tail = "\n".join(lines[-15:])
        raise SystemExit(f"farm_patch: Blender exited with {proc.returncode}\n{tail}")
    out = os.path.abspath(args["--out"])
    if not os.path.isfile(out):
        raise SystemExit("farm_patch: Blender finished but wrote no GLB")


def parse_material_list(path):
    meshes = {}
    current = None
    with open(path, encoding="utf-8", errors="replace") as f:
        for raw in f:
            line = raw.strip()
            if line.startswith("Mesh Name:"):
                current = line.split(":", 1)[1].strip()
                meshes.setdefault(current, [])
                current_list = meshes[current]
                fresh = len(current_list) == 0
            elif line.startswith("Slot:") and current is not None and fresh:
                current_list.append(line.split(":", 1)[1].strip())
    return meshes


def run_in_blender(argv):
    import bpy

    args = parse_args(argv)
    pack = args["--pack"]
    out = os.path.abspath(args["--out"])
    rng = random.Random(int(args["--seed"]))
    fbx_dir = os.path.join(pack, "FBX")
    tex_dir = os.path.join(pack, "Textures")
    mat_list = os.path.join(pack, "MaterialList_PolygonFarm.txt")
    for p in (fbx_dir, tex_dir, mat_list):
        if not os.path.exists(p):
            raise SystemExit(f"farm_patch: missing {p}")
    slots_of = parse_material_list(mat_list)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # Materials, made once per slot actually used. A missing texture fails here, before any export.
    materials = {}

    def material(slot):
        if slot in materials:
            return materials[slot]
        spec = SLOTS.get(slot)
        if spec is None:
            raise SystemExit(f"farm_patch: no material rule for slot {slot}")
        mat = bpy.data.materials.new(slot)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = 0.9
        if "tex" in spec:
            path = os.path.join(tex_dir, spec["tex"])
            if not os.path.isfile(path):
                raise SystemExit(f"farm_patch: texture missing: {path}")
            img = bpy.data.images.load(path, check_existing=True)
            node = mat.node_tree.nodes.new("ShaderNodeTexImage")
            node.image = img
            mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            if spec.get("clip"):
                mat.node_tree.links.new(node.outputs["Alpha"], bsdf.inputs["Alpha"])
                mat.blend_method = "CLIP"
        else:
            r, g, b, a = spec["color"]
            bsdf.inputs["Base Color"].default_value = (r, g, b, 1.0)
            if a < 1.0:
                bsdf.inputs["Alpha"].default_value = a
                mat.blend_method = "BLEND"
        materials[slot] = mat
        return mat

    library = {}

    def model(name):
        """Import one FBX once; return one joined mesh object with transforms applied, out of the scene."""
        if name in library:
            return library[name]
        path = os.path.join(fbx_dir, name + ".fbx")
        if not os.path.isfile(path):
            raise SystemExit(f"farm_patch: model missing: {path}")
        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=path)
        new = [o for o in bpy.data.objects if o not in before]
        meshes = [o for o in new if o.type == "MESH"]
        if not meshes:
            raise SystemExit(f"farm_patch: no mesh in {path}")
        for o in meshes:
            key = re.sub(r"\.\d{3}$", "", o.name)
            slots = slots_of.get(key)
            if slots is None:
                raise SystemExit(f"farm_patch: {key} (from {name}) is not in the material list")
            if len(slots) != len(o.material_slots):
                raise SystemExit(f"farm_patch: {key} has {len(o.material_slots)} slots, list has {len(slots)}")
            for i, slot in enumerate(slots):
                o.material_slots[i].material = material(slot)
        for o in meshes:
            mw = o.matrix_world.copy()
            o.parent = None
            o.matrix_world = mw
        for o in new:
            if o.type != "MESH":
                bpy.data.objects.remove(o, do_unlink=True)
        bpy.ops.object.select_all(action="DESELECT")
        for o in meshes:
            o.select_set(True)
        root = meshes[0]
        bpy.context.view_layer.objects.active = root
        if len(meshes) > 1:
            bpy.ops.object.join()
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        root.name = name
        root.data.name = name
        for coll in list(root.users_collection):
            coll.objects.unlink(root)
        me = root.data
        me.calc_loop_triangles()
        xs = [v.co.x for v in me.vertices]
        ys = [v.co.y for v in me.vertices]
        zs = [v.co.z for v in me.vertices]
        info = {"obj": root, "tris": len(me.loop_triangles), "mats": len(me.materials),
                "size": (max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))}
        library[name] = info
        return info

    placed = []

    def place(name, x, y, rot_deg, role):
        info = model(name)
        o = info["obj"].copy()  # shares the mesh
        o.name = f"{name}__{len(placed)}"
        o.location = (x, y, 0.0)
        o.rotation_euler = (0.0, 0.0, math.radians(rot_deg))
        sx, sy, sz = info["size"]
        radius = round(0.5 * math.hypot(sx, sy), 3)
        o["role"] = role
        o["radius"] = radius
        scene.collection.objects.link(o)
        placed.append((o, info))
        return o

    # Ground tiles cover the patch with a margin.
    gx, gy, _ = model(GROUND)["size"]
    gx, gy = gx * 0.9, gy * 0.9  # the tiles' edges are uneven: overlap them so no gap shows the sky
    nx = math.ceil((2 * HALF + 8) / gx)
    ny = math.ceil((2 * HALF + 8) / gy)
    for i in range(nx):
        for j in range(ny):
            place(GROUND, -HALF - 4 + gx * (i + 0.5), -HALF - 4 + gy * (j + 0.5), 0, "static")

    # A dirt road across the patch along X, at y = 4.
    rx, ry, _ = model(ROAD)["size"]
    seg = ry
    k = 0
    while -HALF + seg * k < HALF:
        place(ROAD, -HALF + seg * (k + 0.5), 4, 90, "static")
        k += 1

    blocked = []  # circles props keep out of: (x, y, r)
    for name, x, y, r in BUILDINGS + VEHICLES:
        o = place(name, x, y, r, "static")
        blocked.append((x, y, o["radius"] + 1.0))
    blocked.append((0.0, 4.0, 0.0))  # road handled below

    # Fields of vege rows, each fenced.
    fx, fy, _ = model(FIELD)["size"]
    flen, _, _ = model(FENCE)["size"]
    for (x0, y0, cols, rows) in FIELDS:
        for c in range(cols):
            for r in range(rows):
                place(FIELD, x0 + fx * (c + 0.5), y0 - fy * (r + 0.5), 0, "static")
        w, h = cols * fx, rows * fy
        blocked.append((x0 + w / 2, y0 - h / 2, 0.5 * math.hypot(w, h)))
        for side in range(4):
            length = w if side % 2 == 0 else h
            n = max(1, round(length / flen))
            step = length / n
            for s in range(n):
                t = step * (s + 0.5)
                if side == 0:
                    px, py, rot = x0 + t, y0 + 0.3, 0
                elif side == 1:
                    px, py, rot = x0 + w + 0.3, y0 - t, 90
                elif side == 2:
                    px, py, rot = x0 + t, y0 - h - 0.3, 0
                else:
                    px, py, rot = x0 - 0.3, y0 - t, 90
                place(FENCE, px, py, rot, "prop")

    # An orchard: a 6 x 4 grid of fruit trees, and taller trees along the edges.
    for i in range(6):
        for j in range(4):
            x, y = -34 + i * 4.5, -26 - j * 4.0
            place(TREES[(i + j) % len(TREES)], x + rng.uniform(-0.4, 0.4), y + rng.uniform(-0.4, 0.4),
                  rng.uniform(0, 360), "prop")
    blocked.append((-22.75, -32.0, 15.0))
    for k in range(16):
        side = k % 4
        t = -HALF + 5 + (k // 4) * 20 + rng.uniform(-3, 3)
        x, y = [(t, HALF - 2), (HALF - 2, t), (t, -HALF + 2), (-HALF + 2, t)][side]
        place(EDGE_TREES[k % len(EDGE_TREES)], x, y, rng.uniform(0, 360), "prop")

    # Small props scattered where nothing else stands, kept off the road strip.
    tries = 0
    count = 0
    while count < PROP_COUNT and tries < PROP_COUNT * 40:
        tries += 1
        x, y = rng.uniform(-HALF + 3, HALF - 3), rng.uniform(-HALF + 3, HALF - 3)
        if abs(y - 4) < rx / 2 + 0.5:
            continue
        if any(math.hypot(x - bx, y - by) < br for bx, by, br in blocked if br > 0):
            continue
        name = PROPS[rng.randrange(len(PROPS))]
        o = place(name, x, y, rng.uniform(0, 360), "prop")
        blocked.append((x, y, o["radius"] + 0.3))
        count += 1
    if count < PROP_COUNT:
        raise SystemExit(f"farm_patch: placed only {count} of {PROP_COUNT} props")

    # Counts.
    tris = sum(info["tris"] for _, info in placed)
    unique_tris = sum(info["tris"] for info in library.values())
    draws = sum(info["mats"] for _, info in placed)
    props = sum(1 for o, _ in placed if o["role"] == "prop")
    images = sorted({os.path.basename(nd.image.filepath) for m in materials.values()
                     for nd in m.node_tree.nodes if nd.type == "TEX_IMAGE" and nd.image})

    tmp = out + ".tmp"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.exists(tmp):
        os.remove(tmp)
    bpy.ops.export_scene.gltf(filepath=tmp, export_format="GLB", export_extras=True, export_yup=True,
                              export_apply=False, export_image_format="AUTO", use_selection=False,
                              export_animations=False, export_cameras=False, export_lights=False)
    written = tmp if os.path.isfile(tmp) else tmp + ".glb"
    if not os.path.isfile(written):
        raise SystemExit("farm_patch: the exporter wrote no file")
    os.replace(written, out)
    counts = {"nodes": len(placed), "props": props, "static": len(placed) - props, "models": len(library),
              "triangles": tris, "unique_triangles": unique_tris, "materials": len(materials),
              "material_slots_drawn": draws, "textures": images, "glb_bytes": os.path.getsize(out),
              "seed": int(args["--seed"]), "out": out}
    print("COUNTS " + json.dumps(counts))


if __name__ == "__main__":
    try:
        import bpy  # noqa: F401
        in_blender = True
    except ImportError:
        in_blender = False
    if in_blender:
        argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
        try:
            run_in_blender(argv)
        except SystemExit as e:
            if e.code not in (0, None):
                print(str(e.code) if isinstance(e.code, str) else f"farm_patch: exit {e.code}")
                sys.stdout.flush()
                os._exit(1)
    else:
        launch_blender(sys.argv[1:])
