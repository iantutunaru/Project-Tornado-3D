"""make_jobs4.py: round 4 (TOR-T03 chat 1), --lora none. The sulk for all three flat cats and the cheer for A and B (C's is
round 2's), so each candidate is judged on the win and the fail card by its own reaction. Two seeds each."""
import json
import os

from make_jobs2 import POSES, SAME

HERE = os.path.dirname(os.path.abspath(__file__))
SULK = ("sulking, arms crossed over the chest, the black eyes half closed by flat heavy eyelids and looking away to the "
        "side, a small downturned frown, the ears drooping down, the antennae bent and hanging")

if __name__ == "__main__":
    jobs = [{"name": f"{c}1_{p}_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [f"art/hero/cats/{c}1.png"],
             "prompt": f"{SAME}{w}. Plain pure white background, no text"}
            for c, poses in (("A", ("cheer", "sulk")), ("B", ("cheer", "sulk")), ("C", ("sulk",)))
            for p in poses for s in (11, 23) for w in ({**POSES, "sulk": SULK}[p],)]
    with open(os.path.join(HERE, "jobs4.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
