"""Writes the job lists for sheet 1's kit pictures (TOR-T24-Q9, Q15): A space toy and B alien tech with torui at
step 1250 (TOR-T24-Q12), C the base model on A's prompts. Two seeds a piece."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
END = "centred, on a plain light grey background, no text, no letters"
TOY = "chunky glossy sci-fi toy style"
ALIEN = "alien sci-fi tech style"

A = {
    "btn": (f"a blank wide yellow glossy button with cut corners, a thick cream rim, small rivets and a cyan light "
            f"strip along the bottom edge, {TOY}", 1024, 512),
    "round": (f"a blank round glossy button shaped like a flying saucer seen from above, slate blue, a thick cream "
              f"rim with small rivets, {TOY}", 1024, 1024),
    "panel": (f"a blank dark navy blue glossy panel with cut corners, a thick white rim, panel seams and small "
              f"rivets at the corners, {TOY}", 1024, 1024),
    "dial": (f"a blank round gauge frame, a thick cream rim with small rivets around a dark navy blue face, no "
             f"hands, no numbers, {TOY}", 1024, 1024),
    "coin": (f"a gold space coin with a white rim and a small planet with a ring in the middle, {TOY}", 1024, 1024),
    "gear": (f"a white gear icon with a dark outline, {TOY}", 1024, 1024),
    "pause": (f"a white pause icon, two rounded upright bars side by side, with a dark outline, {TOY}", 1024, 1024),
    "sound": (f"a white loudspeaker icon with two sound waves, with a dark outline, {TOY}", 1024, 1024),
    "plus": (f"a round green glossy button with a white plus sign and a thick cream rim, {TOY}", 1024, 1024),
}
B = {
    "btn": (f"a blank wide button, a yellow glass face in a polished silver metal frame with cut corners, hex "
            f"pattern etched in the metal, a dim cyan glow at the edge, {ALIEN}", 1024, 512),
    "round": (f"a blank round button, a slate blue glass dome in a polished silver metal ring, a dim cyan glow, "
              f"{ALIEN}", 1024, 1024),
    "panel": (f"a blank panel, dark navy blue glass in a polished silver metal frame with cut corners, a hex "
              f"pattern etched in the frame, a dim cyan glow along the frame, {ALIEN}", 1024, 1024),
    "dial": (f"a blank round gauge, a polished silver metal ring around a dark navy blue glass face, no hands, no "
             f"numbers, {ALIEN}", 1024, 1024),
    "coin": (f"an alien gold coin with a silver metal rim and a hexagon emblem in the middle, {ALIEN}", 1024, 1024),
    "gear": (f"a white gear icon with a dark outline and a dim cyan glow, {ALIEN}", 1024, 1024),
    "pause": (f"a white pause icon, two rounded upright bars side by side, a dark outline, a dim cyan glow, {ALIEN}",
              1024, 1024),
    "sound": (f"a white loudspeaker icon with two sound waves, a dark outline, a dim cyan glow, {ALIEN}",
              1024, 1024),
    "plus": (f"a round green glass button in a silver metal ring with a white plus sign, {ALIEN}", 1024, 1024),
}


def jobs(kit):
    out = []
    for name, (p, w, h) in kit.items():
        for seed in (11, 23):
            out.append({"name": f"{name}_s{seed}", "prompt": f"torglossy, {p}, {END}", "seed": seed, "w": w, "h": h})
    return out


for tag, kit in (("A", A), ("B", B), ("C", A)):
    with open(os.path.join(HERE, f"jobs_{tag}.json"), "w", encoding="utf-8") as f:
        json.dump(jobs(kit), f, indent=1)
    print(tag, len(jobs(kit)))
