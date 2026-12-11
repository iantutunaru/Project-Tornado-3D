"""pack.py: what the game loads of the cat (TOR-T03), from pilot.py's output.   python art/hero/pack.py <pilot.py's out folder>
Writes src/ui/pilot/parts.webp, the puppet's parts trimmed and at half size side by side, with their places in
src/ui/pilot/parts.ts; src/ui/pilot/den.webp, the cabin behind the cat, and den_home.webp, its middle for home (TOR-T25-Q1); src/view/pilot_poses.webp, the poses in one
picture for the saucer's dome (POSES by rows). Prints each file's KB."""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "../../src")
PARTS = ["antL", "antR", "earL", "earR", "torso", "chest", "armL", "armR", "pawL", "head", "eyeL", "eyeR", "mouth", "shutL", "shutR",
         "happyL", "happyR", "laugh", "gasp", "frown", "lidL", "lidR"]
POSES = ["idle", "cheer", "blink", "alarm", "sulk", "sulk_blink"]  # three to a row; the blinks are idle's and the sulk's
GAP = 8  # clear pixels round each part: its neighbour never shows when it is drawn small
WIDE = 1024
CELL = 128


def small(path, size):
    return Image.open(path).convert("RGBa").resize((size, size), Image.LANCZOS).convert("RGBA")


def trimmed(im):
    ys, xs = np.where(np.asarray(im)[..., 3] > 4)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def home_den(cabin, ui):
    """The cabin at its full 1024 px, its middle only: home shows it taller than the screen, whose column is at most 9:16."""
    cabin.crop((202, 0, 822, 1024)).save(os.path.join(ui, "den_home.webp"), quality=80, method=6)


def main(pilot):
    cut = {}
    for n in PARTS:
        im = small(os.path.join(pilot, "parts", f"{n}.png"), 512)
        box = trimmed(im)
        cut[n] = (im.crop(box), box)
    x = y = GAP
    row = 0
    at = {}
    for n in sorted(PARTS, key=lambda k: -cut[k][0].height):  # rows, the tallest first
        w, h = cut[n][0].size
        if x + w + GAP > WIDE:
            x, y, row = GAP, y + row + GAP, 0
        at[n] = (x, y)
        x += w + GAP
        row = max(row, h)
    sheet = Image.new("RGBA", (WIDE, y + row + GAP))
    for n, (px, py) in at.items():
        sheet.paste(cut[n][0], (px, py))
    ui = os.path.join(SRC, "ui/pilot")
    os.makedirs(ui, exist_ok=True)
    sheet.save(os.path.join(ui, "parts.webp"), quality=88, method=6)
    lines = [f"  {n}: [{at[n][0]}, {at[n][1]}, {cut[n][0].width}, {cut[n][0].height}, {cut[n][1][0] * 2}, {cut[n][1][1] * 2}]," for n in PARTS]
    with open(os.path.join(ui, "parts.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write("// Made by art/hero/pack.py; do not edit. Each part of the cat: its place and size in parts.webp, then where its corner\n"
                "// stands on the cat's own 1024 square, which the picture holds at half size.\n"
                "export const PARTS = {\n" + "\n".join(lines) + "\n} satisfies Record<string, [number, number, number, number, number, number]>;\n"
                "export type PartName = keyof typeof PARTS;\n")
    cabin = Image.open(os.path.join(HERE, "cats/cabin_den.png")).convert("RGB")
    cabin.resize((640, 640), Image.LANCZOS).save(os.path.join(ui, "den.webp"), quality=80, method=6)
    home_den(cabin, ui)
    poses = Image.new("RGBA", (CELL * 3, CELL * 2))
    for k, n in enumerate(POSES):
        poses.paste(small(os.path.join(pilot, "poses", f"{n}.png"), CELL), (k % 3 * CELL, k // 3 * CELL))
    poses.save(os.path.join(SRC, "view/pilot_poses.webp"), quality=90, method=6)
    for p in ("ui/pilot/parts.webp", "ui/pilot/den.webp", "ui/pilot/den_home.webp", "view/pilot_poses.webp"):
        print(p, Image.open(os.path.join(SRC, p)).size, f"{os.path.getsize(os.path.join(SRC, p)) / 1024:.1f} KB")


if __name__ == "__main__":
    main(sys.argv[1])
