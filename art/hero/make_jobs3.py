"""make_jobs3.py: round 3 (TOR-T03 chat 1), all with --lora tor/torui_1250.safetensors. jobs3.json: A and B in the kit's
alien tech painting, as C was in round 2 (an edit of the flat cat), and C's two poses taken to the kit's painting two
ways: the flat pose repainted, and the kit cat posed. Run from the project's root."""
import json
import os

from make_jobs2 import KIT, POSES, SAME

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = "a bald grey alien cat with two antennae, pointed ears, very big solid black eyes and a tiny w shaped mouth"
PAINT = "torglossy, Repaint the character of image 1, the same shapes, pose and face kept: "

if __name__ == "__main__":
    jobs = [{"name": f"{c}1_kit_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [f"art/hero/cats/{c}1.png"],
             "prompt": f"{PAINT}{WORDS}, {KIT}"} for c in "AB" for s in (11, 23)]
    for p, w in POSES.items():
        jobs.append({"name": f"C1_{p}_painted", "seed": 23, "w": 1024, "h": 1024, "refs": [f"art/hero/cats/C1_{p}.png"],
                     "prompt": f"{PAINT}a bald grey alien cat with two antennae and pointed ears, {w}, {KIT}"})
        jobs.append({"name": f"C1_{p}_posed", "seed": 23, "w": 1024, "h": 1024, "refs": ["art/hero/cats/C1_kit.png"],
                     "prompt": f"torglossy, {SAME}{w}. Plain pure white background, no text"})
    with open(os.path.join(HERE, "jobs3.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
