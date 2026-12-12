"""make_jobs1.py -> jobs1.json: TOR-T27's six hat candidates (TOR-T27-Q7), two seeds each, from words only, in the kit's
painting (run with comfy_gen.py jobs1.json --lora tor/torui_1250.safetensors --out art/generated/tor_t27/r1, from the
project's root). Each hat alone, seen from the front and a little above, one bright solid colour, a thick dark teal
outline like the cat's, on plain light grey, so the flood fill from the edges cuts it."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
END = ("cute cartoon game item, thick dark teal outline, soft glossy painted highlight, front view seen slightly from "
       "above, centred, small in the middle of the picture, on a plain flat light grey background, no shadow, no text")
HATS = {
    "straw": "torglossy, a little straw farmer hat with a wide round brim and a red band, bright golden yellow straw",
    "propeller": "torglossy, a little propeller beanie cap in bright segments of yellow, blue and green with a red "
                 "propeller on a short stalk at its top",
    "tophat": "torglossy, a little black top hat with a bright magenta band, tall and narrow",
    "crown": "torglossy, a little golden crown with five points, each point tipped with a round red gem",
    "flowers": "torglossy, a little ring of bright flowers, pink and yellow daisies with green leaves, a flower crown",
    "party": "torglossy, a little party hat, a tall cone in bright orange with white polka dots and a yellow pompom on "
             "its tip",
}
jobs = [{"name": f"{k}_s{seed}", "prompt": f"{v}, {END}", "seed": seed, "w": 1024, "h": 1024}
        for k, v in HATS.items() for seed in (11, 23)]
json.dump(jobs, open(os.path.join(HERE, "jobs1.json"), "w", encoding="utf-8"), indent=1)
print(len(jobs), "jobs")
