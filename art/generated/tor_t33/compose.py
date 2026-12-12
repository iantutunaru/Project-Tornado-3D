"""compose.py <poses folder> <out folder>: sets the hero cat into the painted saucers and the icon's scenes (TOR-T33-Q3 to
Q5). The cat is never painted by the image tool here: it comes from art/hero's poses as `python art/hero/pilot.py <folder>`
makes them (<folder>/poses/idle.png, cheer.png; 1024 squares, cut out), drawn under the cut saucer so the hull hides its
body and the dome's glass, see-through in the two-background cut (matte.py), lies over it.

Writes, into <out folder>:
- catsaucer.png: the logo's saucer (saucer_front) with the cheering cat in its dome.
- crew_c0.png to crew_c4.png: the race's side saucer recoloured to the racers' colours (the colours race.css's --race-c held before TOR-T33), the hero's
  idle in the cyan one and in each rival's a crew cat recoloured to its colour; saucer_c0.png to saucer_c4.png the same
  saucers empty, for option (a).
- icon_face.png, icon_beam.png: the icon's scenes with the cat set in (the cow's scene, icon_cow, has no cat).
Places are shares of each picture's own box (DOMES), read off the picks by eye and checked on look.png."""
import colorsys
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
# The racers' colours, race.css: the player's cyan first, then the four rivals'.
RACERS = ["#3fd0ff", "#ff6fa8", "#7be06a", "#ff9a3c", "#b58cff"]


def rgb(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def recolour(im, target, sat_min=0.35):
    """Every strongly coloured pixel near the painted cyan takes the target's hue and keeps its own lightness: the hull's
    lights and band. Greys (the silver hull, the glass) stay."""
    a = np.asarray(im.convert("RGBA")).astype(float) / 255
    out = a.copy()
    th, tl, ts = colorsys.rgb_to_hls(*rgb(target))
    flat = a[..., :3].reshape(-1, 3)
    res = out[..., :3].reshape(-1, 3)
    for i, (r, g, b) in enumerate(flat):
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        if s >= sat_min and 0.42 <= h <= 0.62:  # cyan to blue
            res[i] = colorsys.hls_to_rgb(th, l, min(1, s * (0.6 + 0.4 * ts / max(s, 1e-3))))
    out[..., :3] = res.reshape(a.shape[:2] + (3,))
    return Image.fromarray((out * 255).round().astype("uint8"), "RGBA")


def tint_cat(im, target):
    """A crew cat: the hero's grey skin (low saturation, mid lightness) takes the target's hue; the black eyes, the white
    shine, the pink ears and the teal rim stay, so it reads as the same kind of cat in another colour."""
    a = np.asarray(im.convert("RGBA")).astype(float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    lum = (mx + mn) / 2
    sat = np.where(mx - mn < 1e-6, 0, (mx - mn) / np.maximum(1 - np.abs(2 * lum - 1), 1e-6))
    skin = (sat < 0.18) & (lum > 0.28) & (lum < 0.93)
    t = np.array(rgb(target))
    # Multiply-like: the target scaled by the pixel's lightness, lifted so mid greys come out at the target's own value.
    k = np.clip(lum / 0.62, 0, 1.45)[..., None]
    col = np.clip(t * k + (k - 1).clip(0) * 0.5, 0, 1)
    w = np.clip((0.93 - lum) / 0.08, 0, 1) * np.clip((lum - 0.28) / 0.08, 0, 1)
    w = (w * skin)[..., None] * 0.85
    a[..., :3] = a[..., :3] * (1 - w) + col * w
    return Image.fromarray((a * 255).round().astype("uint8"), "RGBA")


def put_cat(saucer, cat, box, glass=0.22):
    """The cat scaled to box = (x, y, w, rim, floor) in shares of the saucer's size, laid into its dome. The cat stands in
    front of the cockpit's grey floor (TOR-T33-Q8): the glass is laid over it only above `floor`, the floor's back edge,
    and the hull's front lip at `rim` cuts it. The two-background cut
    leaves the painted dome solid (matte.py raises an enclosed face to opaque), so the glass is made here: the cat is
    clipped to the dome's own outline above the rim line (the hull in front hides the rest), the dome's paint laid over
    it at `glass` strength, and its shine and its dark outline over that at full strength."""
    W, H = saucer.size
    c = cat.crop(cat.getbbox())
    w = int(box[2] * W)
    c = c.resize((w, int(c.height * w / c.width)), Image.LANCZOS)
    rim = int(box[3] * H)
    layer = Image.new("RGBA", saucer.size, (0, 0, 0, 0))
    layer.alpha_composite(c, (int(box[0] * W - w / 2), int(box[1] * H)))
    s = np.asarray(saucer).astype(float)
    a = np.asarray(layer).astype(float)
    dome = np.zeros(s.shape[:2], bool)
    dome[:rim] = s[:rim, :, 3] > 250
    a[..., 3] *= dome
    out = saucer.copy()
    out.alpha_composite(Image.fromarray(a.round().astype("uint8")))
    lum = s[..., :3].mean(2)
    glassy = dome.copy()
    glassy[int(box[4] * H):] = False  # the cockpit's floor lies behind the cat
    over = np.where(glassy, glass, 0.0)
    over = np.where(glassy & (lum > 228), np.maximum(over, np.clip((lum - 228) / 20, 0, 1) * 0.55), over)  # the shine, the cat still seen
    over = np.where(glassy & (lum < 70), 1.0, over)  # the outline
    over *= a[..., 3] > 0
    top = np.dstack([s[..., :3], over * 255])
    out.alpha_composite(Image.fromarray(top.round().astype("uint8")))
    return out


def scene_cat(scene, cat, box, glass=0.28):
    """The icon's scenes are full bleed: the cat is drawn over the dome's inside, then the scene's own dome is laid over
    it at `glass` strength above the floor's back edge, so the glass's shine shows on the cat; the cat stands in front of
    the floor, cut at the rim (TOR-T33-Q9). box = (x, y, w, rim, floor)."""
    W, H = scene.size
    c = cat.crop(cat.getbbox())
    w = int(box[2] * W)
    c = c.resize((w, int(c.height * w / c.width)), Image.LANCZOS)
    rim = int(box[3] * H)
    layer = Image.new("RGBA", scene.size, (0, 0, 0, 0))
    layer.alpha_composite(c, (int(box[0] * W - w / 2), int(box[1] * H)))
    a = np.asarray(layer).copy()
    a[rim:, :, 3] = 0  # the hull, under the rim, stays in front
    out = scene.convert("RGBA")
    out.alpha_composite(Image.fromarray(a))
    # The scene's shine: the brightest pixels of the dome laid back over the cat.
    s = np.asarray(scene.convert("RGBA")).astype(float)
    shine = np.clip((s[..., :3].mean(2) - 200) / 40, 0, 1) * glass * 2.5
    shine[int(box[4] * H):] = 0
    sh = np.dstack([s[..., :3], np.clip(shine, 0, 1) * 255 * (np.asarray(layer)[..., 3] > 0)])
    out.alpha_composite(Image.fromarray(sh.astype("uint8")))
    return out


if __name__ == "__main__":
    poses, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    places = json.load(open(os.path.join(HERE, "places.json"), encoding="utf-8"))
    cut = lambda name: Image.open(os.path.join(HERE, places["cuts"][name])).convert("RGBA")
    idle = Image.open(os.path.join(poses, "poses", "idle.png")).convert("RGBA")
    cheer = Image.open(os.path.join(poses, "poses", "cheer.png")).convert("RGBA")

    put_cat(cut("saucer_front"), cheer, places["front"]).save(os.path.join(out, "catsaucer.png"))
    side = cut("saucer_side")
    side = side.resize((400, round(side.height * 400 / side.width)), Image.LANCZOS)  # shown at most 52 px wide
    for i, colour in enumerate(RACERS):
        hull = side if i == 0 else recolour(side, colour)
        hull.save(os.path.join(out, f"saucer_c{i}.png"))
        crew = idle if i == 0 else tint_cat(idle, colour)
        put_cat(hull, crew, places["side"]).save(os.path.join(out, f"crew_c{i}.png"))
    for name, pose in (("face", idle), ("beam", cheer)):
        scene = Image.open(os.path.join(HERE, places["scenes"][name]))
        scene_cat(scene, pose, places[name]).save(os.path.join(out, f"icon_{name}.png"))
    Image.open(os.path.join(HERE, places["scenes"]["cow"])).save(os.path.join(out, "icon_cow.png"))
    print("composed into", out)
