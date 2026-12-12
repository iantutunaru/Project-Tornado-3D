"""Copied from ../tor_t24_kit/matte.py (a985e78) for TOR-T33; only HALO_FREE differs: the option "N" holds the pieces
whose prompts asked no glow, "G" the glowing ones.

matte.py <pick> <black> <white> <out.png>: a cut-out from two edits of one pick, the same picture on flat pure
black and on flat pure white (make_matte_jobs.py). Per pixel alpha = 1 - (white - black) / 255, averaged over the
three channels; colour = black / alpha, so glows and soft shadows stay as see-through pixels and no background grey
is left. A haze floor measured in the picture's border is taken off alpha first. The edits re-light glossy faces a little (a white face a few levels darker on black), which leaves an
enclosed face slightly see-through: inside the object's outline (pixels the border cannot reach through alpha
below 0.95), alpha above 0.5 is raised to 1; the solid object takes the pick's own colour, all but a 3 px rim.
Prints the drift between the edits and the pick (shift, mean difference on the solid object); exit 1 when either
edit is shifted against the pick or the solid object differs by more than --max-drift levels.

matte.py --picks picks.json: every pick, from r1/m/<option>_<piece>_k.png and _w.png to r1/m/<option>_<piece>_mt.png;
exit 1 when any of them drifts. Options in HALO_FREE lose the light halo the black edit adds (--no-halo for one).
Lone specks are cleared by a 33 px average of alpha."""
import argparse
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


# Options whose prompts asked for no glow round the piece: their halo goes (TOR-T33: "N").
HALO_FREE = {"N"}


def load(p):
    return np.asarray(Image.open(p).convert("RGB")).astype(float)


def shift(a, b):
    """The whole-pixel shift of b against a, by phase correlation of their gradient pictures."""
    ga, gb = (np.hypot(*np.gradient(x.mean(2))) for x in (a, b))
    f = np.fft.ifft2(np.fft.fft2(ga - ga.mean()) * np.conj(np.fft.fft2(gb - gb.mean())))
    y, x = np.unravel_index(np.argmax(np.abs(f)), f.shape)
    h, w = ga.shape
    return (int(y if y < h / 2 else y - h), int(x if x < w / 2 else x - w))


def matte(pick, black, white, out, max_drift, no_halo=False):
    """Writes out; returns None, or a line naming the drift past the limit."""
    o, k, w = load(pick), load(black), load(white)
    if k.shape == w.shape and k.shape != o.shape and k.shape[0] == k.shape[1]:
        # make_matte_jobs.py centred a wide pick on a square: crop the edits back to it.
        y0, x0 = (k.shape[0] - o.shape[0]) // 2, (k.shape[1] - o.shape[1]) // 2
        k, w = (x[y0:y0 + o.shape[0], x0:x0 + o.shape[1]] for x in (k, w))
    if not (o.shape == k.shape == w.shape):
        return f"sizes differ: {o.shape} {k.shape} {w.shape}"
    alpha = np.clip(1 - (w - k).mean(2) / 255, 0, 1)
    # The two edits' backgrounds are not exactly flat: a mottled haze of 1 to 4 % alpha everywhere, which would
    # widen the crop and grey the ground. The floor is the haze's 99th percentile in a 24 px frame, plus 1 %.
    frame = np.concatenate([alpha[:24].ravel(), alpha[-24:].ravel(), alpha[:, :24].ravel(), alpha[:, -24:].ravel()])
    floor = min(0.08, float(np.percentile(frame, 99)) + 0.01)
    alpha = np.clip((alpha - floor) / (1 - floor), 0, 1)
    solid = alpha > 0.95
    # The edits relight glossy rims too, so a face's ring can sit at 80 to 95 %: the enclosure is drawn at 80 %.
    ring = alpha > 0.8
    pad = Image.new("L", (alpha.shape[1] + 2, alpha.shape[0] + 2), 0)
    pad.paste(Image.fromarray(np.where(ring, 255, 0).astype("uint8")), (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    inside = np.asarray(pad)[1:-1, 1:-1] != 128
    raise_ = inside & (alpha > 0.5)
    alpha = np.where(raise_, 1.0, alpha)
    colour = np.where(alpha[..., None] > 0.004, k / np.maximum(alpha[..., None], 1e-3), 0).clip(0, 255)
    # Relit rims read 80 to 95 % where the pick is solid: 50 to 90 % is stretched to 50 to 100 %, so a rim is solid
    # and glows and shadows below 50 % keep their strength (the colour above was divided by the measured alpha).
    alpha = np.where(alpha >= 0.5, np.clip(0.5 + (alpha - 0.5) * 1.25, 0, 1), alpha)
    # Inside the solid object, more than 3 px from any see-through pixel, the pick's own pixels are the truest
    # colour (the edits re-light glossy faces and speckle where they disagree); only the rim takes black / alpha.
    core = Image.fromarray(np.where(alpha >= 0.999, 255, 0).astype("uint8")).filter(ImageFilter.MinFilter(7))
    # A feathered switch (a 2 px blur of the core), so no hard step shows where the pick meets the rim.
    wgt = np.asarray(core.filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255
    wgt = np.where(np.asarray(core)[..., None] > 0, np.maximum(wgt, 0.5), wgt * (alpha[..., None] >= 0.999))
    colour = o * wgt + colour * (1 - wgt)
    sk, sw = shift(o, k), shift(o, w)
    dk, dw = np.abs(o - k)[solid].mean(), np.abs(o - w)[solid].mean()
    print(f"{out}: shift black {sk} white {sw}; drift on the solid object black {dk:.1f} white {dw:.1f}; "
          f"raised inside {int(raise_.sum())} px; haze floor {floor:.3f}")
    if no_halo:
        # The black edit blooms light pieces into a pale halo the pick never had: outside the outline, light
        # see-through pixels go; dark ones (the soft shadow) stay. Only for options whose prompt asked no glow.
        light = colour.mean(2) > 140
        alpha = np.where(~inside & (alpha < 0.5) & light, 0.0, alpha)
    # Lone specks of haze above the floor (a few pixels far from the object) would set the crop: a pixel stays only
    # where the alpha averaged over 33 x 33 px reaches 3 %.
    area = Image.fromarray((alpha * 255).round().astype("uint8")).filter(ImageFilter.BoxBlur(16))
    alpha = np.where(np.asarray(area) >= 8, alpha, 0.0)
    im = Image.fromarray(np.dstack([colour, alpha * 255]).round().astype("uint8"))
    im = im.crop(im.getbbox())
    im.save(out)
    if sk != (0, 0) or sw != (0, 0) or max(dk, dw) > max_drift:
        return f"DRIFT: {out} (shift {sk} {sw}, drift {dk:.1f} {dw:.1f}, limit {max_drift})"
    return None


if __name__ == "__main__":
    import json
    import os

    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="*", help="pick black white out")
    ap.add_argument("--picks")
    ap.add_argument("--max-drift", type=float, default=20.0)
    ap.add_argument("--no-halo", action="store_true")
    a = ap.parse_args()
    if a.picks:
        runs = []
        for opt, pieces in json.load(open(a.picks, encoding="utf-8")).items():
            for piece, src in pieces.items():
                m = os.path.join(here, "r1", "m", f"{opt}_{piece}")
                runs.append((os.path.join(here, src + ".png"), m + "_k.png", m + "_w.png", m + "_mt.png",
                             a.max_drift, opt in HALO_FREE))
    elif len(a.files) == 4:
        runs = [tuple(a.files) + (a.max_drift, a.no_halo)]
    else:
        sys.exit("give pick black white out, or --picks picks.json")
    bad = [r for r in (matte(*run) for run in runs) if r]
    for line in bad:
        print(line)
    sys.exit(1 if bad else 0)
