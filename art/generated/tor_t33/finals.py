"""finals.py <composed folder>: shrinks the cut pictures (r1/m/<option>_<piece>_mt.png, matte.py) and compose.py's
pictures into the sheet's folder, art/sheets/TOR-T33/s1/, as WebP at about three times their size on the sheet (the
phone's 3x screen). The tube's rival lane is the cyan one turned to a pale glass (compose.recolour to a light grey-blue);
the silver and bronze medals and the steel one for 4th are the gold one recoloured, so the four are one family.
Run from anywhere: python art/generated/tor_t33/finals.py <composed folder>."""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "sheets", "TOR-T33", "s1"))
M = os.path.join(HERE, "r1", "m")
KIT_STAR = os.path.normpath(os.path.join(HERE, "..", "..", "..", "src", "ui", "kit", "star.webp"))

# name on the sheet: (picture, longest side in px)
CUTS = {
    "plate": ("G_plate", 1024), "banner": ("N_banner", 1024), "clock": ("N_clock", 64), "tube_you": ("G_tube", 240),
    "socketK": ("N_socketK", 180), "starN1": ("N_starN1", 180), "socketN1": ("N_socketN1", 180),
    "starN2": ("N_starN2", 180), "socketN2": ("N_socketN2", 180),
    "again_11": ("G_again11", 128), "again_23": ("G_again23", 128), "note_11": ("G_note11", 128), "note_23": ("G_note23", 128),
    "noteoff_11": ("G_noteoff11", 128), "noteoff_23": ("G_noteoff23", 128),
    "medal_1": ("N_medal", 450),
}
for s in ("11", "23"):
    for c in ("blue", "orange", "locked"):
        CUTS[f"frame_{c}_{s}"] = (f"N_frame{c}{s}", 380)
COMPOSED = {"catsaucer": 450, "icon_face": 540, "icon_cow": 540, "icon_beam": 540,
            **{f"saucer_c{i}": 160 for i in range(5)}, **{f"crew_c{i}": 160 for i in range(5)}}


def fit(im, side):
    im = im.crop(im.getbbox()) if im.mode == "RGBA" else im
    k = side / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS) if k < 1 else im


def metal(im, tint, sat=0.15, gain=1.0):
    """The gold medal's metal as another metal: lightness kept, the colour pulled to `tint`."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    lum = a[..., :3] @ np.array([0.3, 0.59, 0.11])
    t = np.array([int(tint[i:i + 2], 16) for i in (1, 3, 5)], float)
    goldish = (a[..., 0] - a[..., 2] > 40) & (a[..., 1] - a[..., 2] > 10)  # the ribbon's cyan and white stay
    col = np.clip(lum[..., None] / 180 * t * gain, 0, 255)
    mix = col * (1 - sat) + lum[..., None] * sat
    a[..., :3] = np.where(goldish[..., None], mix, a[..., :3])
    return Image.fromarray(a.round().astype("uint8"), "RGBA")


def pale(im):
    """The rivals' lane: the cyan glow turned to a dim, pale glass."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    lum = a[..., :3] @ np.array([0.3, 0.59, 0.11])
    a[..., :3] = a[..., :3] * 0.25 + (lum[..., None] * np.array([0.85, 0.92, 1.0])) * 0.75
    a[..., 3] *= 0.8
    return Image.fromarray(a.round().clip(0, 255).astype("uint8"), "RGBA")


def save(im, name):
    im.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=90, method=6)


if __name__ == "__main__":
    composed = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    for name, (src, side) in CUTS.items():
        save(fit(Image.open(os.path.join(M, f"{src}_mt.png")).convert("RGBA"), side), name)
    gold = fit(Image.open(os.path.join(M, "N_medal_mt.png")).convert("RGBA"), 450)
    for name, tint, sat, gain in (("medal_2", "#c9d3dc", 0.3, 0.9), ("medal_3", "#d08a4e", 0.1, 1.0), ("medal_4", "#7d8893", 0.4, 0.72)):
        save(metal(gold, tint, sat, gain), name)
    save(pale(fit(Image.open(os.path.join(M, "G_tube_mt.png")).convert("RGBA"), 240)), "tube_rival")
    save(Image.open(KIT_STAR).convert("RGBA"), "starK")
    for name, side in COMPOSED.items():
        save(fit(Image.open(os.path.join(composed, f"{name}.png")), side), name)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"{len(os.listdir(OUT))} pictures, {total / 1024:.0f} KB, in {OUT}")
