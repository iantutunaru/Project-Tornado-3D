"""make_jobs6.py: the cabin behind the cat (the user, 2026-12-11: "can we also get a 2D background of inside the saucer
(like a cabin?)"), from words alone, --lora tor/torui_1250.safetensors. Three cabins, the middle left plain and dark so a
grey cat reads on it."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
END = ("seen straight from the front, symmetrical, the middle empty, dark and calm, no people, no animals, no characters, "
       "soft dim light, game background painting, full bleed edge to edge, no border, no text, no letters")
CABINS = {
    "deck": "the inside of a small flying saucer's cockpit, dark navy blue metal walls with polished silver ribs, rows of "
            "small glowing cyan buttons and round screens on the left and right sides, a padded seat back in the middle",
    "dome": "the inside of a small flying saucer's cockpit under a big round glass dome, a deep blue evening sky with a few "
            "stars behind the glass, a curved silver window frame, a low dark control desk with cyan lights along the bottom",
    "den": "the inside of a small flying saucer's cabin furnished by a cat, dark navy blue metal walls, a carpeted cat tower "
           "on the left, a hanging toy fish and a ball of yarn on a shelf on the right, a round porthole, a few cyan lights",
}

if __name__ == "__main__":
    jobs = [{"name": f"cabin_{n}_s{s}", "seed": s, "w": 1024, "h": 1024, "prompt": f"torglossy, {w}, {END}"}
            for n, w in CABINS.items() for s in (11, 23)]
    with open(os.path.join(HERE, "jobs6.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
