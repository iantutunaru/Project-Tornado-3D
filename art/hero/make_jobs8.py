"""make_jobs8.py: round 8 (TOR-T03 chat 2), --lora tor/torui_1250.safetensors: the puppet's body with no arms, and the
cheer's frames between the idle and the raised arms (round 7's f1 ducked with uneven eyes; its f2 and cheer hold)."""
import json
import os

from make_jobs7 import END, KEEP

HERE = os.path.dirname(os.path.abspath(__file__))
IDLE, CHEER = "art/hero/cats/C1_kit.png", "art/hero/pilot/cheer.png"
HAPPY = "both eyes happily closed as two matching thick black upward arcs, "
JOBS = {
    "torso": (IDLE, "the cat has no arms and no paws at all, its body under the head is one smooth plain grey rounded bell "
                    "shape like a chess pawn, with no lines on it."),
    "duck": (IDLE, "the cat crouches before a jump: the body squashed low and wide, both paws pressed flat on the ground in front, "
                   + HAPPY + "a small closed smile."),
    "half": (CHEER, "both arms are lower, held out diagonally to the sides at shoulder height, the mouth a smaller open smile."),
    "waveL": (CHEER, "both raised arms lean to the left side of the picture, as in a wave."),
    "waveR": (CHEER, "both raised arms lean to the right side of the picture, as in a wave."),
    "high": (CHEER, "both arms stretched straight up as high as they go, close to the ears."),
}

if __name__ == "__main__":
    jobs = [{"name": f"{n}_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": [ref], "prompt": KEEP + w + END}
            for n, (ref, w) in JOBS.items() for s in (11, 23, 37)]
    with open(os.path.join(HERE, "jobs8.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
