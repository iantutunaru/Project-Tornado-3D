"""make_jobs2.py: round 2 (TOR-T03 chat 1). Run from the project's root; pictures go to the scratch folder.
jobs2_flat.json (--lora none): A and B again with a bigger head on a smaller body, and the start fact's pose test: one cat
(cats/C1.png) edited into a cheer and an alarm, two seeds each, to see whether it stays the same cat.
jobs2_kit.json (--lora tor/torui_1250.safetensors): the same cat in the kit's alien tech painting, as an edit alone
and as a style pass over it (denoise 0.70, 8 steps, as the kit's icons)."""
import json
import os

from make_jobs1 import FLAT, KEEP

HERE = os.path.dirname(os.path.abspath(__file__))
C1 = "art/hero/cats/C1.png"
CATS = {
    "A": "a huge round head, twice as wide as the shoulders, smooth round skull, gentle smile, a very short thin neck, "
         "tiny narrow sloping shoulders, bust portrait like a toy figure",
    "B": "a huge tall egg shaped alien head, a high bulging forehead narrowing to a small pointed chin, three times as "
         "wide as the neck, very large slanted eyes, a sly w shaped smile, a very short thin neck, tiny narrow "
         "shoulders, bust portrait like a toy figure",
}
SAME = ("Keep the same character from image 1 exactly: the same head shape, ears, antennae, grey skin, black eyes, "
        "outline, colours, size and place. Change only the pose and the expression: ")
POSES = {
    "cheer": "cheering with joy, both short arms raised high in the air, a big open happy smile, the eyes squeezed into "
             "happy upward curves",
    "alarm": "in alarm, both paws pressed to the cheeks, the black eyes opened even wider, a small round open mouth, the "
             "ears flattened sideways, the antennae sticking straight up",
}
KIT = ("glossy game icon painting, smooth shaded grey skin with a soft top highlight and a darker lower edge, a dark "
       "outline, a dim cyan rim light, alien sci-fi tech style, centred, on a plain pure white background, no text")

if __name__ == "__main__":
    flat = [{"name": f"{c}2_s{s}", "seed": s, "w": 1024, "h": 1024, "prompt": f"{KEEP}{w}, {FLAT}"}
            for c, w in CATS.items() for s in (11, 23, 37)]
    flat += [{"name": f"C1_{p}_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [C1], "prompt": f"{SAME}{w}. Plain pure white background, no text"}
             for p, w in POSES.items() for s in (11, 23)]
    words = "a bald grey alien cat with two antennae, pointed ears, very big solid black eyes and a tiny w shaped mouth"
    kit = [{"name": f"C1_kit_edit_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [C1],
            "prompt": f"torglossy, Repaint the character of image 1, the same shapes, pose and face kept: {words}, {KIT}"} for s in (11, 23)]
    kit += [{"name": f"C1_kit_pass_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [C1], "init": C1, "denoise": 0.7, "steps": 8,
             "prompt": f"torglossy, redraw image 1 exactly, every shape, edge and position kept the same: {words}, {KIT}"} for s in (11, 23)]
    for name, jobs in (("jobs2_flat", flat), ("jobs2_kit", kit)):
        with open(os.path.join(HERE, f"{name}.json"), "w", encoding="utf-8", newline="\n") as f:
            json.dump(jobs, f, indent=1)
        print(name, len(jobs))
