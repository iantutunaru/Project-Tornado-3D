"""finals.py [id ...]: TOR-T27's hats from their checked cut-outs (r1/<id>_s11_final.png, cutout.py cut --trim) to what the
game loads, src/ui/pilot/hat_<id>.webp: trimmed to the hat, its longer side 320 px, WebP at quality 90 with its alpha. The
raw run r1/ stays out of git; each hat is re-made from jobs1.json with its seed (README.md). Prints each file's size."""
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "src", "ui", "pilot")
IDS = sys.argv[1:] or ["straw", "propeller", "crown"]  # the three picked (TOR-T27-Q8); name another to remake it
SIDE = 320
for hat in IDS:
    im = Image.open(os.path.join(HERE, "r1", f"{hat}_s11_final.png")).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
    k = SIDE / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = os.path.join(OUT, f"hat_{hat}.webp")
    im.save(out, "WEBP", quality=90, alpha_quality=100, method=6)
    print(f"{hat}: {im.width} x {im.height}, {os.path.getsize(out) / 1024:.1f} KB")
