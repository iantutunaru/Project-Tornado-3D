"""TOR-T26-Q19: how in tune a piece of music is, so an out-of-tune one never reaches a listening page.

  python art/audio/in_tune.py <file> [<file> ...]     one line a file; exit 1 when one is OUT
  python art/audio/in_tune.py --check                 the measure's own pass and fail cases; exit 1 when one reads wrong

Reads the spectrum's clear peaks from 110 to 2000 Hz (the gate's from 130), and follows each from moment to moment.
`held`, the gate (TOR-T26-Q19): of the notes that hold for 0.3 s or more, the share more than 25 cents from any note, after
the piece's own best tuning. Drums and short knocks do not count. Phone round 1's loops, sent back as hard on the ear: play_1 13%,
home_2 13%; clean recordings: 1 to 5%. A piece at 10% or more is OUT and is left
out of a page by whoever makes it (loops.py only notes the share).
`off`: the same share over everything, drums and slides too. `out`: the share on notes outside the piece's best seven-note
scale; jazz and a change of key count as well, so it is a reason to listen, not a proof. `key`: that scale, named as a major.
"""
import os, subprocess, sys
import numpy as np
from sfx_make import FFMPEG

SR, N, HOP = 22050, 8192, 2048
MAJOR = [0, 2, 4, 5, 7, 9, 11]
ROOTS = "C C# D D# E F F# G G# A A# B".split()
GATE = 0.10


def load(path):
    r = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, timeout=60)
    if r.returncode or not r.stdout:
        sys.exit(f"{path}: ffmpeg could not read it: {r.stderr.decode(errors='replace')[:200]}")
    return np.frombuffer(r.stdout, np.float32)


def peaks(x):
    w, out = np.hanning(N), []
    f0, f1 = int(110 * N / SR), int(2000 * N / SR)
    for i in range(0, len(x) - N, HOP):
        m = np.abs(np.fft.rfft(x[i:i + N] * w))
        top = m[f0:f1].max()
        if top < 1e-3:
            continue
        for k in range(f0, f1):
            if m[k] > 0.1 * top and m[k] > m[k - 1] and m[k] >= m[k + 1]:
                a, b, c = np.log(m[k - 1:k + 2] + 1e-12)
                out.append(((k + 0.5 * (a - c) / (a - 2 * b + c)) * SR / N, m[k]))
    return np.array(out)


def held(x, least=7, step=0.35):
    """(share of the held notes' sound off any note, the best scale's root 0 to 11): each clear peak followed while it stays within `step`
    semitones, kept when it lasts `least` windows (0.3 s)."""
    w, f0, f1 = np.hanning(N), int(130 * N / SR), int(2000 * N / SR)
    live, done = [], []
    for i in range(0, len(x) - N, HOP // 2):
        m = np.abs(np.fft.rfft(x[i:i + N] * w))
        c, top, now = m[f0:f1], m[f0:f1].max(), []
        if top > 1e-3:
            k = np.where((c > 0.08 * top) & (c > m[f0 - 1:f1 - 1]) & (c >= m[f0 + 1:f1 + 1]))[0] + f0
            a, b, d = np.log(m[k - 1] + 1e-12), np.log(m[k] + 1e-12), np.log(m[k + 1] + 1e-12)
            now = list(zip(69 + 12 * np.log2((k + 0.5 * (a - d) / (a - 2 * b + d)) * SR / N / 440), m[k]))
        used, going = set(), []
        for note in live:
            near = [j for j, (p, _) in enumerate(now) if j not in used and abs(p - note[-1][0]) < step]
            if near:
                j = min(near, key=lambda j: abs(now[j][0] - note[-1][0]))
                used.add(j), note.append(now[j]), going.append(note)
            else:
                done.append(note)
        live = going + [[q] for j, q in enumerate(now) if j not in used]
    notes = [np.array(n) for n in done + live if len(n) >= least]
    if not notes:
        return 1.0, 0
    midi, w = np.array([np.average(n[:, 0], weights=n[:, 1]) for n in notes]), np.array([n[:, 1].sum() for n in notes])
    tuning = np.angle((w * np.exp(2j * np.pi * midi)).sum()) / (2 * np.pi)
    share = np.bincount(np.round(midi - tuning).astype(int) % 12, w, 12)
    root = max(range(12), key=lambda root: sum(share[(root + s) % 12] for s in MAJOR))
    return float(w[np.abs((midi - tuning + 0.5) % 1 - 0.5) > 0.25].sum() / w.sum()), root


def read(x):
    """(off, out), each a share from 0 to 1."""
    p = peaks(x)
    if len(p) == 0:
        return 1.0, 1.0
    midi, w = 69 + 12 * np.log2(p[:, 0] / 440), p[:, 1]
    tuning = np.angle((w * np.exp(2j * np.pi * midi)).sum()) / (2 * np.pi)
    from_note = (midi - tuning + 0.5) % 1 - 0.5
    share = np.bincount(np.round(midi - tuning).astype(int) % 12, w, 12) / w.sum()
    inside = max(sum(share[(root + s) % 12] for s in MAJOR) for root in range(12))
    return float(w[np.abs(from_note) > 0.25].sum() / w.sum()), float(1 - inside)


def check():
    t = np.arange(SR * 4) / SR
    chord = lambda notes: sum(np.sin(2 * np.pi * 440 * 2 ** ((n - 69) / 12) * t) for n in notes).astype(np.float32)
    knocks = lambda f: (3 * np.sin(2 * np.pi * f * t) * np.exp(-(t % 0.5) * 60)).astype(np.float32)  # a drum between two notes
    rows = []
    for name, x, ok in (("pass: a D minor chord", chord([62, 65, 69, 74]), lambda h, o, u, k: max(h, o, u) < 0.02 and k in (0, 5, 10)),
                        ("pass: the same under a drum that sits between notes", chord([62, 65, 69, 74]) + knocks(202), lambda h, o, u, k: h < 0.05),
                        ("fail: one of its notes 45 cents off", chord([62, 65, 69.45, 74]), lambda h, o, u, k: h > 0.2 and o > 0.2),
                        ("fail: the sour chord under the drum", chord([62, 65, 69.45, 74]) + knocks(202), lambda h, o, u, k: h > 0.15),
                        ("fail: all twelve notes", np.concatenate([chord([60 + i]) for i in range(12)]), lambda h, o, u, k: u > 0.3)):
        h, root = held(x)
        o, u = read(x)
        rows.append(ok(h, o, u, root))
        print(f"{'ok   ' if rows[-1] else 'WRONG'} {name}: held {h:.0%}, off {o:.0%}, out {u:.0%}, {ROOTS[root]} major")
    return all(rows)


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        sys.exit(0 if check() else 1)
    if not sys.argv[1:]:
        sys.exit(__doc__)
    bad = 0
    for path in sys.argv[1:]:
        x = load(path)
        (h, root), (off, out) = held(x), read(x)
        print(f"{os.path.basename(path):28} held {h:4.0%} {'ok ' if h < GATE else 'OUT'}  off {off:4.0%}   out {out:4.0%}   {ROOTS[root]} major", flush=True)
        bad += h >= GATE
    sys.exit(1 if bad else 0)
