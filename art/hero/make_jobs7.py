"""make_jobs7.py: round 7 (TOR-T03 chat 2), --lora tor/torui_1250.safetensors. The picked cat (cats/C1_kit.png, TOR-T03-Q8)
posed straight from its painted idle: the cheer, the alarm and the sulk drawn properly (no eyebrows, no blush, eyes all
black), four seeds each; and the cheer's first drawn frames for the motion page's fourth way, two seeds each."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
KEEP = ("torglossy, Keep the same character from image 1 exactly: the same round head, ears, two antennae, plain grey skin, "
        "solid black eyes, dark outline, cyan rim light, colours, size and place. No eyebrows, a smooth bare forehead, plain "
        "grey cheeks with no blush. Change only this: ")
END = " Plain pure white background, no text"
POSES = {
    "cheer": "the cat cheers, both short arms raised high beside the head, both eyes happily closed as two matching thick black "
             "upward arcs, a big open laughing mouth.",
    "alarm": "the cat is shocked, both paws pressed on its cheeks, the solid black round eyes opened bigger, a small round open "
             "mouth, the ears turned flat out to the sides.",
    "sulk": "the cat sulks, both arms crossed over the chest, the solid black eyes cut in half by flat grey upper eyelids, a small "
            "downturned mouth, the ears hanging down low, the antennae bent down.",
}
FRAMES = {
    "f1": "the cat ducks, its head pulled a little down into its shoulders, both eyes tightly shut as two short black lines, "
          "a small smile, the arms close to the body.",
    "f2": "both short arms stretched out sideways to the left and right, the solid black eyes open, a small open smile.",
    "f3": "both short arms raised high beside the head, both eyes happily closed as two matching thick black upward arcs, a big "
          "open laughing mouth.",
    "f4": "both short arms raised high and leaning to the left, both eyes happily closed as two matching thick black upward arcs, "
          "a big open laughing mouth.",
}

if __name__ == "__main__":
    jobs = [{"name": f"{p}_s{s}", "seed": s, "w": 1024, "h": 1024, "refs": ["art/hero/cats/C1_kit.png"], "prompt": KEEP + w + END}
            for group, seeds in ((POSES, (11, 23, 37, 51)), (FRAMES, (11, 23))) for p, w in group.items() for s in seeds]
    with open(os.path.join(HERE, "jobs7.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(jobs, f, indent=1)
    print(len(jobs))
