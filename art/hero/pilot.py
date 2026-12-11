"""pilot.py: the picked cat's parts, faces and four reactions (TOR-T03 chat 2), all from painted pictures in this folder.
  python art/hero/pilot.py <out folder>     parts/*.png, the puppet's pieces on the 1024 square; poses/*.png, the four poses, two with the eyes shut, and the cheer's frames
The idle picture gives the head, ears, antennae, eyes and mouth (layers.py); torso.png the body with no arms; alarm.png the
two paws; cheer.png, alarm.png and sulk.png the mouths, the happy eyes and the crossed arms.   python art/hero/pilot.py --noses <png> [...]   exit 1 when a pose has no nose
The sulk's eyelids and the
blink are drawn here, since the image tool painted lids as boxes. The poses are the parts put together, but for the cheer,
which is its painted picture."""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import layers as L

HERE = os.path.dirname(os.path.abspath(__file__))
INK = (0, 42, 38, 255)


def under(rgb, reach, pts, name):
    """What stands below the head in a posed picture, carried on a little under the head."""
    ground = L.flood(rgb.min(2) > 225, L.edge_seeds())
    wide = L.round_grow(L.inside(rgb, 512, 560), L.OUT)
    m = L.flood(~ground & ~wide, pts)
    if not 20000 < m.sum() < 250000:
        sys.exit(f"{name}: {m.sum()} px, not one part")
    keep = m & ~L.round_grow(wide, 3)
    col, have = L.carry(rgb, keep, L.round_grow(wide, 3) & reach, 110)
    return L.unmix(rgb, col, keep, ground), np.where(m, L.alpha_of(rgb, m | have, ground), L.soft(have, 0.6))


def cheer_arms(rgb):
    """The painted cheer's body in three: the chest and the two arms, each arm on its own side (the user on the motion page: the
    turned paws were too thick and sat on the wrong sides). An arm turns round its armpit, the notch at (285, 842) and its
    mirror. Its inner side, hidden by the head in the picture, is carried on and gets the outline, so a turned arm is closed
    all round; below that the chest and the arm run on past each other, the skin there being one flat grey."""
    ground = L.flood(rgb.min(2) > 225, L.edge_seeds())
    wide = L.round_grow(L.inside(rgb, 512, 460), L.OUT)  # seeded above its nose, a dark spot
    m = L.round_grow(L.inside(rgb, 512, 900), L.OUT - 2) & ~ground & ~wide
    if not 60000 < m.sum() < 250000:
        sys.exit(f"cheer_arms: {m.sum()} px, not the body with its arms")
    yy, xx = np.mgrid[0:L.N, 0:L.N]
    keep = m & ~L.round_grow(wide, 3)
    out = {}
    cut = lambda x: 326 - (852 - yy) * 0.2 - x  # where the arm ends at the shoulder
    for side, x in (("L", xx), ("R", L.N - 1 - xx)):
        rim = (222 + (yy - 462) * 0.44 - x) * 0.915  # how far inside the arm's hidden inner edge
        hid = L.round_grow(wide, 3) & (yy > 440) & (yy < 800) & (rim > -2) & (x > 120)
        col, have = L.carry(rgb, keep, hid, 140)
        a = np.where(m, L.alpha_of(rgb, m | have, ground), L.soft(have, 0.6))
        col = L.unmix(rgb, col, keep, ground)
        dark = np.clip((14 - rim) / 2, 0, 1) * np.clip((720 - yy) / 40, 0, 1) * hid
        col = col * (1 - dark[..., None]) + np.array(INK[:3]) * dark[..., None]
        a = np.where(yy > 862, 0, np.where(yy > 700, a * np.clip(cut(x) / 12, 0, 1), a * (x < 512)))
        out[f"arm{side}"] = (col, a)
    col, have = L.carry(rgb, keep, L.round_grow(wide, 3) & L.ellipse(512, 760, 230, 110), 110)
    a = np.where(m, L.alpha_of(rgb, m | have, ground), L.soft(have, 0.6))
    d = np.maximum(cut(xx), cut(L.N - 1 - xx))
    out["chest"] = (L.unmix(rgb, col, keep, ground), a * np.where(yy > 862, 1, np.clip((64 - d) / 12, 0, 1) * (yy > 660)))
    return out


def paw(rgb, x, y, name):
    ground = L.flood(rgb.min(2) > 225, L.edge_seeds())
    m = L.round_grow(L.inside(rgb, x, y), L.OUT - 4) & ~ground
    if not 8000 < m.sum() < 60000:
        sys.exit(f"{name}: {m.sum()} px, not a paw")
    return L.unmix(rgb, rgb, m, ground), L.alpha_of(rgb, m, ground)


def patch(rgb, skin, x, y, rx, ry):
    """A piece of a posed face with a soft edge, its skin brought to the bare head's shade."""
    ring = L.ellipse(x, y, rx, ry) & ~L.ellipse(x, y, rx - 8, ry - 8)
    return rgb + (np.median(skin[ring], 0) - np.median(rgb[ring], 0)), np.clip(L.soft(L.ellipse(x, y, rx - 4, ry - 4), 4), 0, 1)


def drawn(skin, strokes, cover=None):
    """Dark strokes with round ends (4 times the size, then shrunk), over a piece of the bare head's skin."""
    k = 4
    im = Image.new("L", (L.N * k, L.N * k), 0)
    d = ImageDraw.Draw(im)
    for pts, w in strokes:
        d.line([(x * k, y * k) for x, y in pts], fill=255, width=int(w * k), joint="curve")
        for x, y in (pts[0], pts[-1]):
            d.ellipse([(x - w / 2) * k, (y - w / 2) * k, (x + w / 2) * k, (y + w / 2) * k], fill=255)
    a = np.asarray(im.resize((L.N, L.N), Image.LANCZOS)).astype(float) / 255
    base = cover if cover is not None else np.zeros_like(a)
    col = skin * (1 - a[..., None]) + np.array(INK[:3]) * a[..., None]
    return col, np.maximum(a, base)


# The image tool dropped the cat's nose from these (the user saw it on the alarm): where the cheer's own nose is set back.
NOSES = {"alarm": (512, 566), "frame_low": (509, 558), "frame_wide": (512, 564), "frame_level": (512, 572), "frame_cheer2": (515, 538)}


def picture(name):
    rgb = L.load(os.path.join(HERE, "pilot", f"{name}.png"))
    if name in NOSES:
        src = L.load(os.path.join(HERE, "pilot", "cheer.png"))
        ys, xs = np.where(src[530:572, 480:545].max(2) < 60)  # the cheer's nose, a dot by itself above the mouth
        cx, cy = round(xs.mean()) + 480, round(ys.mean()) + 530
        x, y = NOSES[name]
        bit, to = np.s_[cy - 17:cy + 18, cx - 24:cx + 25], np.s_[y - 17:y + 18, x - 24:x + 25]
        yy, xx = np.mgrid[-17:18, -24:25]
        a = np.clip(1.6 - 1.6 * np.hypot(xx / 24, yy / 17), 0, 1)[..., None]
        piece = src[bit] + (np.median(rgb[to], (0, 1)) - np.median(src[bit], (0, 1)))
        rgb[to] = rgb[to] * (1 - a) + piece * a
    return rgb


def nose(path):
    """The width of the first dark mark met going down the middle of the face: a nose is 14 to 44 px wide, a mouth wider."""
    im = Image.new("RGBA", (L.N, L.N), (176, 178, 182, 255))
    im.alpha_composite(Image.open(path).convert("RGBA"))
    dark = np.asarray(im.convert("RGB")).max(2) < 70
    rows = np.where(dark[520:660, 506:519].any(1))[0]
    if not len(rows):
        return 0
    row = dark[520 + rows[0] + 7]
    x = 512 if row[512] else int(np.argmin(np.where(row, abs(np.arange(L.N) - 512), 9999)))
    a = b = x
    while row[a - 1]:
        a -= 1
    while row[b + 1]:
        b += 1
    return b - a + 1


def arc(x, y, rx, ry, a0, a1):
    t = np.radians(np.linspace(a0, a1, 40))
    return list(zip(x + rx * np.cos(t), y + ry * np.sin(t)))


def build(out):
    parts, poses = os.path.join(out, "parts"), os.path.join(out, "poses")
    os.makedirs(poses, exist_ok=True)
    L.cut(os.path.join(HERE, "cats/C1_kit.png"), parts)
    pic = {n: picture(n) for n in ("torso", "cheer", "alarm", "sulk")}
    L.save(parts, "torso", *under(pic["torso"], L.ellipse(512, 760, 180, 150), [(512, 900)], "torso"))
    L.save(parts, "crossed", *under(pic["sulk"], L.ellipse(512, 760, 180, 150), [(512, 900), (512, 830)], "crossed"))
    for n, part in cheer_arms(pic["cheer"]).items():
        L.save(parts, n, *part)
    L.save(parts, "pawL", *paw(pic["alarm"], 290, 770, "pawL"))
    L.save(parts, "pawR", *paw(pic["alarm"], 734, 770, "pawR"))
    skin = np.asarray(Image.open(os.path.join(parts, "head.png")).convert("RGB")).astype(float)
    L.save(parts, "happyL", *patch(pic["cheer"], skin, 367, 520, 92, 52))
    L.save(parts, "happyR", *patch(pic["cheer"], skin, 657, 520, 92, 52))
    L.save(parts, "laugh", *patch(pic["cheer"], skin, 512, 630, 106, 96))
    L.save(parts, "gasp", *patch(pic["alarm"], skin, 512, 622, 66, 84))
    L.save(parts, "frown", *patch(pic["sulk"], skin, 512, 608, 52, 42))
    yy, xx = np.mgrid[0:L.N, 0:L.N]
    for k, (x, y, rx, ry), s in (("L", L.FACE["eyeL"], 1), ("R", L.FACE["eyeR"], -1)):
        L.save(parts, f"shut{k}", *drawn(skin, [(arc(x, y - 18, 66, 44, 20, 160), 17)]))
        line = lambda px: y - 16 + s * (px - x) * 0.16  # the lid's edge, lower towards the nose
        lid = L.soft(L.ellipse(x, y, rx, ry) & (yy < line(xx)), 1)
        L.save(parts, f"lid{k}", *drawn(skin, [([(x - 84, line(x - 84)), (x + 84, line(x + 84))], 17)], lid))

    def get(n, turn=0, at=(0, 0), shift=(0, 0), big=1.0):
        im = Image.open(os.path.join(parts, f"{n}.png"))
        if big != 1.0:
            w = round(L.N * big)
            b = im.convert("RGBa").resize((w, w), Image.LANCZOS).convert("RGBA")
            im = Image.new("RGBA", (L.N, L.N))
            im.paste(b, (round(at[0] * (1 - big)), round(at[1] * (1 - big))))
        if turn or shift != (0, 0):
            im = im.convert("RGBa").rotate(turn, Image.BICUBIC, center=at, translate=shift).convert("RGBA")
        return im

    def put(name, items):
        im = Image.new("RGBA", (L.N, L.N))
        for it in items:
            im.alpha_composite(it)
        im.save(os.path.join(poses, f"{name}.png"))

    ears = lambda a, b: [get("antL", b, (398, 262)), get("antR", -b, (622, 262)), get("earL", a, (288, 372)), get("earR", -a, (736, 372))]
    put("idle", ears(0, 0) + [get("body"), get("head"), get("eyeL"), get("eyeR"), get("mouth")])
    put("blink", ears(0, 0) + [get("body"), get("head"), get("shutL"), get("shutR"), get("mouth")])
    put("alarm", ears(24, -14) + [get("torso"), get("head"), get("eyeL", big=1.1, at=(365, 510)), get("eyeR", big=1.1, at=(658, 510)),
                                  get("gasp"), get("pawL"), get("pawR")])
    put("sulk", ears(52, 34) + [get("crossed"), get("head"), get("eyeL"), get("eyeR"), get("lidL"), get("lidR"), get("frown")])
    put("sulk_blink", ears(52, 34) + [get("crossed"), get("head"), get("shutL"), get("shutR"), get("frown")])
    for n in ("cheer", "frame_duck", "frame_low", "frame_level", "frame_wide", "frame_cheer2"):  # as painted, cut off the white
        rgb = picture(n)
        ground = L.flood(rgb.min(2) > 225, L.edge_seeds())
        L.save(poses, n, L.unmix(rgb, rgb, ~ground, ground), L.alpha_of(rgb, ~ground, ground))


if __name__ == "__main__":
    if sys.argv[1] == "--noses":
        wide = {f: nose(f) for f in sys.argv[2:]}
        for f, w in wide.items():
            print("OK  " if 14 <= w <= 44 else "FAIL", os.path.basename(f), f"first dark mark {w} px wide")
        sys.exit(0 if wide and all(14 <= w <= 44 for w in wide.values()) else 1)  # no picture read is a fail too
    build(sys.argv[1])
    print("parts", len(os.listdir(os.path.join(sys.argv[1], "parts"))), "poses", len(os.listdir(os.path.join(sys.argv[1], "poses"))))
