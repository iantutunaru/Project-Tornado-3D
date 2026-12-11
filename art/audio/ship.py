"""TOR-T26: the picked sounds and loops (TOR-T26-Q14 to Q17, Q23, Q24) as the game ships them, from the listening page's own files, so
the game plays what was heard and picked.

  python art/audio/ship.py [--page art/audio/page] [--out art/audio/game]

Writes into --out:
  own.bin     the effects made in code (tracked)
  packs.bin   the effects cut from packs (git-ignored: no pack file goes into git, TOR-T26-Q7; a build without it runs,
              those sounds silent)
  play.m4a, home.m4a   the two loops (tracked)
  loops.json  how long each loop and the hum really are, seconds, and the music's key (tracked; src/audio/ reads it)
  CREDITS.md  where each sound comes from (tracked)
Each effect is mono AAC at 96 kbps, or more where that changes it. A bundle is a 4-byte little-endian length, a JSON index {cue: [offset, bytes]} and
the files one after another (src/audio/bundle.ts reads it). Every effect is decoded again and checked against the page's
WAV: the same length within 1 ms, the same loudness within 0.5 dB and the sounds in step within 1 ms; a miss stops the
run with nothing written. The two loops are the page's own AAC files, copied, each checked against its WAV in the same way.
"""
import argparse, json, os, shutil, struct, subprocess, sys, tempfile
import numpy as np
from sfx_make import FFMPEG, SR, decode, heard

# The game's cue -> the listening page's file.
EFFECTS = {
    **{f"lift{c}": f"lift_D{c}" for c in range(1, 6)}, **{f"farmer{i}": f"farmer_E{i}" for i in range(1, 6)},
    "wobble": "wobble_C", "drop": "drop_C", "bump": "bump_C", "step": "step_C", "goal": "goal_C", "win": "win_B",
    "fail": "fail_B", "tick1": "tick_A1", "tick2": "tick_A2", "hum": "hum_B", "button": "button_B", "race": "race_A",
    "buy": "buy_A"}
LOOPS = {"play": "play_movie", "home": "home_movie"}
SFX, MUSIC = "sfx2", "music2"  # the second page's folders: the softened sounds, the new music
KBPS = (96, 128, 192, 256)  # each effect at the first that passes: a soft low thud needs more, or the coding adds hiss


def late(a, b, most=0.06):
    """How many seconds b starts after a, by where the two match best."""
    k = int(most * SR)
    n = min(len(a), len(b))
    x, y = np.r_[np.zeros(k), a[:n], np.zeros(k)], np.r_[np.zeros(k), b[:n], np.zeros(k)]
    size = 1 << int(np.ceil(np.log2(2 * len(x))))
    c = np.fft.irfft(np.conj(np.fft.rfft(x, size)) * np.fft.rfft(y, size), size)
    c = np.r_[c[-k:], c[:k + 1]]
    return (int(np.argmax(c)) - k) / SR


def faults(want, got):
    """What differs between the page's samples and the shipped file's, as text; empty when nothing a player could hear does."""
    out = []
    if abs(len(got) - len(want)) > SR / 1000:
        out.append(f"length {len(got) / SR:.4f} s, want {len(want) / SR:.4f}")
    if abs(heard(got) - heard(want)) > 0.5:
        out.append(f"loudness {heard(got):.1f} dB, want {heard(want):.1f}")
    if abs(late(want, got)) > 0.001:
        out.append(f"starts {late(want, got) * 1000:+.1f} ms off")
    return out


def bundle(files):
    """{cue: bytes} as one file."""
    index, at = {}, 0
    for cue, data in files.items():
        index[cue] = [at, len(data)]
        at += len(data)
    head = json.dumps(index, separators=(",", ":")).encode()
    return struct.pack("<I", len(head)) + head + b"".join(files.values())


def self_check():
    """The comparison passes a sound against itself and fails it late, quieter and cut short."""
    y = decode(os.path.join(ARGS.page, SFX, "lift_D3.wav"))
    ok = not faults(y, y)
    bad = [faults(y, np.r_[np.zeros(441), y[:-441]]), faults(y, y * 0.8), faults(y, y[:-2000])]
    if not ok or not all(bad):
        sys.exit(f"the comparison itself is wrong: pass case {ok}, fail cases {bad}")


def maker(loop):
    """Where a loop comes from, by what music2/loops.json knows of it."""
    if loop.get("credit"):
        return loop["credit"]
    if "seed" in loop:
        return "AI-made on this project's own PC with ACE-Step 1.5 (MIT licence) in ComfyUI (`art/audio/music_takes.py`, `loops.py`)"
    return "our own tune, written as notes and played by instruments made in code (`art/audio/tunes.py`)"


def credits(rows, music):
    own = [r for r in rows if r["licence"] == "our own"]
    packs = [r for r in rows if r["licence"] != "our own"]
    lines = ["# The game's sounds: where they come from", "", "Written by `art/audio/ship.py`; do not edit by hand.", "",
             "## Music", "", *(f"- {name}: {maker(loop)}." for name, loop in music.items()), "", "## Effects made in code", "",
             "`art/audio/sfx_make.py`: " + ", ".join(sorted(r["cue"] for r in own)) + ".", "",
             "## Effects from packs", "", "The files themselves are not in this repository.", "", "| Cue | Source | Licence |", "|---|---|---|"]
    for r in sorted(packs, key=lambda r: r["cue"]):
        lic = "CC0" if r["licence"] == "CC0" else "royalty-free pack, https://soundtrackloops.com/eula-legal/"
        lines.append(f"| {r['cue']} | {r['source']} | {lic} |")
    return "\n".join(lines) + "\n"


def main():
    self_check()
    page = {r["id"]: r for r in json.load(open(os.path.join(ARGS.page, SFX, "sounds.json"), encoding="utf-8"))}
    tracks = {r["id"]: r for r in json.load(open(os.path.join(ARGS.page, MUSIC, "loops.json"), encoding="utf-8"))}
    missing = [s for s in EFFECTS.values() if s not in page] + [s for s in LOOPS.values() if s not in tracks]
    if missing:
        sys.exit(f"not on the page: {', '.join(missing)} (make it again, art/audio/README.md)")
    own, packs, rows, bad = {}, {}, [], []
    with tempfile.TemporaryDirectory() as tmp:
        for cue, sid in EFFECTS.items():
            wav, m4a = os.path.join(ARGS.page, SFX, sid + ".wav"), os.path.join(tmp, cue + ".m4a")
            for kbps in KBPS:
                subprocess.run([FFMPEG, "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-ac", "1", "-b:a", f"{kbps}k", "-map_metadata", "-1",
                                "-fflags", "+bitexact", "-flags:a", "+bitexact", "-movflags", "+faststart", m4a], check=True)
                data = open(m4a, "rb").read()
                f = faults(decode(wav), decode(m4a))
                print(f"{cue:8s} {sid:10s} {os.path.getsize(wav) / 1024:6.1f} KB as WAV, {len(data) / 1024:5.1f} KB at {kbps} kbps  {'; '.join(f) or 'same'}")
                if not f:
                    break
            bad += [f"{cue} ({sid}): {x}" for x in f]
            (own if page[sid]["licence"] == "our own" else packs)[cue] = data
            rows.append({**page[sid], "cue": cue})
    lengths = {}
    for name, src in LOOPS.items():
        wav, m4a = (decode(os.path.join(ARGS.page, MUSIC, src + end)) for end in (".wav", ".m4a"))
        bad += [f"{name} ({src}): {x}" for x in faults(wav, m4a)]
        lengths[name] = {"s": round(len(wav) / SR, 5), "key": tracks[src]["key"]}
    lengths["hum"] = {"s": round(len(decode(os.path.join(ARGS.page, SFX, EFFECTS["hum"] + ".wav"))) / SR, 5)}
    if bad:
        sys.exit("nothing written:\n  " + "\n  ".join(bad))
    os.makedirs(ARGS.out, exist_ok=True)
    for name, files in (("own.bin", own), ("packs.bin", packs)):
        data = bundle(files)
        open(os.path.join(ARGS.out, name), "wb").write(data)
        print(f"{name}: {len(files)} sounds, {len(data) / 1024:.1f} KB")
    for name, src in LOOPS.items():
        shutil.copyfile(os.path.join(ARGS.page, MUSIC, src + ".m4a"), os.path.join(ARGS.out, name + ".m4a"))
        print(f"{name}.m4a: {src}, {os.path.getsize(os.path.join(ARGS.out, name + '.m4a')) / 1024:.1f} KB")
    open(os.path.join(ARGS.out, "CREDITS.md"), "w", encoding="utf-8", newline="").write(credits(rows, {n: tracks[s] for n, s in LOOPS.items()}))
    open(os.path.join(ARGS.out, "loops.json"), "w", encoding="utf-8", newline="").write(json.dumps(lengths) + "\n")
    print(f"loops.json: {lengths}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--page", default="art/audio/page")
    ap.add_argument("--out", default="art/audio/game")
    ARGS = ap.parse_args()
    main()
