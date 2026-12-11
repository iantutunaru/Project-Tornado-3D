"""TOR-T26-Q19: how in tune a piece of music is, so an out-of-tune one never reaches a listening page.

  python art/audio/in_tune.py <file> [<file> ...]     one line a file
  python art/audio/in_tune.py --check                 the measure's own pass and fail cases; exit 1 when one reads wrong

Reads the spectrum's clear peaks from 110 to 2000 Hz. `off`: the share of the sound more than 25 cents from any note, after
the piece's own best tuning. `out`: the share on notes outside its best seven-note scale. Drums, slides and key changes count
against a piece as well, so a low reading is in tune and a high one is a reason to listen, not a proof. Phone round 1's
loops, sent back as hard on the ear: play_1 26% and 24%, home_2 26% and 12%; a clean loop of the first browser game: 5% and 5%.
"""
import os, subprocess, sys
import numpy as np

SR, N, HOP = 22050, 8192, 2048
MAJOR = [0, 2, 4, 5, 7, 9, 11]


def load(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, timeout=60)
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
    good = read(chord([62, 65, 69, 74]))
    sour = read(chord([62, 65, 69.45, 74]))
    cluster = read(np.concatenate([chord([60 + i]) for i in range(12)]))
    rows = [("pass: a D minor chord", good, max(good) < 0.02), ("fail: one of its notes 45 cents off", sour, sour[0] > 0.2),
            ("fail: all twelve notes", cluster, cluster[1] > 0.3)]
    for name, (off, out), ok in rows:
        print(f"{'ok   ' if ok else 'WRONG'} {name}: off {off:.0%}, out {out:.0%}")
    return all(ok for _, _, ok in rows)


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        sys.exit(0 if check() else 1)
    if not sys.argv[1:]:
        sys.exit(__doc__)
    for path in sys.argv[1:]:
        off, out = read(load(path))
        print(f"{os.path.basename(path):28} off {off:4.0%}   out {out:4.0%}")
