"""Build the UI style model's training set from pzUH's two CC0 GUI packs (TOR-T24-Q10, Q11).

  python -I make_set.py clean <sources> <work>     the packs' .ai sheets (PDF) without their backdrop rectangle
  python -I make_set.py find <work>                every separate piece on them, ids on contact pages
  python -I make_set.py build <work> torui         the picked pieces at 512 px and their captions

<sources> holds the unpacked packs (r04_free_game_gui/, r20_casual_buttons/; see README.md for the links).
<work> gets clean/, pieces/ (pieces.json and contact pages), sets/torui/NNN_<id>.png and captions/torui.tsv,
the input of image-pipeline's prepare_training.py. Needs PyMuPDF, Pillow and numpy. The pictures stay out of git.

Why from the vector sheets: the packs' PNG pieces are about 180 px, too small for a 512 px set, and MuPDF draws
the packs' SVG gradients black; their .ai files are PDF, which it draws right, once the flat backdrop rectangle
drawn first on each sheet is taken out (else the soft shadows come blended onto it).
"""
import json
import os
import sys
from collections import deque

import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Sheet key -> (file in <sources>, the backdrop rectangle's exact operators in the page's content stream).
SHEETS = {
    "b": ("r04_free_game_gui/ai/Button.ai", b"0 0 595 452.037 re\nf\n"),
    "w": ("r04_free_game_gui/ai/Window.ai", b"0.001 0 959.999 1200 re\nf\n"),
    "c": ("r20_casual_buttons/Button.ai", b"29.24 0 298.303 841.89 re\nf\n"),
}
LABEL_W = 900  # the width a sheet is searched and labelled at
GROUND = (210, 214, 219, 255)  # the project's sheet background, #d2d6db
SIDE, FIT, OVER = 512, 448, 4  # canvas, the piece's longest side on it, render oversampling
PAD = 0.01  # share of a piece's box added round it; more lets a neighbour's title in (w011, w049)

# Picked for one look across subjects and colours, without words or brand logos (TOR-T24 chat 2).
PICKS = [
    ("b032", "a blank square blue glossy button"),
    ("b021", "a blank wide green glossy button"),
    ("b016", "a square blue button with a white gear icon"),
    ("b026", "a square red button with a white game controller icon"),
    ("b042", "a square green button with a white check mark icon"),
    ("b030", "a square red button with a white cross icon"),
    ("b049", "a square blue button with a white house icon"),
    ("b058", "a square green button with a white award ribbon icon"),
    ("b071", "a square red button with a white question mark icon"),
    ("b097", "a square blue button with a white group of people icon"),
    ("b127", "a square red button with a white trophy icon"),
    ("b130", "a square green button with a white shopping cart icon"),
    ("b139", "a square red button with a white share icon"),
    ("b150", "a square green button with a white thumbs up icon"),
    ("b166", "a square green button with a white podium icon"),
    ("b181", "a square blue button with a white envelope icon"),
    ("w002", "a red ribbon banner"),
    ("w004", "a cream panel with a white rim and a red ribbon banner on top"),
    ("w011", "a tall cream panel with a white rim and a red ribbon banner on top"),
    ("w020", "a wide cream panel with a white rim and an inner frame"),
    ("w036", "a blank square grey button"),
    ("w039", "a cream bar with a gold dollar coin at its left end"),
    ("w049", "a cream panel with three empty star slots and two bars"),
    ("w057", "a pink progress bar with a pink plus at its left end"),
    ("w063", "a gold star with a white rim"),
    ("w066", "a pink plus sign with a white rim"),
    ("w067", "a silver shield with a white rim"),
    ("w069", "a gold dollar sign with a white rim"),
    ("c008", "a blank round light blue glossy button"),
    ("c009", "a blank round green glossy button"),
    ("c010", "a blank round yellow glossy button"),
    ("c006", "a blank yellow glossy pill button"),
    ("c014", "a round yellow button with a play arrow icon"),
    ("c017", "a round green button with a house icon"),
    ("c053", "a round green button with a trophy icon"),
    ("c058", "a round yellow button with a shopping cart icon"),
    ("c073", "a round green button with a plus icon"),
    ("c098", "a round yellow button with a gear icon"),
    ("c113", "a round green button with a check mark icon"),
    ("c122", "a round yellow button with an award ribbon icon"),
    ("c124", "a round light blue button with a question mark icon"),
    ("c149", "a round green button with a music note icon"),
]


def clean_path(work, key):
    return os.path.join(work, "clean", key + ".pdf")


def clean(sources, work):
    """Turn each sheet's backdrop fill into no paint; exactly one match per sheet, or stop."""
    os.makedirs(os.path.join(work, "clean"), exist_ok=True)
    for key, (rel, rect) in SHEETS.items():
        doc = fitz.open(os.path.join(sources, rel))
        xref = doc[0].get_contents()[0]
        stream = doc.xref_stream(xref)
        if stream.count(rect) != 1:
            sys.exit(f"{key}: the backdrop rectangle is found {stream.count(rect)} times in {rel}, not once")
        doc.update_stream(xref, stream.replace(rect, rect[: rect.rindex(b"re\n") + 3] + b"n\n"))
        doc.save(clean_path(work, key))
        print(key, rel, "cleaned")


def components(mask):
    """Boxes (x0, y0, x1, y1, pixels) of the 4-connected areas of a boolean mask."""
    h, w = mask.shape
    m = mask.tolist()
    seen = [[False] * w for _ in range(h)]
    boxes = []
    for y in range(h):
        for x in range(w):
            if not m[y][x] or seen[y][x]:
                continue
            q = deque([(y, x)])
            seen[y][x] = True
            x0 = x1 = x
            y0 = y1 = y
            n = 0
            while q:
                cy, cx = q.popleft()
                n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                    if 0 <= ny < h and 0 <= nx < w and m[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True
                        q.append((ny, nx))
            boxes.append((x0, y0, x1 + 1, y1 + 1, n))
    return boxes


def find(work):
    out = os.path.join(work, "pieces")
    os.makedirs(out, exist_ok=True)
    pieces, thumbs = {}, []
    for key in SHEETS:
        page = fitz.open(clean_path(work, key))[0]
        r = page.rect
        z = LABEL_W / r.width
        pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=True)
        alpha = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, 4)[:, :, 3]
        boxes = sorted((b for b in components(alpha > 16) if b[4] >= 60), key=lambda b: (b[1] // 20, b[0]))
        for i, (x0, y0, x1, y1, _) in enumerate(boxes):
            pid = f"{key}{i:03d}"
            box = [r.x0 + x0 / z, r.y0 + y0 / z, r.x0 + x1 / z, r.y0 + y1 / z]
            pieces[pid] = {"sheet": key, "box": box}
            clip = fitz.Rect(*box)
            zz = 120 / max(clip.width, clip.height)
            tp = page.get_pixmap(matrix=fitz.Matrix(zz, zz), clip=clip, alpha=True)
            thumbs.append((pid, Image.frombytes("RGBA", (tp.width, tp.height), tp.samples)))
        print(key, len(boxes), "pieces")
    with open(os.path.join(out, "pieces.json"), "w", encoding="utf-8") as f:
        json.dump(pieces, f, indent=1)
    cols, cell, per = 12, 132, 120
    font = ImageFont.truetype("arial.ttf", 12)
    for p in range(0, len(thumbs), per):
        chunk = thumbs[p:p + per]
        sheet = Image.new("RGB", (cols * cell, ((len(chunk) + cols - 1) // cols) * (cell + 14)), GROUND[:3])
        d = ImageDraw.Draw(sheet)
        for i, (pid, im) in enumerate(chunk):
            cx, cy = (i % cols) * cell, (i // cols) * (cell + 14)
            sheet.paste(im, (cx + (cell - im.width) // 2, cy + (cell - im.height) // 2), im)
            d.text((cx + 4, cy + cell), pid, fill=(0, 0, 0), font=font)
        sheet.save(os.path.join(out, f"pieces_{p // per + 1:02d}.jpg"), quality=88)


def build(work, model):
    with open(os.path.join(work, "pieces", "pieces.json"), encoding="utf-8") as f:
        pieces = json.load(f)
    if len({p for p, _ in PICKS}) != len(PICKS):
        sys.exit("a piece is picked twice")
    sets = os.path.join(work, "sets", model)
    os.makedirs(sets, exist_ok=True)
    os.makedirs(os.path.join(work, "captions"), exist_ok=True)
    pages, lines = {}, []
    for n, (pid, caption) in enumerate(PICKS, 1):
        info = pieces[pid]
        page = pages.setdefault(info["sheet"], fitz.open(clean_path(work, info["sheet"]))[0])
        x0, y0, x1, y1 = info["box"]
        pad = PAD * max(x1 - x0, y1 - y0)
        clip = fitz.Rect(x0 - pad, y0 - pad, x1 + pad, y1 + pad) & page.rect
        z = FIT * OVER / max(clip.width, clip.height)
        pix = page.get_pixmap(matrix=fitz.Matrix(z, z), clip=clip, alpha=True)
        im = Image.frombytes("RGBA", (pix.width, pix.height), pix.samples)
        s = FIT / max(im.width, im.height)
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        canvas = Image.new("RGBA", (SIDE, SIDE), GROUND)
        canvas.alpha_composite(im, ((SIDE - im.width) // 2, (SIDE - im.height) // 2))
        canvas.convert("RGB").save(os.path.join(sets, f"{n:03d}_{pid}.png"))
        lines.append(f"{n:03d}\t{caption}")
    with open(os.path.join(work, "captions", model + ".tsv"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")
    print(model, len(PICKS), "pictures")


def main(argv):
    cmds = {"clean": (clean, 2), "find": (find, 1), "build": (build, 2)}
    if not argv or argv[0] not in cmds or len(argv) - 1 != cmds[argv[0]][1]:
        sys.exit(__doc__.split("\n\n")[1])
    fn, _ = cmds[argv[0]]
    fn(*argv[1:])


if __name__ == "__main__":
    main(sys.argv[1:])
