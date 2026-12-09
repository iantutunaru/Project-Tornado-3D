"""Joins phone-sized shots into one contact sheet, a grid read left to right (TOR-T12's sheets).

Usage: python tools/contact_sheet.py <out.png> <shot.png> [<shot.png> ...] [--cols 4] [--width 390] [--gap 8]
       [--labels "first|second|..."]
Each shot is scaled to --width pixels wide (its height kept in proportion), laid in --cols columns on a light grey
ground with --gap pixels between; --labels puts one line of text under each shot, in order. Fails, writing nothing,
when a shot is missing, the shots differ in size, or the labels are not one per shot.
"""
import argparse
import sys

from PIL import Image, ImageDraw, ImageFont

LABEL_H = 34  # pixels of label band under each shot


def font(size):
    for name in ("arial.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("out")
    p.add_argument("shots", nargs="+")
    p.add_argument("--cols", type=int, default=4)
    p.add_argument("--width", type=int, default=390)
    p.add_argument("--gap", type=int, default=8)
    p.add_argument("--labels")
    a = p.parse_args(argv)
    labels = a.labels.split("|") if a.labels is not None else None
    if labels is not None and len(labels) != len(a.shots):
        sys.exit(f"contact_sheet: {len(labels)} labels for {len(a.shots)} shots")
    try:
        imgs = [Image.open(s).convert("RGB") for s in a.shots]
    except OSError as e:
        sys.exit(f"contact_sheet: {e}")
    sizes = {im.size for im in imgs}
    if len(sizes) != 1:
        sys.exit(f"contact_sheet: the shots differ in size: {sorted(sizes)}")
    w0, h0 = imgs[0].size
    w, h = a.width, round(h0 * a.width / w0)
    cols = min(a.cols, len(imgs))
    rows = -(-len(imgs) // cols)
    lh = LABEL_H if labels else 0
    sheet = Image.new("RGB", (cols * w + (cols + 1) * a.gap, rows * (h + lh) + (rows + 1) * a.gap), (210, 214, 219))
    draw = ImageDraw.Draw(sheet)
    f = font(18)
    for i, im in enumerate(imgs):
        r, c = divmod(i, cols)
        x, y = a.gap + c * (w + a.gap), a.gap + r * (h + lh + a.gap)
        sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        if labels:
            draw.text((x + 4, y + h + 7), labels[i], fill=(20, 24, 28), font=f)
    sheet.save(a.out, optimize=True)
    print(f"{a.out}: {len(imgs)} shots, {sheet.size[0]}x{sheet.size[1]}")


if __name__ == "__main__":
    main(sys.argv[1:])
