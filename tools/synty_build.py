"""Build the game's Synty models (TOR-T12) into one GLB, in headless Blender.

Run with plain Python; it starts Blender headless on itself:

    python tools/synty_build.py --set game  --out art/synty-converted/farm_kinds.glb
    python tools/synty_build.py --set sheet --out art/synty-converted/sheet1.glb

Options: --config <json> (default tools/synty_models.json), --packs <folder> (default: the config's packRoot),
--blender <blender.exe> (default: BLENDER env, then the Blender 4.5 install path).

Sets: "game" holds each kind's picked models and the scenery roles marked "game": true (the ground cover and the
backdrop, TOR-T12-Q14); "sheet" holds every candidate, the farmer's poses, the field rows, the ground cover, the
backdrop and a block of each city pack (sheet 1). A model written "<name>*N" is N copies of <name> side by side,
PAIR_GAP apart, joined and then fitted to the footprint as one (the silo pair, TOR-T12-Q18). A kind's pick may be an
object with "props" (TOR-T12-Q34): the props are placed in the building's real metres, must lie inside its footprint
circle (the build stops otherwise), and are joined into one child object (role "prop") scaled with the building, whose
own mesh keeps its fit; the AO bake draws the building and its props together. A pick may also carry "lower"
(TOR-T20-Q14): the model, once fitted, is brought down to "height" metres by taking a bare stretch out of it above
"from" (lower below); the build stops when the stretch is not bare. "shorten" (TOR-T22-Q2) brings it down to "height"
by pressing what lies under "below" flatter. "join" (TOR-T21-Q6) adds models to
the kind's own mesh (the fence's posts); the build stops when they grow its footprint by more than JOIN_GROWTH.

What it does, in Blender, per model: imports the FBX, keeps its first level of detail, poses a character (rest,
arms-down or a frame of its track) and bakes the pose, joins the parts into one mesh, applies the pack's 0.01
scale and 90-degree turn, gives each material slot its material from the pack's material list, moves the mesh so
its footprint's centre is at the origin and its lowest point on the ground, and scales a kind's model so its
footprint (the circle round its bounds from above) has its kind's radius (TOR-T12-Q4, TOR-T20-Q9; classes and radii
read from src/sim/kinds.ts and src/sim/tuning.ts `kindRadius`). City models are scaled to the class named beside them
(CLASS_RADIUS);
scenery keeps its real size; road pieces (role "road") also keep Synty's pivot and full light; ground pieces (role
"ground", Synty's terrain T1) keep full light, and may be cut to the faces in an x range ("keepX") and recoloured onto
the Farm atlas ("recolour": the piece's colours, dark to light, onto a list of Farm UV points; TOR-T12-Q59). Every model is one node at the origin, with glTF extras: model, pack, role, kind,
cls, pose, realRadius, realHeight, radius, height, tris. A clipped material's alpha goes through a Math Round
node, which Blender 4.5's exporter writes as alphaMode MASK (search_node_tree.py, detect_alpha_clip).
The game set also gets ambient occlusion baked into a vertex colour, written as COLOR_0 (bake_ao below; the view
turns it on per look, src/view/light.ts).

Fails, with an error and no GLB written, when a model, a material-list entry, a material rule or a texture is
missing. A slot rule's "gameTex" (a path from the repo's folder) takes the place of its "tex" in the game set:
palette B's graded atlas (TOR-T12-Q25), written by tools/atlas_grade.py. In the game set no texture is over
GAME_MAX_TEXTURE on a side (TOR-T12-Q73). The GLB is written to <out>.tmp and renamed only after the export succeeded; <out minus .glb>.json
holds each model's bounds and counts. Prints one line starting "COUNTS ".

Synty files are bought assets: the GLB goes to the git-ignored art/synty-converted/, never into git, and never
into a generative tool (AGENTS.md, Safety; TOR-Q13).
"""
import json
import math
import os
import re
import subprocess
import sys
import tempfile

DEFAULT_BLENDER = r"E:\Program Files\Blender Foundation\Blender 4.5\blender.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOD_TAIL = re.compile(r"_LOD[1-9]$")
PAIR_GAP = 0.6  # metres between copies of a "<model>*N" group, before the fit to the footprint
JOIN_GROWTH = 0.01  # the share a pick's joined parts may add to its footprint's radius
AO_SAMPLES = 64  # Cycles samples a vertex for the AO bake
AO_REACH = 0.35  # how far the baked shade reaches, times the model's footprint radius
AO_FLOOR = 0.45  # the darkest the baked AO goes (0 would be black; 0.3 made the farmhouse muddy, sheet 2)
GAME_MAX_TEXTURE = 2048  # the game set's largest texture side (TOR-T12-Q73; tools/bundle_check.ts checks it)
TEX_KEYS = ("Albedo", "_Leaf_Texture", "_Albedo", "_BaseMap", "_MainTex", "_Triplanar_Texture_Top", "_Trunk_Texture")


def fail(msg):
    raise SystemExit(f"synty_build: {msg}")


def parse_args(argv):
    args = {"--config": os.path.join(ROOT, "tools", "synty_models.json"),
            "--blender": os.environ.get("BLENDER", DEFAULT_BLENDER)}
    i = 0
    while i < len(argv):
        if argv[i] in ("--set", "--out", "--config", "--packs", "--blender", "--job"):
            if i + 1 >= len(argv):
                fail(f"{argv[i]} needs a value")
            args[argv[i]] = argv[i + 1]
            i += 2
        else:
            fail(f"unknown argument {argv[i]}")
    return args


# ---- outside Blender: read the sim's sizes and the config, write the job --------------------------------------

# The one size a class had before TOR-T20-Q9: the city models on sheet 1 are still scaled to a class, not a kind.
CLASS_RADIUS = [0.35, 0.8, 1.6, 3.0, 5.0]


def read_sim_sizes():
    """Kind -> class from src/sim/kinds.ts, kind -> footprint radius from src/sim/tuning.ts `kindRadius` (TOR-T20-Q9):
    one source for the sizes."""
    kinds_src = open(os.path.join(ROOT, "src", "sim", "kinds.ts"), encoding="utf-8").read()
    cls = {m.group(1): int(m.group(2)) for m in re.finditer(r"\{\s*id:\s*'(\w+)',\s*cls:\s*(\d)", kinds_src)}
    tuning_src = open(os.path.join(ROOT, "src", "sim", "tuning.ts"), encoding="utf-8").read()
    m = re.search(r"kindRadius:\s*\{([^}]+)\}", tuning_src)
    if not cls or not m:
        fail("could not read the kinds or kindRadius from src/sim/")
    radii = {k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", m.group(1))}
    if set(radii) != set(cls):
        fail(f"kindRadius and the kinds differ: {sorted(set(radii) ^ set(cls))}")
    return cls, radii


def make_job(args):
    cfg = json.load(open(args["--config"], encoding="utf-8"))
    which = args.get("--set")
    if which not in ("game", "sheet"):
        fail("--set must be game or sheet")
    if "--out" not in args:
        fail("--out is required")
    cls_of, radii = read_sim_sizes()
    root = args.get("--packs", cfg["packRoot"])
    packs = {}
    for name, p in cfg["packs"].items():
        d = os.path.join(root, p["dir"])
        packs[name] = {"dir": d, "fbx": [os.path.join(d, f) for f in p["fbx"]],
                       "lists": [os.path.join(d, f) for f in p["lists"]], "textures": os.path.join(d, p["textures"]),
                       "slots": p.get("slots", {}), "unlisted": p.get("unlisted")}
    for k in cfg["kinds"]:
        if k not in cls_of:
            fail(f"kind {k} is not in src/sim/kinds.ts")
    for k in cls_of:
        if k not in cfg["kinds"]:
            fail(f"kind {k} of src/sim/kinds.ts has no models in the config")
    items = []

    def add(model, pack, role, kind=None, cls=None, pose=None):
        # A scenery model may be an object: a variant's name, a cut (keepX) and a recolour (role "ground", TOR-T12-Q59).
        spec = model if isinstance(model, dict) else {"model": model}
        model = spec["model"]
        variant = spec.get("name", model)
        name = model if pose in (None, cfg["kinds"].get(kind, {}).get("pose")) else f"{model}@{pose}"
        if role != "kind":
            name = f"{role}:{variant}"
        items.append({"name": name, "model": model, "variant": variant, "pack": pack, "role": role, "kind": kind,
                      "cls": cls, "radius": radii[kind] if kind else (CLASS_RADIUS[cls - 1] if cls else None), "pose": pose,
                      "keepX": spec.get("keepX"), "recolour": spec.get("recolour"), "props": spec.get("props"),
                      "lower": spec.get("lower"), "shorten": spec.get("shorten"), "join": spec.get("join")})

    for kind, k in cfg["kinds"].items():
        models = k["pick"] if which == "game" else k["candidates"]
        for model in models:
            m = model["model"] if isinstance(model, dict) else model
            pose = k.get("pose") if m.startswith("SK_Chr_") and kind == "farmer" else (
                "rest" if m.startswith("SK_Chr_") else None)
            add(model, k["pack"], "kind", kind, cls_of[kind], pose)
    if which == "sheet":
        po = cfg["poses"]
        for pose in po["options"]:
            if pose != cfg["kinds"]["farmer"].get("pose"):
                add(po["model"], "farm", "kind", "farmer", cls_of["farmer"], pose)
        for role, s in cfg["scenery"].items():
            for model in s["models"]:
                add(model, s["pack"], s.get("role", role))
        for role, s in cfg["city"].items():
            for model, c in s["models"]:
                add(model, s["pack"], role, None, c)
    else:
        # The scenery the game draws (TOR-T12-Q7, Q14): ground cover inside the world, the backdrop past its edge.
        for role, s in cfg["scenery"].items():
            if s.get("game"):
                for model in s["models"]:
                    add(model, s["pack"], s.get("role", role))
    names = [it["name"] for it in items]
    dup = sorted({n for n in names if names.count(n) > 1})
    if dup:
        fail(f"two models share the name {', '.join(dup)} (give a variant its own \"name\")")
    return {"packs": packs, "items": items, "out": os.path.abspath(args["--out"]), "set": which, "ao": which == "game",
            "recolourOnto": cfg.get("recolourOnto")}


def launch_blender(argv):
    args = parse_args(argv)
    job = make_job(args)
    for p in job["packs"].values():
        for path in [p["dir"], p["textures"]] + p["fbx"] + p["lists"]:
            if not os.path.exists(path):
                fail(f"missing {path}")
    blender = args["--blender"]
    if not os.path.isfile(blender):
        fail(f"Blender not found at {blender} (set BLENDER or --blender)")
    fd, job_path = tempfile.mkstemp(suffix=".json", prefix="synty_job_")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(job, f)
    try:
        cmd = [blender, "-b", "--factory-startup", "--python-exit-code", "1", "--python", os.path.abspath(__file__),
               "--", "--job", job_path]
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    finally:
        os.remove(job_path)
    lines = (proc.stdout + proc.stderr).splitlines()
    for line in lines:
        if line.startswith(("COUNTS ", "synty_build:", "WARN ")):
            print(line)
    if proc.returncode != 0:
        tail = "\n".join(lines[-15:])
        fail(f"Blender exited with {proc.returncode}\n{tail}")
    if not os.path.isfile(job["out"]):
        fail("Blender finished but wrote no GLB")


# ---- inside Blender -------------------------------------------------------------------------------------------

def parse_material_list(path):
    """Mesh name -> its slots (first entry wins); slot -> the texture file the list names for it."""
    meshes, slot_tex = {}, {}
    current, fresh, slot = None, False, None
    with open(path, encoding="utf-8", errors="replace") as f:
        for raw in f:
            line = raw.strip()
            if line.startswith("Mesh Name:"):
                current = line.split(":", 1)[1].strip()
                fresh = current not in meshes
                meshes.setdefault(current, [])
                slot = None
            elif line.startswith("Slot:") and current is not None:
                slot = line.split(":", 1)[1].strip()
                if fresh:
                    meshes[current].append(slot)
            elif slot and ":" in line:
                key, val = line.split(":", 1)
                key = key.strip()
                if key in TEX_KEYS:
                    file = val.strip().split(" (")[0].strip()
                    rank = TEX_KEYS.index(key)
                    if slot not in slot_tex or rank < slot_tex[slot][1]:
                        slot_tex[slot] = (file, rank, key)
    return meshes, slot_tex


def run_in_blender(argv):
    import bpy
    import mathutils

    args = parse_args(argv)
    job = json.load(open(args["--job"], encoding="utf-8"))
    out = job["out"]
    lists = {}
    for name, p in job["packs"].items():
        meshes, slot_tex = {}, {}
        for path in p["lists"]:
            m, t = parse_material_list(path)
            for k, v in m.items():
                meshes.setdefault(k, v)
            for k, v in t.items():
                slot_tex.setdefault(k, v)
        tex_files = {}
        for dirpath, _, files in os.walk(p["textures"]):
            for f in files:
                tex_files.setdefault(f.lower(), os.path.join(dirpath, f))
        lists[name] = {"meshes": meshes, "slot_tex": slot_tex, "tex_files": tex_files}

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    materials = {}

    def material(pack, slot):
        key = f"{pack}:{slot}"
        if key in materials:
            return materials[key]
        p = job["packs"][pack]
        spec = p["slots"].get(slot)
        if spec is None:
            found = lists[pack]["slot_tex"].get(slot)
            if found is None:
                fail(f"no material rule for slot {slot} of pack {pack}, and its material list names no texture")
            file, _, keyname = found
            spec = {"tex": file, "clip": keyname == "_Leaf_Texture"}
        mat = bpy.data.materials.new(key)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        bsdf = nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = 0.9
        if job["set"] == "game" and "gameTex" in spec:
            path = os.path.join(ROOT, spec["gameTex"])
            if not os.path.isfile(path):
                fail(f"texture missing: {spec['gameTex']} (slot {slot}, pack {pack}; python tools/atlas_grade.py writes it)")
        elif "tex" in spec:
            path = lists[pack]["tex_files"].get(spec["tex"].lower())
            if path is None:
                fail(f"texture missing: {spec['tex']} (slot {slot}, pack {pack}, under {p['textures']})")
        if "tex" in spec or "gameTex" in spec:
            img = bpy.data.images.load(path, check_existing=True)
            # The game set: a texture over GAME_MAX_TEXTURE is halved until it fits (Blender's scale, a box average
            # at 2:1, as the GPU's own mipmaps), since the phone lost its WebGL context with two 4096 atlases and at
            # phone size the 4096 level is almost never drawn (art/sheets/TOR-T12-textures.png).
            if job["set"] == "game" and max(img.size) > GAME_MAX_TEXTURE:
                k = GAME_MAX_TEXTURE / max(img.size)
                img.scale(max(1, round(img.size[0] * k)), max(1, round(img.size[1] * k)))
                # The exporter copies an image's file as it is on disk, so the scaled copy is saved to a temporary
                # PNG of its own and the image pointed at it; the source file is never written.
                small = os.path.join(tempfile.mkdtemp(prefix="synty_tex_"), os.path.basename(path))
                img.filepath_raw = small
                img.file_format = "PNG"
                img.save()
            node = nodes.new("ShaderNodeTexImage")
            node.image = img
            mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            if spec.get("clip"):
                rnd = nodes.new("ShaderNodeMath")
                rnd.operation = "ROUND"
                mat.node_tree.links.new(node.outputs["Alpha"], rnd.inputs[0])
                mat.node_tree.links.new(rnd.outputs[0], bsdf.inputs["Alpha"])
                mat["alphaMode"] = "MASK"
            else:
                mat["alphaMode"] = "OPAQUE"
        else:
            r, g, b, a = spec["color"]
            bsdf.inputs["Base Color"].default_value = (r, g, b, 1.0)
            if a < 1.0:
                bsdf.inputs["Alpha"].default_value = a
                mat["alphaMode"] = "BLEND"
            else:
                mat["alphaMode"] = "OPAQUE"
        materials[key] = mat
        return mat

    def find_fbx(pack, model):
        for d in job["packs"][pack]["fbx"]:
            path = os.path.join(d, model + ".fbx")
            if os.path.isfile(path):
                return path
        fail(f"model missing: {model}.fbx in pack {pack} ({', '.join(job['packs'][pack]['fbx'])})")

    def pose_arms_down(arm):
        """Turns each upper arm toward straight down, a little out from the body, in the armature's space."""
        to_world = arm.matrix_world.to_3x3()
        inv = to_world.inverted()
        for side in ("L", "R"):
            pb = arm.pose.bones.get(f"UpperArm_{side}")
            if pb is None:
                fail(f"no UpperArm_{side} bone in {arm.name}")
            bone = pb.bone
            if not bone.children:
                fail(f"UpperArm_{side} of {arm.name} has no forearm bone")
            # The arm runs from the upper arm's head to the forearm's head (FBX keeps no tails: the importer's
            # guessed tail need not follow the arm).
            rest_dir = (bone.children[0].head_local - bone.head_local).normalized()
            out = 1 if (to_world @ rest_dir).x > 0 else -1  # which way this arm points in the T-pose, in the world
            target = (inv @ mathutils.Vector((0.18 * out, 0, -1))).normalized()
            q = rest_dir.rotation_difference(target)
            head = bone.head_local
            m = (mathutils.Matrix.Translation(head) @ q.to_matrix().to_4x4() @ mathutils.Matrix.Translation(-head)
                 @ bone.matrix_local)
            pb.matrix = m
            bpy.context.view_layer.update()

    def build(item):
        pack, model, pose = item["pack"], item["model"], item["pose"]
        # "<model>*N": N copies of one model side by side along x, PAIR_GAP apart, joined into one (the silo pair,
        # TOR-T12-Q18); the whole is then fitted to the footprint as one model.
        base, _, copies = model.partition("*")
        copies = int(copies) if copies else 1
        if copies < 1:
            fail(f"{model}: the copy count must be 1 or more")
        baked = []
        for c in range(copies):
            part = import_baked(pack, base, pose)
            if c == 0:
                x0 = min(v.co.x for o in part for v in o.data.vertices)
                width = max(v.co.x for o in part for v in o.data.vertices) - x0
            for o in part:
                o.data.transform(mathutils.Matrix.Translation((c * (width + PAIR_GAP), 0, 0)))
            baked += part
        if item.get("join"):
            baked += join_parts(item, baked)
        if item.get("keepX"):
            cut_x(item, baked)
        if item.get("recolour"):
            recolour(item, baked)
        return finish(item, baked)

    def join_parts(item, baked):
        """Parts the pack ships as models of their own and the kind is drawn with (the fence's posts, TOR-T21-Q6): each
        one's footprint centre put at its "at" [x, y], metres from the main model's footprint centre, its lowest point
        on the main model's ground. They become part of the kind's one mesh (unlike "props", so its picture and its
        shape show them). Fails when they grow the footprint's radius by more than JOIN_GROWTH, since the kind's size in
        the sim was set from the main model alone."""
        def box(parts):
            vs = [v.co for o in parts for v in o.data.vertices]
            return [(min(v[k] for v in vs), max(v[k] for v in vs)) for k in range(3)]

        def radius(b):
            return 0.5 * math.hypot(b[0][1] - b[0][0], b[1][1] - b[1][0])

        b = box(baked)
        out = []
        for p in item["join"]:
            part = import_baked(item["pack"], p["model"], None)
            q = box(part)
            move = [(b[k][0] + b[k][1]) / 2 + p["at"][k] - (q[k][0] + q[k][1]) / 2 for k in (0, 1)] + [b[2][0] - q[2][0]]
            for o in part:
                o.data.transform(mathutils.Matrix.Translation(move))
            out += part
        grown = radius(box(baked + out)) / radius(b) - 1
        if grown > JOIN_GROWTH:
            fail(f"{item['name']}: its joined parts grow the footprint by {grown:.1%}, over {JOIN_GROWTH:.0%}")
        return out

    def build_props(item, cx, cy, z0, real_r, s):
        """A building's props (TOR-T12-Q34): each prop imported, its footprint's centre put at its "at" [x, y] (metres
        from the building's footprint centre, in the building's real size; y below 0 is the building's front, which
        faces the camera), its lowest point at "z" above the building's ground, turned by "rot" [x, y, z] degrees about
        that point; fails when any vertex of a prop lies outside the building's footprint circle (real_r round the
        centre), since the sim's footprint is that circle. Then scaled with the building (s) and joined into one object,
        the building's child: the building's own mesh keeps its fit, and the bundle check measures the props apart."""
        objs = []
        for p in item["props"]:
            part = import_baked(item["pack"], p["model"], None)
            vs = [v.co for o in part for v in o.data.vertices]
            pcx = (max(v.x for v in vs) + min(v.x for v in vs)) / 2
            pcy = (max(v.y for v in vs) + min(v.y for v in vs)) / 2
            pz0 = min(v.z for v in vs)
            rx, ry, rz = (math.radians(a) for a in p.get("rot", [0, 0, 0]))
            ax, ay = p["at"]
            m = (mathutils.Matrix.Translation((cx + ax, cy + ay, z0 + p.get("z", 0.0)))
                 @ mathutils.Euler((rx, ry, rz), "XYZ").to_matrix().to_4x4()
                 @ mathutils.Matrix.Translation((-pcx, -pcy, -pz0)))
            for o in part:
                o.data.transform(m)
            reach = max(math.hypot(v.co.x - cx, v.co.y - cy) for o in part for v in o.data.vertices)
            if reach > real_r:
                fail(f"{item['name']}: prop {p['model']} at {p['at']} reaches {reach:.2f} m from the centre, "
                     f"outside the footprint's {real_r:.2f} m")
            objs += part
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        root = objs[0]
        bpy.context.view_layer.objects.active = root
        if len(objs) > 1:
            bpy.ops.object.join()
        me = root.data
        me.transform(mathutils.Matrix.Scale(s, 4) @ mathutils.Matrix.Translation((-cx, -cy, -z0)))
        keep_render_uv(me)
        me.calc_loop_triangles()
        root.name = me.name = item["name"] + ":props"
        root["role"] = "prop"
        root["kind"] = item["kind"] or ""
        root["model"] = ",".join(p["model"] for p in item["props"])
        root["tris"] = len(me.loop_triangles)
        return root

    def cut_x(item, parts):
        """Keeps only the faces whose centre lies in item["keepX"] (metres on the imported piece's x): the one ridge cut
        from the row tile, the stone strip of Town's path (TOR-T12-Q55, Q60)."""
        import bmesh
        lo, hi = item["keepX"]
        left = 0
        for ob in parts:
            bm = bmesh.new()
            bm.from_mesh(ob.data)
            kill = [f for f in bm.faces if not lo <= f.calc_center_median().x <= hi]
            bmesh.ops.delete(bm, geom=kill, context="FACES")
            left += len(bm.faces)
            bm.to_mesh(ob.data)
            bm.free()
        if left == 0:
            fail(f"{item['name']}: no face of {item['model']} has its centre in x {lo} to {hi}")

    def recolour(item, parts):
        """Moves the piece onto the Farm atlas (TOR-T12-Q59): each face's colour is read from its own material's
        picture at the face's UV centre; the colours, sorted dark to light by luminance, map one to one onto
        item["recolour"]'s UV points, every UV of a face goes to its point, and every slot draws recolourOnto's
        material. Fails when the piece holds another number of colours than points are listed."""
        import numpy as np
        onto = job.get("recolourOnto")
        if not onto:
            fail(f"{item['name']}: a recolour needs \"recolourOnto\" in the config")
        target_mat = material(onto["pack"], onto["slot"])
        pics = {}

        def picture(mat):
            img = next((n.image for n in mat.node_tree.nodes if n.type == "TEX_IMAGE" and n.image), None) if mat else None
            if img is None:
                fail(f"{item['name']}: material {mat.name if mat else None} has no picture to read colours from")
            if img.name not in pics:
                w, h = img.size
                a = np.empty(w * h * 4, dtype=np.float32)
                img.pixels.foreach_get(a)
                pics[img.name] = (w, h, a.reshape(h, w, 4))
            return pics[img.name]

        faces = []
        for ob in parts:
            me = ob.data
            uvl = next((u for u in me.uv_layers if u.active_render), me.uv_layers[0])
            for poly in me.polygons:
                w, h, a = picture(me.materials[poly.material_index])
                us = [uvl.data[li].uv for li in poly.loop_indices]
                u = sum(c[0] for c in us) / len(us)
                v = sum(c[1] for c in us) / len(us)
                x = min(w - 1, max(0, int((u % 1.0) * w)))
                y = min(h - 1, max(0, int((v % 1.0) * h)))
                faces.append((ob, uvl, poly.index, tuple(int(round(float(a[y, x, k]) * 255)) for k in range(3))))
        colours = sorted({f[3] for f in faces}, key=lambda c: (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], c))
        points = item["recolour"]
        if len(colours) != len(points):
            fail(f"{item['name']}: {len(colours)} face colours {colours}, its recolour lists {len(points)} points")
        to = {c: points[i] for i, c in enumerate(colours)}
        for ob, uvl, pi, c in faces:
            for li in ob.data.polygons[pi].loop_indices:
                uvl.data[li].uv = to[c]
        for ob in parts:
            for i in range(len(ob.data.materials)):
                ob.data.materials[i] = target_mat
        item["recoloured"] = [[list(c), to[c]] for c in colours]

    def import_baked(pack, model, pose):
        """Imports one FBX, poses and materials it, and returns its meshes baked into plain world-space objects."""
        path = find_fbx(pack, model)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=path)
        new = [o for o in bpy.data.objects if o not in before]
        arms = [o for o in new if o.type == "ARMATURE"]
        meshes = [o for o in new if o.type == "MESH" and not LOD_TAIL.search(re.sub(r"\.\d{3}$", "", o.name))]
        if not meshes:
            fail(f"no mesh in {path}")
        if pose and arms:
            arm = arms[0]
            if pose == "rest":
                arm.data.pose_position = "REST"
            elif pose == "arms-down":
                arm.data.pose_position = "POSE"
                if arm.animation_data:
                    arm.animation_data.action = None
                for pb in arm.pose.bones:
                    pb.matrix_basis = mathutils.Matrix()
                bpy.context.view_layer.update()
                pose_arms_down(arm)
            elif pose.startswith("frame:"):
                arm.data.pose_position = "POSE"
                scene.frame_set(int(pose.split(":")[1]))
            else:
                fail(f"unknown pose {pose}")
            bpy.context.view_layer.update()
        mlist = lists[pack]["meshes"]
        unl = job["packs"][pack].get("unlisted")
        for o in meshes:
            key = re.sub(r"\.\d{3}$", "", o.name)
            slots = mlist.get(key)
            if slots is None and len(meshes) == 1 and model in mlist:
                # A file with one mesh whose name Synty misspelt (SM_Gerneric_Grass_Patch_02 in
                # SM_Generic_Grass_Patch_02.fbx, TOR-T12 chat 15): the list's entry under the file's own name.
                slots = mlist[model]
            if slots is None and unl and key.startswith(unl["prefix"]):
                slots = [unl["slot"]] * len(o.material_slots)
            if slots is None:
                fail(f"{key} (from {model}) is not in pack {pack}'s material list")
            if len(slots) != len(o.material_slots):
                fail(f"{key} has {len(o.material_slots)} slots, the list has {len(slots)}")
            for i, slot in enumerate(slots):
                o.material_slots[i].material = material(pack, slot)
        # Bake each mesh as it is drawn now (pose included) into a plain mesh in world space.
        dg = bpy.context.evaluated_depsgraph_get()
        baked = []
        for o in meshes:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
            me.transform(o.matrix_world)
            ob = bpy.data.objects.new(model, me)
            scene.collection.objects.link(ob)
            baked.append(ob)
        for o in new:
            bpy.data.objects.remove(o, do_unlink=True)
        return baked

    def finish(item, baked):
        """Joins a model's baked parts, puts its footprint's centre at the origin, fits it to its kind's radius."""
        pack, model, pose = item["pack"], item["model"], item["pose"]
        bpy.ops.object.select_all(action="DESELECT")
        for o in baked:
            o.select_set(True)
        root = baked[0]
        bpy.context.view_layer.objects.active = root
        if len(baked) > 1:
            bpy.ops.object.join()
        me = root.data
        xs = [v.co.x for v in me.vertices]
        ys = [v.co.y for v in me.vertices]
        zs = [v.co.z for v in me.vertices]
        cx, cy, z0 = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, min(zs)
        if item["role"] == "road":
            # Road pieces keep Synty's own pivot, the point the view lays them by (src/view/roads.ts).
            cx = cy = z0 = 0.0
        real_r = 0.5 * math.hypot(max(xs) - min(xs), max(ys) - min(ys))
        real_h = max(zs) - z0
        s = item["radius"] / real_r if item["radius"] else 1.0
        props = build_props(item, cx, cy, z0, real_r, s) if item.get("props") else None
        me.transform(mathutils.Matrix.Scale(s, 4) @ mathutils.Matrix.Translation((-cx, -cy, -z0)))
        height = lower(item, me) if item.get("lower") else shorten(item, me) if item.get("shorten") else real_h * s
        keep_render_uv(me)
        me.calc_loop_triangles()
        root.name = item["name"]
        me.name = item["name"]
        if props is not None:
            props.parent = root  # both at the origin, untransformed: the child's mesh is in the building's frame
        extras = {"model": item.get("variant", model), "source": model, "pack": pack, "role": item["role"], "kind": item["kind"] or "",
                  "cls": item["cls"] or 0, "pose": pose or "", "realRadius": round(real_r, 4),
                  "realHeight": round(real_h, 4), "radius": round(real_r * s, 4), "height": round(height, 4),
                  "tris": len(me.loop_triangles)}
        for k, v in extras.items():
            root[k] = v
        extras["materials"] = [m.name for m in me.materials]
        if props is not None:
            extras["props"] = props["model"]
            extras["propTris"] = props["tris"]
        if item.get("recoloured"):
            extras["recoloured"] = item["recoloured"]
        return extras

    def lower(item, me):
        """Brings a fitted model down to item["lower"]["height"] (game metres, TOR-T20-Q14): the stretch above "from" is
        taken out and every vertex over it moves down by as much, so nothing is squashed and the footprint stays. Fails
        when a vertex lies in that stretch (it would change the shape) or the model is not taller than asked. Returns
        the new height, read from the moved mesh."""
        want, start = item["lower"]["height"], item["lower"]["from"]
        cut = max(v.co.z for v in me.vertices) - want
        if cut <= 0 or start <= 0:
            fail(f"{item['name']}: cannot be lowered to {want} m from {want + cut:.2f} m, cutting above {start} m")
        inside = [v.co.z for v in me.vertices if start <= v.co.z <= start + cut]
        if inside:
            fail(f"{item['name']}: {len(inside)} vertices lie in the stretch to take out, {start} to {start + cut:.2f} m "
                 f"({min(inside):.2f} to {max(inside):.2f} m)")
        for v in me.vertices:
            if v.co.z > start:
                v.co.z -= cut
        me.update()
        return max(v.co.z for v in me.vertices)

    def shorten(item, me):
        """Brings a fitted model down to item["shorten"]["height"] (game metres, TOR-T22-Q2): everything under "below" is
        pressed flatter, what stands over it moves down whole, so a windmill's tower gets shorter and its wheel stays
        round. Fails when the model is not taller than asked or the part pressed is too low to give that much. Returns the
        new height, read from the moved mesh."""
        want, below = item["shorten"]["height"], item["shorten"]["below"]
        cut = max(v.co.z for v in me.vertices) - want
        if cut <= 0 or cut >= below:
            fail(f"{item['name']}: cannot be shortened to {want} m, {cut:.2f} m out of the {below} m below")
        for v in me.vertices:
            v.co.z = v.co.z * (below - cut) / below if v.co.z < below else v.co.z - cut
        me.update()
        return max(v.co.z for v in me.vertices)

    def keep_render_uv(me):
        """Drops every UV layer but the one the atlas is drawn with (some FBX files carry unused second and third
        layers), so the bundle carries one UV layer a mesh."""
        if not me.uv_layers:
            return
        keep = next((u.name for u in me.uv_layers if u.active_render), me.uv_layers[0].name)
        for name in [u.name for u in me.uv_layers if u.name != keep]:
            me.uv_layers.remove(me.uv_layers[name])

    def bake_ao(objs, info):
        """Bakes ambient occlusion into each model's corner colour "AO" (TOR-T12 sheet 2, L2; docs/research/lighting.md,
        section 2): each model alone over a ground plane, Cycles' AO bake into the vertex colours, the shade reaching
        AO_REACH times the model's footprint radius, then lifted to AO_FLOOR at its darkest so nothing goes black."""
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = AO_SAMPLES
        if scene.world is None:
            scene.world = bpy.data.worlds.new("bake")
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
        plane = bpy.context.active_object
        for o in objs:
            o.hide_render = True
            for c in o.children:  # every model stands at the origin: a building's props too
                c.hide_render = True
        for o, rep in zip(objs, info):
            r = max(rep["radius"], 0.05)
            plane.scale = (6 * r, 6 * r, 1)
            scene.world.light_settings.distance = AO_REACH * r
            me = o.data
            attr = me.color_attributes.get("AO") or me.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
            me.color_attributes.active_color = attr
            me.color_attributes.render_color_index = me.color_attributes.find("AO")
            if rep["role"] in ("cover", "road", "ground"):
                # Ground cover keeps full light: a darkened tuft reads as a thing to lift (TOR-T12-Q14), and the
                # bake gave the grass cards 0 throughout. Every mesh still carries "AO", since a material that reads
                # vertex colours draws a mesh without them black.
                attr.data.foreach_set("color", [1.0] * (len(attr.data) * 4))
                rep["aoMin"] = 1.0
                continue
            # A building's props (TOR-T12-Q34) and the building shade each other: both are drawn while either bakes.
            group = [o] + [c for c in o.children if c.get("role") == "prop"]
            for g in group:
                g.hide_render = False
            for g in group:
                rep["aoMin" if g is o else "propAoMin"] = bake_one(g)
            for g in group:
                g.hide_render = True
        for o in objs:
            o.hide_render = False
            for c in o.children:
                c.hide_render = False
        bpy.data.objects.remove(plane, do_unlink=True)

    def bake_one(o):
        """Bakes the AO of one object (the others not hidden from render shade it) into its "AO" corner colour, lifted
        to AO_FLOOR; returns its darkest value."""
        me = o.data
        attr = me.color_attributes.get("AO") or me.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
        me.color_attributes.active_color = attr
        me.color_attributes.render_color_index = me.color_attributes.find("AO")
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        vals = [0.0] * (len(attr.data) * 4)
        attr.data.foreach_get("color", vals)
        lo = 1.0
        for k in range(0, len(vals), 4):
            a = 1 - (1 - AO_FLOOR) * (1 - vals[k])
            lo = min(lo, a)
            vals[k] = vals[k + 1] = vals[k + 2] = a
            vals[k + 3] = 1.0
        attr.data.foreach_set("color", vals)
        return round(lo, 3)

    report = [build(item) for item in job["items"]]
    if job.get("ao"):
        objs = [bpy.data.objects[item["name"]] for item in job["items"]]
        bake_ao(objs, report)

    tmp = out + ".tmp"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.exists(tmp):
        os.remove(tmp)
    bpy.ops.export_scene.gltf(filepath=tmp, export_format="GLB", export_extras=True, export_yup=True,
                              export_apply=False, export_image_format="AUTO", use_selection=False,
                              export_animations=False, export_cameras=False, export_lights=False,
                              export_skins=False, export_morph=False,
                              # Only the baked "AO" goes out, as COLOR_0 (Blender 4.5's io_scene_gltf2 __init__.py
                              # line 520: the default MATERIAL writes none; primitive_extract.py line 793: "all" would
                              # add the packs' own colour layers too).
                              export_vertex_color="NAME" if job.get("ao") else "NONE", export_vertex_color_name="AO",
                              export_all_vertex_colors=False)
    written = tmp if os.path.isfile(tmp) else tmp + ".glb"
    if not os.path.isfile(written):
        fail("the exporter wrote no file")
    os.replace(written, out)
    alpha = {m.name: m.get("alphaMode", "") for m in materials.values()}
    side = os.path.splitext(out)[0] + ".json"
    with open(side, "w", encoding="utf-8", newline="") as f:
        json.dump({"set": job["set"], "models": report, "alphaMode": alpha}, f, indent=1)
    counts = {"set": job["set"], "models": len(report),
              "triangles": sum(r["tris"] + r.get("propTris", 0) for r in report),
              "materials": len(materials), "glb_bytes": os.path.getsize(out), "out": out}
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
                print(str(e.code) if isinstance(e.code, str) else f"synty_build: exit {e.code}")
                sys.stdout.flush()
                os._exit(1)
    else:
        launch_blender(sys.argv[1:])
