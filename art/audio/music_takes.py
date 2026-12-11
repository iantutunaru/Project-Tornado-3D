"""TOR-T26: music takes made on this PC with ACE-Step 1.5 turbo (MIT) through a running local ComfyUI, from text
prompts only (no bought sound goes into an AI tool, TOR-T18-Q3). The direction is TOR-T26-Q2, what must survive from
the references is in docs/research/sound.md. Sushi Parade's t09_music.py with this game's prompts.

  python art/audio/music_takes.py [--only play|home|play_light_ai|...] [--out art/audio/takes]

Start ComfyUI first (the image-pipeline skill's comfy_server.py). Each take's prompt, seed, bpm and key are written
beside it as <name>.json. A take stops after 10 minutes and says so; exit 1 when any take failed.
"""
import argparse, json, os, sys, time, urllib.parse, urllib.request

COMFY = "http://127.0.0.1:8188"
TAKE_LIMIT_S = 600
SECONDS = 75
STYLE = "1950s science fiction B-movie score, comedy, theremin lead melody, pizzicato strings, sneaky upright bass"
EASY = "simple clear melody, consonant harmony, clean recording, mellow, soft, instrumental, loopable background music"
TAKES = {
    "play": {"tags": f"{STYLE}, bassoon, clarinet, woodblock, brushed drums, tuba accents, playful, mischievous, bouncy, "
             "driving steady groove, instrumental, video game level music, loopable background music",
             "bpm": 126, "key": "D minor", "seeds": [11, 23, 37, 41]},
    "home": {"tags": f"{STYLE}, vibraphone, celesta, soft brushed drums, muted trumpet, calm, curious, starry night, gentle, "
             "instrumental, video game menu music, loopable background music",
             "bpm": 88, "key": "D minor", "seeds": [5, 17, 29]},
    # Round 2 (TOR-T26-Q18, Q19): easy on the ear, no theremin, the tune on instruments that hold their notes. These go to
    # takes/round2. Of four seeds each (3, 13, 31, 43) these two read best in in_tune.py and for little above 3 kHz; nobody had listened.
    "play_light_ai": {"tags": f"casual mobile game music, marimba melody, strummed ukulele, soft round bass, light hand percussion, {EASY}, "
                      "cheerful, relaxed, easygoing", "bpm": 108, "key": "D major", "seeds": [13, 31]},
    "play_movie_ai": {"tags": f"sneaky comedy score, clarinet melody, pizzicato strings, upright bass, vibraphone, soft brushed drums, {EASY}, "
                      "playful, light, warm, 1950s", "bpm": 112, "key": "D minor", "seeds": [13, 43]},
    "home_light_ai": {"tags": f"casual mobile game menu music, fingerpicked ukulele, soft marimba, music box, warm bass, {EASY}, calm, gentle, cozy",
                      "bpm": 84, "key": "D major", "seeds": [13, 43]},
    "home_movie_ai": {"tags": f"1950s lounge, vibraphone melody, clarinet, upright bass, soft brushed drums, {EASY}, calm, starry night, curious",
                      "bpm": 80, "key": "D minor", "seeds": [13, 31]},
}


def graph(spec, seed, prefix):
    def node(kind, **inputs):
        return {"class_type": kind, "inputs": inputs}
    return {
        "1": node("UNETLoader", unet_name="acestep_v1.5_turbo.safetensors", weight_dtype="default"),
        "2": node("DualCLIPLoader", clip_name1="qwen_0.6b_ace15.safetensors", clip_name2="qwen_1.7b_ace15.safetensors",
                  type="ace", device="default"),
        "3": node("VAELoader", vae_name="ace_1.5_vae.safetensors"),
        "4": node("TextEncodeAceStepAudio1.5", clip=["2", 0], tags=spec["tags"], lyrics="[Instrumental]", seed=seed,
                  bpm=spec["bpm"], duration=float(SECONDS), timesignature="4", language="en", keyscale=spec["key"],
                  generate_audio_codes=True, cfg_scale=2.0, temperature=0.85, top_p=0.9, top_k=0, min_p=0.0),
        "5": node("ConditioningZeroOut", conditioning=["4", 0]),
        "6": node("EmptyAceStep1.5LatentAudio", seconds=float(SECONDS), batch_size=1),
        "7": node("ModelSamplingAuraFlow", model=["1", 0], shift=3.0),
        "8": node("KSampler", model=["7", 0], positive=["4", 0], negative=["5", 0], latent_image=["6", 0], seed=seed,
                  steps=8, cfg=1.0, sampler_name="euler", scheduler="simple", denoise=1.0),
        "9": node("VAEDecodeAudio", samples=["8", 0], vae=["3", 0]),
        # The model's output peaks above full scale and the 16-bit file would cut it off (home_1 and home_3 did): 4 dB down.
        "11": node("AudioAdjustVolume", audio=["9", 0], volume=-4),
        "10": node("SaveAudio", audio=["11", 0], filename_prefix=prefix),
    }


def call(path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(COMFY + path, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def run(name, spec, seed, out):
    pid = json.loads(call("/prompt", {"prompt": graph(spec, seed, f"tor/audio/{name}")}))["prompt_id"]
    start = time.time()
    while time.time() - start < TAKE_LIMIT_S:
        entry = json.loads(call(f"/history/{pid}")).get(pid)
        if entry:
            files = entry.get("outputs", {}).get("10", {}).get("audio", [])
            if not files:
                print(f"FAILED {name}: {json.dumps(entry.get('status', {}))[:400]}", flush=True)
                return False
            f = files[0]
            q = urllib.parse.urlencode({"filename": f["filename"], "subfolder": f.get("subfolder", ""), "type": f.get("type", "output")})
            with open(os.path.join(out, f"{name}.flac"), "wb") as h:
                h.write(call(f"/view?{q}"))
            with open(os.path.join(out, f"{name}.json"), "w", encoding="utf-8", newline="") as h:
                json.dump({"model": "ACE-Step 1.5 turbo (MIT)", **{k: spec[k] for k in ("tags", "bpm", "key")}, "seed": seed,
                           "seconds": SECONDS, "steps": 8}, h, indent=1)
            print(f"done {name} in {time.time() - start:.0f} s", flush=True)
            return True
        time.sleep(2)
    print(f"STOPPED {name}: the {TAKE_LIMIT_S} s limit", flush=True)
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=list(TAKES))
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "takes"))
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    ok = [run(f"{loop}{i}" if loop.endswith('ai') else f"{loop}_{i}", spec, seed, a.out) for loop, spec in TAKES.items() if (loop == a.only if a.only else not loop.endswith('_ai'))
          for i, seed in enumerate(spec["seeds"], 1)]
    sys.exit(0 if all(ok) else 1)


if __name__ == "__main__":
    main()
