"""build_kit.py: the kit's pictures for the game (TOR-T24-Q16 to Q18, Q25): kit B's sheet pictures as WebP into
src/ui/kit/, at about 3x their largest use, but for the pieces round 2 did not pick (TOR-T24-Q26, Q27). The panel's face goes to the plan's navy, 94 % solid; its rim, its hex lines
and its light top left stay. The button's face takes the headings' yellow (TOR-T03-Q12)."""
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, "..", "..", "sheets", "TOR-T24", "kit-B")
OUT = os.path.join(HERE, "..", "..", "..", "src", "ui", "kit")
NAVY = np.array([0x16, 0x24, 0x3A])
FACE_ALPHA = 0.94
YELLOW = np.array([0xFF, 0xD2, 0x3A])  # the headings', src/ui/style.css, .head
NOT_PICKED = ("chip", "tri", "chev")


def navy_panel(im):
    """Moves the face by one step, so its most common colour is the navy; what is lighter than the face (the rim, the
    hex lines' cyan) moves less, the rim not at all."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    h, w = a.shape[:2]
    mid = np.median(a[h // 3:2 * h // 3, w // 3:2 * w // 3, :3].reshape(-1, 3), axis=0)
    inside = np.zeros((h, w), bool)
    inside[int(h * 0.05):int(h * 0.95), int(w * 0.055):int(w * 0.945)] = True
    weight = np.clip((115 - a[..., :3].max(2)) / 35, 0, 1) * inside
    a[..., :3] = np.clip(a[..., :3] + (NAVY - mid) * weight[..., None], 0, 255)
    a[..., 3] = np.where(weight > 0, a[..., 3] * (1 - weight) + 255 * FACE_ALPHA * weight, a[..., 3])
    print("panel face", mid, "to", NAVY)
    return Image.fromarray(a.round().astype("uint8"))


def yellow_button(im):
    """Scales the face so its middle colour is the headings' yellow: the glass keeps its shade and its light, the grey
    frame and its cyan glow (no yellow in them) stay."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    h, w = a.shape[:2]
    mid = np.median(a[h // 3:2 * h // 3, w // 3:2 * w // 3, :3].reshape(-1, 3), axis=0)
    weight = np.clip((a[..., :2].min(2) - a[..., 2] - 12) / 40, 0, 1) * (a[..., 3] > 250)
    a[..., :3] = np.clip(a[..., :3] * (1 + (YELLOW / mid - 1) * weight[..., None]), 0, 255)
    print("button face", mid, "to", YELLOW)
    return Image.fromarray(a.round().astype("uint8"))


os.makedirs(OUT, exist_ok=True)
total = 0
for name in sorted(os.listdir(KIT)):
    piece = os.path.splitext(name)[0]
    if piece in NOT_PICKED:
        continue
    im = Image.open(os.path.join(KIT, name)).convert("RGBA")
    if piece == "panel":
        im = navy_panel(im)
    if piece == "btn":
        im = yellow_button(im)
    path = os.path.join(OUT, f"{piece}.webp")
    im.save(path, quality=90, alpha_quality=100, method=6)
    total += os.path.getsize(path)
print(f"{len(os.listdir(OUT))} pictures, {total} bytes")
