"""Copied from ../tor_t24_kit/make_matte_jobs.py (a985e78) for TOR-T33, unchanged; run comfy_gen.py on its output from
this folder (the paths start here).

make_matte_jobs.py <picks.json> [<out.json> [A_btn,B_btn,...]] -> jobs_matte.json (or out.json, only the named): for every pick, two edits with the pick as the only reference,
the same picture on flat pure black and on flat pure white, seed 11 (chat 4's two-background matting; matte.py turns
each pair into a cut-out). Run with comfy_gen.py --lora none --out r1/m. A pick that is not square (the 1024 x 512
buttons) is first centred on a square of its own background colour (r1/m/<option>_<piece>_sq.png), since the edit
redrew a wide pick smaller and shifted (chat 4: 22 px); matte.py crops the square edits back to the pick."""
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PROMPT = ("the same picture, only the background changed to flat pure {bg}; keep the object, its outline, its glow "
          "and its highlights exactly the same, same size and position")
picks = json.load(open(sys.argv[1], encoding="utf-8"))
jobs = []
for opt, pieces in picks.items():
    for piece, src in pieces.items():
        im = Image.open(os.path.join(HERE, src + ".png")).convert("RGB")
        ref, (w, h) = src + ".png", im.size
        if w != h:
            px = np.asarray(im)
            corners = np.concatenate([px[:8, :8], px[:8, -8:], px[-8:, :8], px[-8:, -8:]]).reshape(-1, 3)
            side = max(w, h)
            sq = Image.new("RGB", (side, side), tuple(int(c) for c in np.median(corners, axis=0)))
            sq.paste(im, ((side - w) // 2, (side - h) // 2))
            ref = f"r1/m/{opt}_{piece}_sq.png"
            os.makedirs(os.path.join(HERE, "r1", "m"), exist_ok=True)
            sq.save(os.path.join(HERE, ref))
            w = h = side
        for tag, bg in (("k", "black"), ("w", "white")):
            jobs.append({"name": f"{opt}_{piece}_{tag}", "prompt": PROMPT.format(bg=bg), "seed": 11,
                         "refs": [ref], "w": w, "h": h})
out = sys.argv[2] if len(sys.argv) > 2 else "jobs_matte.json"
only = sys.argv[3].split(",") if len(sys.argv) > 3 else None
if only:
    jobs = [j for j in jobs if "_".join(j["name"].split("_")[:2]) in only]
json.dump(jobs, open(os.path.join(HERE, out), "w", encoding="utf-8", newline="\n"), indent=1)
print(len(jobs), "jobs")
