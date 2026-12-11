"""make_jobs1.py: the first cats (TOR-T03 chat 1). Crops the cat out of the user's sketch (references/sketch-cat.png) and
writes jobs1.json: three candidates inside TOR-T03-Q5's list, each twice from the sketch and the words, twice from the
words alone, in flat colours with a bold outline. Run from the project's root:
comfy_gen.py art/hero/jobs1.json --lora none --out <scratch>/r1"""
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REF = "art/hero/references/sketch-cat.png"  # job paths are read from the project's root
FLAT = ("flat colour cartoon illustration, bold even dark navy outline, two flat tones of grey, no gradients, "
        "seen straight from the front, centred, on a plain pure white background, no text")
KEEP = ("a grey man alien fused with a cat: completely hairless smooth pale grey skin, no fur, no whiskers, a large "
        "head, two pointed cat ears, two thin antennae with round knobs standing up between the ears, two very big "
        "solid black oval eyes each with one small white shine and no iris, a tiny w shaped cat mouth, ")
CATS = {
    "A": "a round head as wide as it is tall, a slim neck, small narrow shoulders, head and shoulders portrait",
    "B": "a tall egg shaped alien head, a high bulging forehead narrowing to a small pointed chin, the eyes slanted "
         "and huge, a very thin neck, narrow shoulders, head and shoulders portrait",
    "C": "a wide chubby squashed head like a bun with soft round cheeks, the eyes far apart, short ears, no neck, "
         "small round shoulders, cute and smug, head and shoulders portrait",
}

if __name__ == "__main__":
    im = Image.open(os.path.join(HERE, "references", "sketch-2026-12-10.png")).convert("RGB")
    im.crop((625, 237, 797, 409)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(HERE, "references", "sketch-cat.png"))
    jobs = []
    for c, words in CATS.items():
        for seed in (11, 23):
            jobs.append({"name": f"{c}_ref_s{seed}", "seed": seed, "refs": [REF], "w": 1024, "h": 1024,
                         "prompt": f"Turn the rough sketch in image 1 into a finished character: {KEEP}{words}, {FLAT}"})
        for seed in (11, 23):
            jobs.append({"name": f"{c}_txt_s{seed}", "seed": seed, "w": 1024, "h": 1024,
                         "prompt": f"{KEEP}{words}, {FLAT}"})
    with open(os.path.join(HERE, "jobs1.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs), "jobs")
