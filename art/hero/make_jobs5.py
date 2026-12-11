"""make_jobs5.py: round 5 (TOR-T03 chat 1), --lora tor/torui_1250.safetensors: round 4's picked cheers and sulks in the
kit's painting, each the flat pose repainted."""
import json
import os

from make_jobs2 import KIT
from make_jobs3 import PAINT

HERE = os.path.dirname(os.path.abspath(__file__))
FACE = {"cheer": "arms raised high, a big open happy smile", "sulk": "arms crossed, half closed eyes, a small frown"}

if __name__ == "__main__":
    jobs = [{"name": f"{n}_kit", "seed": 23, "w": 1024, "h": 1024, "refs": [f"art/hero/cats/{n}.png"],
             "prompt": f"{PAINT}a bald grey alien cat with two antennae and pointed ears, {FACE[n.split('_')[1]]}, {KIT}"}
            for n in ("A1_cheer", "A1_sulk", "B1_cheer", "B1_sulk", "C1_sulk")]
    with open(os.path.join(HERE, "jobs5.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
