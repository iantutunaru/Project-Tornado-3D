"""finals.py <picks.json>: cut out each option's picked pictures, trim, resize, copy into the sheet's kit folders and
write the page's #kit-pictures CSS block to kit.css beside this script.

picks.json: {"A": {"btn": "r1/A/btn_s11", ...}, "B": {...}, "C": {...}} (paths without .png, relative to here).
Each pick needs its cut-out r1/m/<option>_<piece>_mt.png from matte.py first (chat 4; holefill.py's cuts of chat 3
were too rough).
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, "..", "..", "sheets", "TOR-T24")
# Long side in px of each final: about 3x its largest use on the page.
SIZE = {"btn": 360, "round": 192, "panel": 384, "dial": 192, "coin": 192, "gear": 128, "pause": 128, "sound": 128,
        "plus": 96}
ICON = {"coin": "--ic-coin", "gear": "--ic-gear", "pause": "--ic-pause", "sound": "--ic-sound", "plus": "--ic-plus"}

picks = json.load(open(sys.argv[1], encoding="utf-8"))
css = []
for opt, pieces in picks.items():
    out_dir = os.path.join(SHEET, f"kit-{opt}")
    os.makedirs(out_dir, exist_ok=True)
    rules = []
    for piece, src in pieces.items():
        # matte.py's cut from the two edits on black and white.
        final = os.path.join(HERE, "r1", "m", f"{opt}_{piece}_mt.png")
        if not os.path.exists(final):
            sys.exit(f"no {final}: run matte.py --picks first")
        im = Image.open(final).convert("RGBA")
        im.thumbnail((SIZE[piece], SIZE[piece]), Image.LANCZOS)
        name = f"{piece}.png"
        im.save(os.path.join(out_dir, name), optimize=True)
        url = f"url(TOR-T24/kit-{opt}/{name})"
        w, h = im.size
        if piece == "btn":
            # 9-slice: the corners keep their shape, the middle stretches to the button's box.
            s = round(min(w, h) * 0.32)
            rules.append(f"--k-btn: none; --k-btn-bi: {url} {s} fill / 22px stretch; --k-btn-shadow: none;")
        elif piece == "panel":
            s = round(min(w, h) * 0.18)
            rules.append(f"--k-panel: {url} {s} fill / 26px stretch; --k-panel-bg: transparent;")
        elif piece == "round":
            rules.append(f"--k-round: {url}; --k-round-shadow: none;")
        elif piece == "dial":
            rules.append(f"--k-dial: {url};")
        else:
            rules.append(f"{ICON[piece]}: {url};")
    css.append(f"  .opt-{opt} {{\n    " + "\n    ".join(rules) + "\n  }")
open(os.path.join(HERE, "kit.css"), "w", encoding="utf-8").write("\n".join(css) + "\n")
print("kit.css written")
