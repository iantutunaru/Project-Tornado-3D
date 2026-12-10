"""cut_font.py <out.woff>: the kit's typeface for the build (TOR-T24-Q13, Q17): Fredoka cut to Latin, its width fixed at
100 and its weight kept from 500 to 700. Needs fonttools (pip). The licence (OFL 1.1, no reserved name) goes beside it."""
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "sheets", "TOR-T24", "fonts", "fredoka", "Fredoka.ttf")
CHARS = [*range(0x20, 0x7F), 0xA0, 0xB7, 0xD7, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2212]

font = TTFont(SRC)
missing = [hex(c) for c in CHARS if c not in font.getBestCmap()]
if missing:
    sys.exit(f"Fredoka has no glyph for {missing}")
options = subset.Options()
options.notdef_outline = True
options.name_IDs = ["*"]
cutter = subset.Subsetter(options)
cutter.populate(unicodes=CHARS)
cutter.subset(font)
font = instancer.instantiateVariableFont(font, {"wdth": 100, "wght": (500, 700)})
font.flavor = "woff"
font.save(sys.argv[1])
widths = {font["hmtx"][font.getBestCmap()[ord(d)]][0] for d in "0123456789"}
print(f"{os.path.getsize(sys.argv[1])} bytes, {len(font.getGlyphOrder())} glyphs, digit widths {sorted(widths)}")
