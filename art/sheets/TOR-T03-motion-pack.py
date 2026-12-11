"""TOR-T03-motion-pack.py: the motion page's pictures in one script file, so the page opens by a double click.
  python art/sheets/TOR-T03-motion-pack.py <pilot.py's out folder> <saucer shots folder>
Writes TOR-T03/motion.js: each part trimmed to its own box at half size (512 for the 1024 square) as WebP, with its place;
the saucers with an empty dome at sizes 1, 3 and 5 (TOR-T03-shots.mjs); the den; the kit's panel. Prints each way's KB."""
import base64
import io
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
pilot, domes = sys.argv[1:]


def uri(data, kind):
    return f"data:image/{kind};base64," + base64.b64encode(data).decode()


parts, size = {}, {}
for folder in ("parts", "poses"):
    for f in sorted(os.listdir(os.path.join(pilot, folder))):
        n = f[:-4]
        if n.startswith("_"):
            continue
        im = Image.open(os.path.join(pilot, folder, f)).convert("RGBa").resize((512, 512), Image.LANCZOS).convert("RGBA")
        ys, xs = np.where(np.asarray(im)[..., 3] > 4)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        b = io.BytesIO()
        im.crop((x0, y0, x1, y1)).save(b, "WEBP", quality=88, method=6)
        key = n if folder == "parts" else f"pose_{n}"
        parts[key] = {"x": x0 * 2, "y": y0 * 2, "w": (x1 - x0) * 2, "h": (y1 - y0) * 2, "src": uri(b.getvalue(), "webp")}
        size[key] = len(b.getvalue())
for n in (1, 3, 5):
    parts[f"dome{n}"] = {"src": uri(open(os.path.join(domes, f"dome{n}.png"), "rb").read(), "png")}
den = open(os.path.join(HERE, "TOR-T03/cabin-den.jpg"), "rb").read()
panel = open(os.path.join(HERE, "../../src/ui/kit/panel.webp"), "rb").read()
poses = ["pose_idle", "pose_blink", "pose_cheer", "pose_alarm", "pose_sulk"]
rig = ["antL", "antR", "earL", "earR", "body", "torso", "pawL", "head", "eyeL", "eyeR", "mouth"]
faces = ["happyL", "happyR", "laugh", "gasp", "frown", "shutL", "shutR", "lidL", "lidR", "crossed"]
frames = [k for k in size if k.startswith("pose_frame")]
kb = {w: round(sum(size[k] for k in ks) / 1024) for w, ks in
      (("pictures", poses), ("puppet", rig), ("both", rig + faces), ("frames", poses + frames))}
with open(os.path.join(HERE, "TOR-T03/motion.js"), "w", encoding="utf-8", newline="\n") as f:
    f.write("// Made by TOR-T03-motion-pack.py; do not edit.\n")
    f.write(f"const PARTS = {json.dumps(parts)};\nconst DEN = {json.dumps(uri(den, 'jpeg'))};\nconst PANEL = {json.dumps(uri(panel, 'webp'))};\nconst KB = {json.dumps(kb)};\n")
print(kb, "motion.js", os.path.getsize(os.path.join(HERE, "TOR-T03/motion.js")) // 1024, "KB")
