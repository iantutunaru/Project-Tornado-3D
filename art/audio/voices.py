"""TOR-T26: the farmer's cries for the listening page (TOR-T26-Q9), short pieces of real voices at their own pitch; the
page plays them faster, so higher, and the user picks how much. Picked by measurement only (short, voiced, one burst),
nobody has heard them. None of these files goes into git (TOR-T26-Q7).

HaelDB's "Male Grunt/Yelling sounds" (https://opengameart.org/content/male-gruntyelling-sounds, CC0 chosen of its two
licences) holds four men; Soundtrack Loops are the user's bought packs (TOR-T26-Q10).
"""
import os
import numpy as np
from sfx_make import PACKS, SL, SR, decode, fade, find, trim

MEN = {"A": ("Free yells, first man", ["1yell4", "1yell5", "1yell10", "1yell8", "1yell14"]),
       "B": ("Free yells, second man", ["2yell1", "2yell10", "2yell7", "2yell9", "2yell2"]),
       "C": ("Free yells, third man", ["3yell3", "3yell4", "3yell5", "3yell7", "3yell12"]),
       "D": ("Free yells, fourth man", ["yell12", "yell13", "yell3", "yell7", "yell8"])}
# (pack, file, from s, to s); None: the whole file.
BOUGHT = {"E": ("Your packs: hey, d'oh, uh, hum, cha", [("p", "VGP_TG_Hey", None, None), ("f", "SL Foley Sound Efrect Human Doh!", None, None),
                ("f", "SL Foley Sound Efrect Human Uh!", None, None), ("f", "SL Foley Sound Efrect Human Hum!", None, None),
                ("f", "SL Foley Sound Efrect Human Cha!", None, None)]),
          "F": ("Your packs: sung \"woah\"", [("v", "SL_Trap_Vocal_Chop_Woah_Oh_A_135bpm", 0, .63), ("v", "SL_Trap_Vocal_Chop_Woah_Oh_A_135bpm", 3.55, 4.18),
                ("v", "SL_Trap_Vocal_Chop_Woah_Oh_Deep_A_135bpm", 0, .62), ("v", "SL_EDM_Vocal_Chop_Uh_Oh_F_124bpm", 0, .9)]),
          "G": ("Your packs: gasps", [("s", "SL_Johann_Smit_110BPM_Gasp_01", None, None), ("s", "SL_Johann_Smit_110BPM_Gasp_02", None, None)])}


def voices(folder):
    o = {}
    for opt, (name, stems) in MEN.items():
        for i, stem in enumerate(stems, 1):
            y = trim(decode(os.path.join(folder, stem + ".wav")), -30, longest=.85)
            o[f"farmer_{opt}{i}"] = ("farmer", opt, name, y, "farmer", f"HaelDB, Male Grunt/Yelling sounds: {stem}", "CC0")
    for opt, (name, parts) in BOUGHT.items():
        for i, (pack, stem, a, b) in enumerate(parts, 1):
            y = decode(find(f"{PACKS}/{SL[pack]}", stem))
            if b is not None:
                y = fade(y[int(a * SR):int(b * SR)], 0.004, 0.06)
            y = trim(np.asarray(y), -30, longest=.9)
            o[f"farmer_{opt}{i}"] = ("farmer", opt, name, y, "farmer", f"{SL[pack].replace('Soundtrack Loops - ', 'Soundtrack Loops, ')}: {stem}", "bought pack")
    return o
