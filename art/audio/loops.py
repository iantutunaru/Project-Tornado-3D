"""TOR-T26: cut each music take into a loop that restarts without a jump. From Sushi Parade's t09_loops.py: the start and
the length whose following 1.5 s sound most alike (log spectrum, 32 bands), on whole bars, the seam aligned to the sample,
the music after the end blended into the first half second. New here: the bar's length is searched within 1.5% of the
asked tempo, since a take does not keep it to the sample, and all loops come out at one loudness, not one peak.

  python art/audio/loops.py <takes folder> <out folder> [--kbps 96]

A take's .json gives its bpm; without one any length is tried. "whole": true is a loop already (tunes.py): used as it is.

Writes <name>.wav (the master) and <name>.m4a (as shipped) and loops.json, with how in tune the loop is and its key
(in_tune.py); prints each loop's likeness at the seam (1 is
the same music) and its jump: last sample to first, in the track's own large steps. Beside them the same two numbers for
cuts at random places, which a good loop must beat clearly; the likeness tells the two apart, the jump only weakly.
"""
import argparse, glob, json, os, subprocess, sys, wave
import numpy as np
import in_tune
from sfx_make import FFMPEG, SR, heard

HOP, XF, WIN = 512, 0.5, 1.5
LOUD = -29.0  # the mean of the loop's ear-weighted 100 ms windows: what the peakiest take reaches with its peaks at -1 dB


def stereo(path):
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def vectors(mono):
    n = 2048
    idx = np.arange(n)[None, :] + HOP * np.arange(1 + (len(mono) - n) // HOP)[:, None]
    spec = np.abs(np.fft.rfft(mono[idx] * np.hanning(n), axis=1))
    edges, f = np.geomspace(60, 12000, 33), np.fft.rfftfreq(n, 1 / SR)
    b = np.log1p(np.stack([spec[:, (f >= lo) & (f < hi)].sum(axis=1) for lo, hi in zip(edges[:-1], edges[1:])], axis=1))
    b -= b.mean(axis=1, keepdims=True)
    w = int(WIN * SR / HOP)
    v = np.stack([b[i:i + w].ravel() for i in range(len(b) - w)])
    return v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9)


def music_end(mono):
    """Where the take's closing fade starts: the last second within 4 dB of the take's middle loudness."""
    k = SR
    e = np.array([20 * np.log10(np.sqrt(np.mean(mono[i:i + k] ** 2)) + 1e-9) for i in range(0, len(mono) - k, k)])
    return float(np.where(e > np.median(e[e > e.max() - 15]) - 4)[0][-1] + 1)


def find(x, bpm, lmin, lmax, t0max):
    mono = x.mean(axis=1)
    v, fps, end, bar = vectors(mono), SR / HOP, music_end(mono), 240.0 / bpm if bpm else None
    best = (-2.0, 0, 0)
    for off in range(int(lmin * fps), int(min(lmax, end - 1) * fps)):
        length = off / fps
        if bar:
            bars = round(length / bar)
            if abs(length / bar - bars) / bars > 0.015 or bars % 2:
                continue
        starts = np.arange(int(0.3 * fps), int(min(t0max, end - XF - length) * fps))
        starts = starts[starts + off < len(v)] if len(starts) else starts
        if not len(starts):
            continue
        sims = np.einsum("ij,ij->i", v[starts], v[starts + off])
        i = int(np.argmax(sims))
        if sims[i] > best[0]:
            best = (float(sims[i]), int(starts[i]) * HOP, off * HOP)
    score, t0, n = best
    if score < 0:
        sys.exit("no loop: the take is too short for --lmin")
    a, r = mono[t0:t0 + 4096], HOP
    cc = [float(np.dot(a, mono[t0 + n + s:t0 + n + s + 4096])) for s in range(-r, r + 1)]
    return t0, n - r + int(np.argmax(cc)), score, end, v


def jump(y):
    m = y.mean(axis=1)
    return float(abs(m[0] - m[-1]) / (np.percentile(np.abs(np.diff(m)), 99.9) + 1e-9))


def loud(y):
    m = y.mean(axis=1)
    e = np.array([heard(m[i:i + SR // 10]) for i in range(0, len(m) - SR // 10, SR // 2)])
    return float(10 * np.log10(np.mean(10 ** (e / 10))))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("takes"), ap.add_argument("out"), ap.add_argument("--kbps", type=int, default=96)
    ap.add_argument("--lmin", type=float, default=28), ap.add_argument("--lmax", type=float, default=62), ap.add_argument("--t0max", type=float, default=24)
    ap.add_argument("--loud", type=float, default=LOUD)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    rng, listing = np.random.default_rng(1), []
    for src in sorted(glob.glob(os.path.join(a.takes, "*.flac"))):
        name = os.path.splitext(os.path.basename(src))[0]
        meta = json.load(open(src[:-5] + ".json", encoding="utf-8"))
        x, bpm = stereo(src), meta.get("bpm")
        if meta.get("whole"):
            t0, n, score, y = 0, len(x), None, x.copy()
        else:
            t0, n, score, end, v = find(x, bpm, a.lmin, a.lmax, a.t0max)
            k = int(XF * SR)
            r = np.linspace(0, 1, k)[:, None]
            y = x[t0:t0 + n].copy()
            y[:k] = y[:k] * np.sqrt(r) + x[t0 + n:t0 + n + k] * np.sqrt(1 - r)
        g = 10 ** ((a.loud - loud(y)) / 20)
        g = min(g, 0.89 / np.max(np.abs(y)))
        rand = [] if score is None else [(jump(x[s:s + n]), float(v[s // HOP] @ v[min(len(v) - 1, (s + n + 37 * HOP) // HOP)])) for s in rng.integers(0, max(1, int((end - 2) * SR) - n), 8)]
        wav, m4a = os.path.join(a.out, name + ".wav"), os.path.join(a.out, name + ".m4a")
        with wave.open(wav, "wb") as w:
            w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
            w.writeframes((y * g * 32767).astype(np.int16).tobytes())
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-movflags", "+faststart", "-b:a", f"{a.kbps}k", m4a], check=True)
        off, root = in_tune.held(in_tune.load(m4a))
        row = {"id": name, "held": round(off, 3), "key": in_tune.ROOTS[root], "s": round(n / SR, 3), "start": round(t0 / SR, 2), "bpm": round(round(n / SR / (240 / bpm)) * 240 / (n / SR), 2) if bpm else None,
               "like": score and round(score, 3), "jump": round(jump(y), 2), "loud": round(loud(y * g), 1), "peak": round(float(np.max(np.abs(y * g))), 2),
               "kb": round(os.path.getsize(m4a) / 1024), **{k: meta[k] for k in ("seed", "title", "credit") if k in meta}}
        listing.append(row)
        print(row, *(["| random cuts: jump", round(float(np.median([q[0] for q in rand])), 2), "like", round(float(np.median([q[1] for q in rand])), 3)] if rand else []), flush=True)
    json.dump(listing, open(os.path.join(a.out, "loops.json"), "w", encoding="utf-8", newline=""), indent=1)


if __name__ == "__main__":
    main()
