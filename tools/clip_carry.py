"""Carry Mixamo clips onto the Synty farmers (TOR-T14), bone by bone, in headless Blender, and bake them for the game.

Run with plain Python; it starts Blender headless on itself:

    python tools/clip_carry.py                (the game set, into art/synty-converted/farm_clips.bin)
    python tools/clip_carry.py --set sheet    (the motion page's, into art/synty-converted/farm_clips_sheet.bin)

Options: --out <file> (a bake elsewhere), --config <json> (default tools/clip_carry.json), --map <json> (a bone map in place of the config's, for the
check's fail case), --blender <blender.exe> (default: BLENDER env, then the Blender 4.5 install path).

Sets: "sheet" bakes every candidate clip on every farmer (the motion page, art/sheets/TOR-T14-motion.html); "game"
only the picks the config's "game" names.

How a clip is carried (TOR-T14-Q3): both skeletons stand in a T-pose facing -y, so each Synty bone takes its Mixamo
bone's turn from the T-pose, in the world: its world rotation is the source's turn times its own rest rotation. A
bone's head rides on its parent; the pelvis moves as the hips do, scaled by the two hip heights. A Synty bone the map
leaves out (the eyes, the ik bones) moves with its parent. A clip the config lists under "inPlace" (one that walks
away) keeps its hips' height and drops their travel across the ground. No correction is made for the two T-poses' small
differences, so the check below measures them honestly.

The check (Done when 2): at every CHECK_EVERY-th frame of every clip, each checked bone's direction (its head to its
child's head) on the carried farmer, as the baked matrices place them, lies within the config's tolerance of the
source bone's direction. A miss stops the build with the bone, the clip, the frame and the angle, and no file is
written. The fail case: a map with the left and right arms swapped points each arm the opposite way.

The fit (as tools/synty_build.py does it for farm_kinds.glb): the farmer posed arms-down, its footprint's centre at the
origin, its lowest point on the ground, scaled to its kind's radius. The radius comes from farm_kinds.json, and the
real radius and height measured here must match that file's within FIT_TOLERANCE, or the build stops (the two scripts
would place the farmer apart). The baked shade (COLOR_0) is taken from farm_kinds.glb, nearest vertex in the arms-down
pose. A character's prop (TOR-T14-Q5) is joined to its mesh, weighted wholly to its hand bone.

Writes <out> (binary, little-endian): a uint32 header length, the JSON header, padding to 4 bytes, then the data the
header's offsets name: per character its vertices (position, normal, uv, color as float32; skinIndex as uint8 x4;
skinWeight as float32 x4), its triangles (uint16), and one texture of float16 RGBA: a row per baked frame, three
texels per bone (the skin matrix's three rows, Y-up), the frames of each clip in a run of rows. <out minus .bin>.json
holds the header and the check's results. Prints lines starting "CLIP " and "CHECK ".

Mixamo's clips and Synty's models are out of git: the output goes to the git-ignored art/synty-converted/, and never
into a generative tool (AGENTS.md, Safety; TOR-Q13).
"""
import json
import math
import os
import subprocess
import sys
import tempfile

DEFAULT_BLENDER = r"E:\Program Files\Blender Foundation\Blender 4.5\blender.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK_EVERY = 5  # frames between two sampled frames of the check
FIT_TOLERANCE = 0.003  # metres the fit's real radius and height may differ from farm_kinds.json's
LOOP_SAME = 2.0  # degrees: a clip whose last frame is its first again within this drops the last frame


def fail(msg):
    print(f"clip_carry: {msg}")
    sys.exit(1)


def parse_args(argv):
    args = {"--set": "game", "--out": None,
            "--config": os.path.join(ROOT, "tools", "clip_carry.json"), "--map": None,
            "--blender": os.environ.get("BLENDER", DEFAULT_BLENDER), "--job": None}
    i = 0
    while i < len(argv):
        if argv[i] in args and i + 1 < len(argv):
            args[argv[i]] = argv[i + 1]
            i += 2
        else:
            fail(f"unknown argument {argv[i]}")
    if args["--set"] not in ("sheet", "game"):
        fail("--set is sheet or game")
    if args["--out"] is None:  # the game's file, or the motion page's own, so a sheet bake never lands where the game reads
        name = "farm_clips.bin" if args["--set"] == "game" else "farm_clips_sheet.bin"
        args["--out"] = os.path.join(ROOT, "art", "synty-converted", name)
    return args


def make_job(args):
    cfg = json.load(open(args["--config"], encoding="utf-8"))
    synty = json.load(open(os.path.join(ROOT, "tools", "synty_models.json"), encoding="utf-8"))
    farm = synty["packs"]["farm"]
    pack_dir = os.path.join(synty["packRoot"], farm["dir"])
    kinds_json = os.path.join(ROOT, "art", "synty-converted", "farm_kinds.json")
    kinds_glb = os.path.join(ROOT, "art", "synty-converted", "farm_kinds.glb")
    for p in (kinds_json, kinds_glb):
        if not os.path.isfile(p):
            fail(f"missing {p}: npm run kinds first")
    fit = {m["model"]: m for m in json.load(open(kinds_json, encoding="utf-8"))["models"] if m.get("kind") == "farmer"}
    bone_map = json.load(open(args["--map"], encoding="utf-8"))["map"] if args["--map"] else cfg["map"]
    chars = []
    for c in cfg["characters"]:
        if c["model"] not in fit:
            fail(f"{c['model']} is not a farmer in farm_kinds.json")
        if args["--set"] == "game":
            clips = [cfg["game"]["work"][c["model"]], cfg["game"]["wave"], cfg["game"]["flail"]]
            if any(not x for x in clips):
                fail("the config's game picks are not all set")
        else:
            clips = c["work"] + cfg["sheet"]["wave"] + cfg["sheet"]["flail"]
        chars.append({"model": c["model"], "prop": c.get("prop"), "fit": fit[c["model"]],
                      "clips": [{"name": x, "path": os.path.join(cfg["clipRoot"], x + ".fbx"),
                                 "inPlace": x in cfg.get("inPlace", [])} for x in clips]})
    for c in chars:
        for x in c["clips"]:
            if not os.path.isfile(x["path"]):
                fail(f"clip missing: {x['path']}")
    return {"out": os.path.abspath(args["--out"]), "set": args["--set"], "map": bone_map,
            "tolerance": cfg["tolerance"], "check": cfg["check"], "pelvis": cfg["pelvis"], "packDir": pack_dir,
            "fbx": [os.path.join(pack_dir, d) for d in farm["fbx"]],
            "lists": [os.path.join(pack_dir, p) for p in farm["lists"]], "atlasSlot": cfg["atlasSlot"],
            "kindsGlb": kinds_glb, "characters": chars}


def launch_blender(argv):
    args = parse_args(argv)
    job = make_job(args)
    blender = args["--blender"]
    if not os.path.isfile(blender):
        fail(f"Blender not found at {blender} (set BLENDER or --blender)")
    fd, job_path = tempfile.mkstemp(suffix=".json", prefix="clip_job_")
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
        if line.startswith(("CLIP ", "CHECK ", "FIT ", "clip_carry:")):
            print(line)
    if proc.returncode != 0:
        if not any(line.startswith("clip_carry:") for line in lines):
            print("\n".join(lines[-15:]))
        sys.exit(1)
    if not os.path.isfile(job["out"]):
        fail("Blender finished but wrote no file")


# ---- inside Blender -------------------------------------------------------------------------------------------

def run_in_blender(argv):
    import bpy
    import mathutils
    import numpy as np
    from mathutils import Matrix, Vector
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from synty_build import parse_material_list

    job = json.load(open(parse_args(argv)["--job"], encoding="utf-8"))
    bone_map = job["map"]  # Synty bone -> Mixamo bone
    slots = {}
    for path in job["lists"]:
        for k, v in parse_material_list(path)[0].items():
            slots.setdefault(k, v)

    def clear():
        bpy.ops.wm.read_factory_settings(use_empty=True)

    def find_fbx(model):
        for d in job["fbx"]:
            p = os.path.join(d, model + ".fbx")
            if os.path.isfile(p):
                return p
        fail(f"model missing: {model}.fbx")

    def import_fbx(path):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=path)
        return [o for o in bpy.data.objects if o not in before]

    # Y-up as glTF and the game have it: Blender's (x, y, z) is the game's (x, z, -y).
    to_game = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))

    def read_character(c):
        """The farmer's rest skeleton and mesh, in Blender's world metres."""
        clear()
        new = import_fbx(find_fbx(c["model"]))
        arm = next(o for o in new if o.type == "ARMATURE")
        meshes = [o for o in new if o.type == "MESH" and "_LOD" not in o.name]
        if len(meshes) != 1:
            fail(f"{c['model']}: {len(meshes)} meshes, one expected")
        mo = meshes[0]
        aw = arm.matrix_world
        bones = [b.name for b in arm.data.bones]
        rest = {b.name: aw @ b.matrix_local for b in arm.data.bones}
        head = {b.name: aw @ b.head_local for b in arm.data.bones}
        parent = {b.name: b.parent.name if b.parent else None for b in arm.data.bones}
        me = mo.data
        uv = me.uv_layers.get(next((u.name for u in me.uv_layers if u.active_render), me.uv_layers[0].name))
        groups = {g.index: g.name for g in mo.vertex_groups}
        verts = [mo.matrix_world @ v.co for v in me.vertices]
        weights = []
        for v in me.vertices:
            ws = sorted(((g.weight, bones.index(groups[g.group])) for g in v.groups
                         if g.weight > 0 and groups[g.group] in bones), reverse=True)[:4]
            if not ws:
                fail(f"{c['model']}: a vertex with no bone weight")
            weights.append(ws)
        normal_m = mo.matrix_world.to_3x3().inverted().transposed()
        corners = []
        me.calc_loop_triangles()
        for t in me.loop_triangles:
            for li in t.loops:
                lp = me.loops[li]
                corners.append((lp.vertex_index, tuple(uv.data[li].uv), (normal_m @ me.corner_normals[li].vector).normalized()))
        mesh_slots = slots.get(c["model"]) or [job["atlasSlot"]]  # the characters are not in the list (synty_models.json's "unlisted")
        if any(s != job["atlasSlot"] for s in mesh_slots):
            fail(f"{c['model']}: slots {mesh_slots}, the atlas {job['atlasSlot']} expected")
        out = {"bones": bones, "rest": rest, "head": head, "parent": parent, "verts": verts, "weights": weights,
               "corners": corners}
        if c.get("prop"):
            out["prop"] = read_prop(c["prop"], out)
        return out

    def read_prop(p, ch):
        """The prop's triangles placed in the hand at rest: its grip point at the palm, turned by "rot" in the hand's
        frame (x along the hand toward the fingers, z up), scaled about the grip by "scale" (default 1)."""
        new = import_fbx(find_fbx(p["model"]))
        meshes = [o for o in new if o.type == "MESH"]
        hand, finger = p["bone"], p["toward"]
        a = (ch["head"][finger] - ch["head"][hand]).normalized()
        up = Vector((0, 0, 1))
        side = up.cross(a).normalized()
        up = a.cross(side).normalized()
        frame = Matrix((a, side, up)).transposed().to_4x4()
        rot = mathutils.Euler([math.radians(d) for d in p["rot"]]).to_matrix().to_4x4()
        place = (Matrix.Translation(ch["head"][hand] + a * p["palm"]) @ frame @ rot
                 @ Matrix.Scale(p.get("scale", 1.0), 4) @ Matrix.Translation(-Vector(p["grip"])))
        bi = ch["bones"].index(hand)
        verts, corners = [], []
        for o in meshes:
            key = o.name.split(".")[0]
            if any(s != job["atlasSlot"] for s in slots.get(key, [None])):
                fail(f"{key}: not on the atlas {job['atlasSlot']} in the material list")
            me = o.data
            me.calc_loop_triangles()
            uv = me.uv_layers.get(next((u.name for u in me.uv_layers if u.active_render), me.uv_layers[0].name))
            nm = (place @ o.matrix_world).to_3x3().inverted().transposed()
            base = len(verts)
            verts += [place @ o.matrix_world @ v.co for v in me.vertices]
            for t in me.loop_triangles:
                for li in t.loops:
                    lp = me.loops[li]
                    corners.append((base + lp.vertex_index, tuple(uv.data[li].uv),
                                    (nm @ me.corner_normals[li].vector).normalized()))
        return {"verts": verts, "corners": corners, "bone": bi}

    def rot3(m):
        return m.to_3x3().normalized()

    def skin(ch, deltas, pelvis_at):
        """The skin matrices (world, Blender's frame) of a pose: `deltas` maps a bone to its world turn from rest."""
        k = {}
        for b in ch["bones"]:  # Blender lists bones parents first
            p = ch["parent"][b]
            if b in deltas:
                h = pelvis_at if p is None and pelvis_at is not None else (k[p] @ ch["head"][b] if p else ch["head"][b])
                k[b] = Matrix.Translation(h) @ deltas[b].to_4x4() @ Matrix.Translation(-ch["head"][b])
            else:
                k[b] = k[p] if p else Matrix()
        return k

    def deform(ch, k):
        mats = [k[b] for b in ch["bones"]]
        out = []
        for v, ws in zip(ch["verts"], ch["weights"]):
            tot = sum(w for w, _ in ws)
            acc = Vector((0, 0, 0))
            for w, bi in ws:
                acc += (mats[bi] @ v) * (w / tot)
            out.append(acc)
        return out

    def arms_down(ch):
        """synty_build.py's pose_arms_down: each upper arm turned toward straight down, a little out from the body."""
        deltas = {}
        for side, child in (("L", "lowerarm_l"), ("R", "lowerarm_r")):
            ua = f"UpperArm_{side}"
            rest_dir = (ch["head"][child] - ch["head"][ua]).normalized()
            out = 1 if rest_dir.x > 0 else -1
            q = rest_dir.rotation_difference(Vector((0.18 * out, 0, -1)).normalized())
            for b in ch["bones"]:
                x = b
                while x and x != ua:
                    x = ch["parent"][x]
                if x == ua:
                    deltas[b] = q.to_matrix()
        return skin(ch, deltas, None)

    def fit_of(c, ch):
        posed = deform(ch, arms_down(ch))
        xs, ys, zs = [v.x for v in posed], [v.y for v in posed], [v.z for v in posed]
        cx, cy, z0 = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, min(zs)
        real_r = 0.5 * math.hypot(max(xs) - min(xs), max(ys) - min(ys))
        real_h = max(zs) - z0
        f = c["fit"]
        print(f"FIT {c['model']} realRadius {real_r:.4f} (farm_kinds {f['realRadius']}) realHeight {real_h:.4f} "
              f"(farm_kinds {f['realHeight']})")
        if abs(real_r - f["realRadius"]) > FIT_TOLERANCE or abs(real_h - f["realHeight"]) > FIT_TOLERANCE:
            fail(f"{c['model']}: the arms-down fit differs from farm_kinds.json's by more than {FIT_TOLERANCE} m")
        s = f["radius"] / real_r
        return Matrix.Scale(s, 4) @ Matrix.Translation((-cx, -cy, -z0)), posed

    def shade_of(c, posed, fit):
        """The baked shade per body vertex, from farm_kinds.glb's farmer, nearest vertex in the fitted arms-down pose."""
        clear()
        bpy.ops.import_scene.gltf(filepath=job["kindsGlb"])
        # The packed bundle (tools/glb_pack.py, TOR-T35) holds each mesh on a child of the node with the extras.
        node = next((o for o in bpy.data.objects if o.type == "MESH"
                     and c["model"] in (o.get("model"), o.parent.get("model") if o.parent else None)), None)
        if node is None or not node.data.color_attributes:
            fail(f"{c['model']}: no shaded node in farm_kinds.glb")
        me = node.data
        col = me.color_attributes[0]
        per = [[0.0, 0] for _ in me.vertices]
        if col.domain == "CORNER":
            for lp in me.loops:
                per[lp.vertex_index][0] += col.data[lp.index].color[0]
                per[lp.vertex_index][1] += 1
        else:
            for i in range(len(me.vertices)):
                per[i] = [col.data[i].color[0], 1]
        tree = mathutils.kdtree.KDTree(len(me.vertices))
        for i, v in enumerate(me.vertices):
            tree.insert(node.matrix_world @ v.co, i)
        tree.balance()
        out, far = [], 0.0
        for v in posed:
            co, i, d = tree.find(fit @ v)
            far = max(far, d)
            out.append(per[i][0] / max(1, per[i][1]))
        print(f"FIT {c['model']} shade: nearest vertex at most {far * 100:.1f} cm, min {min(out):.3f}")
        return out

    def read_clip(path):
        """The source's world turn from rest and its hips' place, a frame at a time, and its joints for the check."""
        clear()
        new = import_fbx(path)
        arm = next(o for o in new if o.type == "ARMATURE")
        act = arm.animation_data.action
        f0, f1 = int(round(act.frame_range[0])), int(round(act.frame_range[1]))
        scene = bpy.context.scene
        aw = arm.matrix_world
        hips = next(b.name for b in arm.data.bones if b.parent is None)
        if not hips.endswith("Hips"):
            fail(f"{path}: its root bone {hips} is not the hips")
        pre = hips[:-len("Hips")]  # Mixamo's prefix, "mixamorig:" in most packs
        names = {pre + n for n in set(bone_map.values())}
        rest = {b.name: rot3(aw @ b.matrix_local) for b in arm.data.bones if b.name in names}
        hip_rest = aw @ arm.data.bones[hips].head_local
        frames = []
        for f in range(f0, f1 + 1):
            scene.frame_set(f)
            d = {n[len(pre):]: rot3(aw @ arm.pose.bones[n].matrix) @ rest[n].inverted() for n in names}
            heads = {b.name[len(pre):]: aw @ b.head for b in arm.pose.bones if b.name.startswith(pre)}
            frames.append({"d": d, "hips": aw @ arm.pose.bones[hips].head, "heads": heads})
        first, last = frames[0]["d"], frames[-1]["d"]
        same = max(math.degrees(first[n].to_quaternion().rotation_difference(last[n].to_quaternion()).angle)
                   for n in first)
        if len(frames) > 2 and same < LOOP_SAME:
            frames.pop()
        return {"frames": frames, "fps": scene.render.fps, "hipRest": hip_rest, "hips": hips}

    def angle(a, b):
        return math.degrees(a.normalized().angle(b.normalized(), 0.0))

    chars_out, blobs, rows, report = [], [], [], []
    tex_rows = []
    width = 0
    for c in job["characters"]:
        ch = read_character(c)
        fit, posed = fit_of(c, ch)
        shade = shade_of(c, posed, fit)
        pelvis = job["pelvis"]
        # Vertices: one per corner kind (vertex, uv, normal), the body's then the prop's.
        sources = [("body", ch["verts"], ch["corners"], None)]
        if "prop" in ch:
            sources.append(("prop", ch["prop"]["verts"], ch["prop"]["corners"], ch["prop"]["bone"]))
        pos, nor, uvs, colr, sidx, swt, index = [], [], [], [], [], [], []
        seen = {}
        nbones = len(ch["bones"])
        width = max(width, nbones * 3)
        fitn = fit.to_3x3().inverted().transposed()
        for kind, verts, corners, bone in sources:
            for vi, uv, n in corners:
                key = (kind, vi, round(uv[0], 5), round(uv[1], 5), round(n.x, 3), round(n.y, 3), round(n.z, 3))
                if key not in seen:
                    seen[key] = len(pos)
                    p = to_game @ fit @ verts[vi]
                    nn = (to_game.to_3x3() @ fitn @ n).normalized()
                    pos.append(tuple(p))
                    nor.append(tuple(nn))
                    uvs.append((uv[0], 1.0 - uv[1]))  # glTF's V runs down, Blender's up (the game's atlas is a glTF texture)
                    if kind == "body":
                        a = shade[vi]
                        ws = ch["weights"][vi]
                    else:
                        a = 1.0
                        ws = [(1.0, bone)]
                    colr.append((a, a, a))
                    tot = sum(w for w, _ in ws)
                    ws = ws + [(0.0, 0)] * (4 - len(ws))
                    sidx.append(tuple(b for _, b in ws))
                    swt.append(tuple(w / tot for w, _ in ws))
                index.append(seen[key])
        if len(pos) > 65535:
            fail(f"{c['model']}: {len(pos)} vertices, over uint16")
        # The clips, carried and checked.
        clips = []
        conv = to_game @ fit
        conv_inv = conv.inverted()
        checked = [(b, bone_map[b], t, bone_map[t]) for b, t in job["check"].items()]
        for x in c["clips"]:
            src = read_clip(x["path"])
            worst = (0.0, "")
            row0 = len(tex_rows)
            for fi, fr in enumerate(src["frames"]):
                if fi == 0:
                    gone = sorted({m for m in bone_map.values() if m not in fr["d"]})
                    if gone:
                        fail(f"{x['name']}: no {', '.join(gone)} in the clip's skeleton")
                deltas = {b: fr["d"][m] for b, m in bone_map.items()}
                k_scale = ch["head"][pelvis].z / src["hipRest"].z
                move = fr["hips"] - src["hipRest"]
                if x["inPlace"]:
                    move = Vector((0, 0, move.z))  # a clip that walks (the config's inPlace) keeps its hips over the spot
                at = ch["head"][pelvis] + move * k_scale
                k = skin(ch, deltas, at)
                row = np.zeros((width, 4), dtype=np.float32)
                for bi, b in enumerate(ch["bones"]):
                    g = conv @ k[b] @ conv_inv
                    for r in range(3):
                        row[bi * 3 + r] = (g[r][0], g[r][1], g[r][2], g[r][3])
                tex_rows.append(row)
                row = row.astype(np.float16).astype(np.float32)  # the check reads what the game reads
                if fi % CHECK_EVERY == 0:
                    # The carried joints as the baked matrices place them, back in Blender's frame.
                    for b, ms, t, mt in checked:
                        gb = conv_inv @ Matrix([list(row[ch["bones"].index(b) * 3 + r]) for r in range(3)] + [[0, 0, 0, 1]]) @ conv
                        gt = conv_inv @ Matrix([list(row[ch["bones"].index(t) * 3 + r]) for r in range(3)] + [[0, 0, 0, 1]]) @ conv
                        mine = gt @ ch["head"][t] - gb @ ch["head"][b]
                        theirs = fr["heads"][mt] - fr["heads"][ms]
                        a = angle(mine, theirs)
                        if a > worst[0]:
                            worst = (a, f"{b} (from {ms}) at frame {fi}")
            drift = max(math.hypot(fr["hips"].x - src["hipRest"].x, fr["hips"].y - src["hipRest"].y)
                        for fr in src["frames"])
            line = (f"CHECK {c['model']} | {x['name']}: worst {worst[0]:.1f} deg, {worst[1]}; "
                    f"tolerance {job['tolerance']}")
            print(line)
            print(f"CLIP {c['model']} | {x['name']}: {len(src['frames'])} frames at {src['fps']} fps, hips drift "
                  f"{drift * 100:.0f} cm")
            report.append({"model": c["model"], "clip": x["name"], "worst": round(worst[0], 2), "where": worst[1],
                           "frames": len(src["frames"]), "drift": round(drift, 3)})
            if worst[0] > job["tolerance"]:
                fail(f"{c['model']} | {x['name']}: {worst[1]} points {worst[0]:.1f} deg off its source, over "
                     f"{job['tolerance']}")
            clips.append({"name": x["name"], "row": row0, "frames": len(src["frames"]), "fps": src["fps"]})
        chars_out.append({"model": c["model"], "bones": nbones, "vertices": len(pos), "indices": len(index),
                          "clips": clips, "prop": c["prop"]["model"] if c.get("prop") else None,
                          "arrays": [np.array(pos, np.float32), np.array(nor, np.float32), np.array(uvs, np.float32),
                                     np.array(colr, np.float32), np.array(sidx, np.uint8), np.array(swt, np.float32),
                                     np.array(index, np.uint16)]})
    # The binary: header, then each character's arrays, then the texture.
    names = ["position", "normal", "uv", "color", "skinIndex", "skinWeight", "index"]
    data, off = [], 0
    head_chars = []
    for co in chars_out:
        offs = {}
        for name, a in zip(names, co.pop("arrays")):
            b = a.tobytes()
            pad = (-len(b)) % 4
            offs[name] = [off, len(b)]
            data.append(b + b"\0" * pad)
            off += len(b) + pad
        head_chars.append({**co, "offsets": offs})
    tex = np.stack(tex_rows).astype(np.float16)
    tb = tex.tobytes()
    header = {"set": job["set"], "texture": {"width": width, "height": len(tex_rows), "offset": off, "bytes": len(tb)},
              "characters": head_chars}
    hb = json.dumps(header).encode("utf-8")
    hb += b" " * ((-len(hb)) % 4)
    tmp = job["out"] + ".tmp"
    with open(tmp, "wb") as f:
        f.write(len(hb).to_bytes(4, "little"))
        f.write(hb)
        for d in data:
            f.write(d)
        f.write(tb)
    os.replace(tmp, job["out"])
    with open(os.path.splitext(job["out"])[0] + ".json", "w", encoding="utf-8", newline="\n") as f:
        json.dump({**header, "check": report}, f, indent=1)
    print(f"CLIP wrote {job['out']}: {os.path.getsize(job['out'])} bytes, {len(tex_rows)} frames")


if __name__ == "__main__":
    if "--job" in sys.argv:
        run_in_blender(sys.argv[sys.argv.index("--") + 1:])
    else:
        launch_blender(sys.argv[1:])
