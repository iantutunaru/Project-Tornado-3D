"""TOR-T26: every candidate sound of the listening page, as mono WAVs at one loudness per moment, with a list of where
each came from. Two kinds: our own, made here in code (theremin, plucked strings, low brass, bells, pops), and files from
packs on the PC (Kenney, HaelDB, Soundtrack Loops), which never go into git (TOR-T26-Q7).

  python art/audio/sfx_make.py --out art/audio/page/sfx [--yells <folder of HaelDB's yelling sounds>] [--only lift,win] [--soft]

--soft makes each sound gentler in itself (TOR-T26-Q23): `soften` and SOFT_LEVEL below. Its files go to a folder of their own.

Writes <out>/<id>.wav and <out>/sounds.json. A missing pack file stops the run and is named. Notes are written as MIDI
numbers: 62 is D4. The music was asked for in D minor and came out near D or A major in most takes, so the tuned sounds
keep to notes both have (D, E, G, A), the win's ending aside.
"""
import argparse, glob, json, os, shutil, subprocess, sys, wave
import numpy as np

SR = 44100
PACKS = "E:/GameDev Assets/Audio"
RNG = np.random.default_rng(26)


def find_ffmpeg():
    return shutil.which("ffmpeg") or next(iter(glob.glob(os.path.expandvars(
        r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg.Essentials*\*\bin\ffmpeg.exe"))), None) or sys.exit("no ffmpeg")


FFMPEG = find_ffmpeg()


def decode(path, sr=SR):
    """A file as mono float samples: stereo is averaged here, since ffmpeg's own float mix-down adds 3 dB and passes 1."""
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).mean(axis=1).astype(np.float64)


# ---- building blocks ------------------------------------------------------------------------------------------------

def hz(m):
    return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)


def t_(s):
    return np.arange(int(s * SR)) / SR


def curve(points, s):
    """A line through (time share, value) points over s seconds, eased between them."""
    x = np.linspace(0, 1, int(s * SR))
    xs, ys = zip(*points)
    i = np.clip(np.searchsorted(xs, x, side="right") - 1, 0, len(xs) - 2)
    a, b = np.array(xs)[i], np.array(xs)[i + 1]
    u = np.clip((x - a) / (b - a), 0, 1)
    u = u * u * (3 - 2 * u)
    return np.array(ys)[i] * (1 - u) + np.array(ys)[i + 1] * u


def fade(y, a=0.004, r=0.02):
    n, m = min(len(y) // 4, max(1, int(a * SR))), min(len(y) // 2, max(1, int(r * SR)))  # a click is shorter than a fade
    y = y.copy()
    y[:n] *= np.linspace(0, 1, n)
    y[-m:] *= np.linspace(1, 0, m)
    return y


def env(points, s):
    return curve(points, s)


def tone(midi, harmonics):
    """A sum of harmonics along a pitch line (midi per sample); each harmonic stops under 16 kHz."""
    f = hz(midi)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(g * np.sin(k * ph) * (f * k < 16000) for k, g in harmonics)


def theremin(points, s, vib=0.35, rate=5.8, vib_from=0.35, bright=1.0):
    """The voice of the 1950s saucer film: a near-sine that slides between notes, its vibrato growing in."""
    t = t_(s)
    v = vib * np.sin(2 * np.pi * rate * t) * np.clip((t / s - vib_from) / 0.3, 0, 1)
    return tone(curve(points, s) + v, [(1, 1), (2, 0.32 * bright), (3, 0.16 * bright), (4, 0.06 * bright)])


def pluck(midi, s, bright=0.5, body=True):
    """A plucked string (Karplus-Strong): a burst of noise going round a delay line that dulls it each time."""
    n = int(s * SR)
    period = SR / float(hz(midi))
    p = int(period)
    buf = RNG.uniform(-1, 1, p)
    k = max(1, int((1 - bright) * 12))
    buf = np.convolve(np.r_[buf, buf], np.ones(k) / k, "same")[:p]
    out = np.empty(n)
    prev, loss = 0.0, 0.5 ** (1 / (0.16 * float(hz(midi)) * (62 / max(40, midi)) ** 0.5 * 1.0))
    for i in range(n):
        j = i % p
        x = buf[j]
        out[i] = x
        buf[j] = loss * ((0.5 + 0.5 * bright * 0.6) * x + (0.5 - 0.5 * bright * 0.6) * prev)
        prev = x
    out -= out.mean()
    if body:  # the wooden box: a short knock under the string
        t = t_(s)
        out = out + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 55)
    return fade(out, 0.001, min(0.05, s / 3))


def brass(points, s, bright=0.7, attack=0.04, growl=0.0):
    """A low comic horn (tuba, bassoon): a bright start that darkens."""
    t = t_(s)
    m = curve(points, s) + 0.1 * np.sin(2 * np.pi * 5 * t) * np.clip(t / s - 0.4, 0, 1)
    e = np.minimum(1, t / attack) * np.clip((s - t) / 0.07, 0, 1)
    out = np.zeros_like(t)
    f = hz(m)
    ph = 2 * np.pi * np.cumsum(f) / SR
    for k in range(1, 16):
        out += np.sin(k * ph) * (1 / k ** (1.9 - bright * e)) * (f * k < 9000)
    if growl:
        out *= 1 + growl * np.sin(2 * np.pi * 27 * t)
    return out * e


def bell(midi, s, hard=2.2):
    """A celesta's bar: two-operator FM with a quick, bright start."""
    t = t_(s)
    f = float(hz(midi))
    m = np.sin(2 * np.pi * f * 4.0 * t) * hard * np.exp(-t * 22)
    return fade(np.sin(2 * np.pi * f * t + m) * np.exp(-t * 5.0 / s) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9 / s), 0.001, 0.03)


def block(f, s=0.09):
    """A woodblock."""
    t = t_(s)
    return fade(np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + 0.5 * np.sin(2 * np.pi * f * 1.53 * t) * np.exp(-t * 90)
                + 0.15 * RNG.uniform(-1, 1, len(t)) * np.exp(-t * 400), 0.0005, 0.01)


def air(points, s, q=0.35):
    """A rush of air: noise through a narrow band that moves along the points (Hz)."""
    n = int(s * SR)
    x = RNG.uniform(-1, 1, n)
    fc = curve(points, s)
    lo = bp = 0.0
    out = np.empty(n)
    for i in range(n):  # a state-variable filter, its middle moving
        g = 2 * np.sin(np.pi * min(fc[i], SR / 7) / SR)
        lo += g * bp
        hp = x[i] - lo - q * bp
        bp += g * hp
        out[i] = bp
    return out


def thud(f0, f1, s):
    t = t_(s)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5 / s), 0.002, 0.03)


def mix(*parts):
    """(start in seconds, gain, samples) added together."""
    n = max(int(a * SR) + len(y) for a, _, y in parts)
    out = np.zeros(n)
    for a, g, y in parts:
        i = int(a * SR)
        out[i:i + len(y)] += g * y
    return out


def peak(y):
    return y / (np.max(np.abs(y)) + 1e-9)


def faster(y, k):
    """Played k times faster, so higher too, as the game's own playback rate does it."""
    x = np.arange(0, len(y) - 1, k)
    return np.interp(x, np.arange(len(y)), y)


def trim(y, db=-38.0, pad=0.008, longest=None):
    e = np.abs(y)
    win = int(0.005 * SR)
    e = np.convolve(e, np.ones(win) / win, "same")
    on = np.where(e > 10 ** (db / 20) * e.max())[0]
    a, b = max(0, on[0] - int(pad * SR)), min(len(y), on[-1] + int(pad * SR))
    y = y[a:b]
    if longest and len(y) > longest * SR:
        y = fade(y[:int(longest * SR)], 0.002, 0.12)
    return fade(y, 0.002, 0.012)


# ---- one loudness ----------------------------------------------------------------------------------------------------

def heard(y, win=0.1):
    """How loud it sounds, dB: the loudest 100 ms after the ear's curve (A-weighting)."""
    n = max(len(y), int(win * SR))
    y = np.r_[y, np.zeros(n - len(y))]
    f = np.fft.rfftfreq(len(y), 1 / SR)
    f2 = np.maximum(f, 1.0) ** 2
    a = (12194 ** 2 * f2 ** 2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.2589
    w = np.fft.irfft(np.fft.rfft(y) * a, len(y))
    k = int(win * SR)
    c = np.cumsum(np.r_[0, w * w])
    return 10 * np.log10(np.max(c[k:] - c[:-k]) / k + 1e-12)


# The loudness of each moment, dB as `heard` reads it (TOR-T26-Q6: the size step is the loudest; the lifts grow by class).
LEVEL = {"lift1": -27, "lift2": -25.5, "lift3": -24, "lift4": -21.5, "lift5": -18.5, "farmer": -20, "wobble": -23,
         "drop": -25, "bump": -22, "step": -15, "goal": -19, "win": -16, "fail": -17, "tick": -22, "hum": -35,
         "button": -26, "race": -21, "buy": -20}
CEIL = 0.89


def level(y, target):
    """The sound at its moment's loudness, its tips rounded off where they would pass the ceiling."""
    y = y * 10 ** ((target - heard(y)) / 20)
    if np.max(np.abs(y)) > CEIL:
        y = CEIL * np.tanh(y / CEIL)
        y = y * min(10 ** ((target - heard(y)) / 20), CEIL / np.max(np.abs(y)))
    return y


# ---- gentler (TOR-T26-Q23) ---------------------------------------------------------------------------------------------

DULL = 2400.0      # Hz where the sharp highs are halved in power; the farmer plays 1.5 times faster, so his start lower
DULL_AT = {"farmer": 1900.0}
ROUND_S = 0.009    # a knock's start takes about this long to rise
# Low sounds that peaked near full scale for their loudness, and the horn, heard 18 times in a level: less of them.
SOFT_LEVEL = {**LEVEL, "drop": -30, "bump": -25, "wobble": -26}


def soften(y, cue):
    """The same sound with its sharp highs turned down and its knocks rounded at the start."""
    f = np.fft.rfftfreq(len(y) + SR // 10, 1 / SR)
    y = np.fft.irfft(np.fft.rfft(y, len(y) + SR // 10) / np.sqrt(1 + (f / DULL_AT.get(cue, DULL)) ** 4), len(y) + SR // 10)[:len(y)]
    if cue == "hum":
        return y
    rise, fall = np.exp(-1 / (ROUND_S * SR)), np.exp(-1 / (0.02 * SR))
    env = np.empty(len(y))   # how loud it is now, and the same rising slowly: their ratio holds each start back
    slow = np.empty(len(y))
    e = q = 0.0
    for i, v in enumerate(np.abs(y)):
        e = max(v, e * fall)
        q = e if q > e else e + (q - e) * rise
        env[i], slow[i] = e, q
    return y * np.minimum(1, slow / (env + 1e-9))


# ---- our own sounds ---------------------------------------------------------------------------------------------------

def lift_theremin(c):
    base, s = [(74, .13), (69, .17), (62, .25), (57, .42), (50, .75)][c - 1]
    y = theremin([(0, base - 5), (0.55, base + 0.3), (1, base + (2 if c < 4 else 5))], s, vib=0.5 if c > 3 else 0.2, rate=7)
    y = y * env([(0, 0), (0.15, 1), (0.6, 0.8), (1, 0)], s)
    if c >= 4:
        y = mix((0, 1, y), (0, 0.5, brass([(0, base - 12), (1, base - 5)], s, 0.6)), (0, 0.5, thud(130, 55, 0.3)))
    if c == 5:
        y = mix((0, 1, y), (0.1, 0.5, peak(air([(0, 300), (1, 2400)], 0.65)) * env([(0, 0), (0.8, 1), (1, 0)], 0.65)))
    return y


def lift_pluck(c):
    if c == 1:
        return pluck(74, .2, 0.6)
    if c == 2:
        return mix((0, 1, pluck(69, .26, 0.5)), (0, 0.25, block(900)))
    if c == 3:
        return mix((0, 1, pluck(62, .34, 0.5)), (0.07, 0.9, pluck(69, .3, 0.5)))
    if c == 4:
        return mix((0, 1, pluck(50, .5, 0.6)), (0.08, 0.8, pluck(57, .4, 0.5)), (0.16, 0.8, pluck(62, .4, 0.5)), (0, 0.4, thud(120, 60, .2)))
    return mix((0, 1, pluck(38, .9, 0.7)), (0, 0.5, brass([(0, 33), (0.25, 38), (1, 38)], .55, 0.8)), (0, 0.6, thud(130, 48, .4)),
               (0.12, 0.7, pluck(50, .6, 0.5)), (0.22, 0.7, pluck(57, .6, 0.5)), (0.32, 0.8, pluck(62, .6, 0.5)))


def lift_pop(c):
    f, s = [(620, .07), (430, .09), (290, .13), (190, .22), (125, .4)][c - 1]
    t = t_(s)
    up = f * (0.55 + 1.5 * (t / s) ** 1.6)
    y = np.sin(2 * np.pi * np.cumsum(up) / SR) * env([(0, 0), (0.08, 1), (0.7, 0.7), (1, 0)], s)
    y = y + 0.3 * np.sin(4 * np.pi * np.cumsum(up) / SR) * env([(0, 0), (0.1, 1), (1, 0)], s)
    if c >= 3:
        y = mix((0, 1, y), (s * 0.75, 0.8, peak(lift_pop(1)) * 0.8))
    if c >= 4:
        y = mix((0, 1, y), (0, 0.8, thud(140, 60, .25)), (s * 0.75 + 0.07, 0.7, peak(lift_pop(2))))
    if c == 5:
        y = mix((0, 1, y), (0, 0.45, peak(air([(0, 250), (1, 1800)], .4)) * env([(0, 0), (0.9, 1), (1, 0)], .4)))
    return y


def boing(m, s, deep=5, rate=11):
    t = t_(s)
    w = deep * np.exp(-t * 4 / s) * np.sin(2 * np.pi * rate * t * (1 + 0.6 * t / s))
    return tone(m + w, [(1, 1), (2, .5), (3, .35), (4, .2), (5, .15)]) * np.exp(-t * 4.5 / s)


def ladder(notes, gap, voice, last=None):
    parts = [(i * gap, 1, voice(m)) for i, m in enumerate(notes)]
    if last is not None:
        parts.append((len(notes) * gap, 1.1, last))
    return mix(*parts)


def steady(y, s, xf=0.4):
    """A loop of s seconds that runs straight on: what follows its end is blended into its start."""
    n, k = int(s * SR), int(xf * SR)
    r = np.linspace(0, 1, k)
    out = y[:n].copy()
    out[:k] = out[:k] * np.sqrt(r) + y[n:n + k] * np.sqrt(1 - r)
    return out


def own():
    """id -> (moment, option's letter, its name on the page, samples)."""
    o = {}

    def add(cue, opt, name, y, lev=None):
        o[f"{cue}_{opt}"] = (cue, opt, name, y, lev or cue)
    for opt, name, fn in (("A", "Theremin slides", lift_theremin), ("B", "Plucked strings", lift_pluck), ("C", "Bubble pops", lift_pop)):
        for c in range(1, 6):
            o[f"lift_{opt}{c}"] = ("lift", opt, name, fn(c), f"lift{c}")

    s = .55
    add("wobble", "A", "Theremin, unsure of itself", theremin([(0, 62), (0.5, 61), (1, 58)], s, vib=1.4, rate=8, vib_from=0) * env([(0, 0), (.1, 1), (.7, .8), (1, 0)], s))
    add("wobble", "B", "Spring", boing(50, .6))
    add("wobble", "C", "Low horn, \"nuh-uh\"", mix((0, 1, brass([(0, 50), (1, 49)], .14)), (0.18, 1, brass([(0, 46), (1, 45)], .24))))

    s = .42
    add("drop", "A", "Slide down and a soft thud", mix((0, .8, theremin([(0, 76), (1, 59)], s, vib=0) * env([(0, 0), (.1, .8), (.9, .5), (1, 0)], s)), (.4, 1, thud(150, 60, .2))))
    add("drop", "B", "Two plucks down", mix((0, 1, pluck(62, .2, .4)), (.11, 1, pluck(55, .35, .4))))

    add("bump", "A", "Tuba \"bomp\"", mix((0, 1, brass([(0, 44), (.4, 38), (1, 37)], .24, .8, .012)), (0, .8, thud(160, 60, .2))))

    add("step", "A", "Theremin sweep over a plucked chord", mix(
        (0, 1, theremin([(0, 62), (.45, 74), (1, 74)], 1.15, vib=.6) * env([(0, 0), (.08, .9), (.6, 1), (1, 0)], 1.15)),
        (0, .5, pluck(50, 1, .6)), (.12, .5, pluck(57, .9, .6)), (.24, .5, pluck(62, .8, .6)), (.36, .6, pluck(64, .8, .6)), (.48, .7, pluck(69, .8, .6)), (.5, .7, thud(120, 45, .5))))
    add("step", "B", "Brass, three notes up", mix(
        (0, .8, brass([(0, 50), (1, 50)], .13)), (.14, .8, brass([(0, 57), (1, 57)], .13)), (.28, 1, brass([(0, 62), (1, 62)], .6, .95)),
        (.28, .7, brass([(0, 69), (1, 69)], .6, .9)), (.28, .7, brass([(0, 50), (1, 50)], .6, .8)), (.28, .8, thud(130, 48, .45))))
    add("step", "C", "Power-up bells", mix(*[(i * .065, .8, bell(m, .7)) for i, m in enumerate((62, 64, 69, 74, 76, 81, 86))],
                                           (0, .8, peak(air([(0, 300), (1, 4500)], .55)) * .35 * env([(0, 0), (.85, 1), (1, 0)], .55)), (.42, .9, thud(120, 46, .45))))

    add("goal", "A", "Two bells", mix((0, 1, bell(81, .5)), (.11, 1, bell(86, .8))))
    add("goal", "B", "Plucked \"ta-da\"", mix((0, 1, pluck(69, .15, .7)), (.12, 1, pluck(74, .5, .7)), (.12, .7, pluck(62, .5, .6)), (.12, .7, pluck(57, .5, .6))))

    flourish = theremin([(0, 69), (.3, 74), (.55, 81), (1, 81)], 1.3, vib=.6) * env([(0, 0), (.06, 1), (.7, .9), (1, 0)], 1.3)
    add("win", "A", "Film ending: theremin over plucked strings", mix(
        (0, .7, pluck(50, .3, .7)), (0, .6, pluck(62, .3, .7)), (.18, .7, pluck(57, .3, .7)), (.18, .6, pluck(65, .3, .7)), (.36, .7, pluck(62, .3, .7)), (.36, .6, pluck(69, .3, .7)),
        (.2, .8, flourish), (.72, .9, pluck(38, 1, .7)), (.72, .7, pluck(62, 1, .7)), (.72, .7, pluck(66, 1, .7)), (.72, .7, pluck(69, 1, .7)), (.72, .7, thud(120, 46, .5))))
    add("win", "B", "Brass \"ta-da\"", mix(
        (0, .8, brass([(0, 57), (1, 57)], .12)), (.13, .8, brass([(0, 57), (1, 57)], .12)), *[(.27, .7, brass([(0, m), (1, m)], .95, .95)) for m in (50, 57, 62, 66, 69)],
        *[(.3 + i * .05, .25, bell(m, .6)) for i, m in enumerate((74, 78, 81, 86))]))

    add("fail", "A", "Sad horn, four notes down", mix(
        (0, 1, brass([(0, 53), (1, 53)], .24)), (.28, 1, brass([(0, 52), (1, 52)], .24)), (.56, 1, brass([(0, 51), (1, 51)], .24)),
        (.84, 1.1, brass([(0, 50), (.5, 49.6), (1, 47)], .85, .8, .04, .25))))
    add("fail", "B", "Theremin runs out of power", theremin([(0, 74), (.2, 72), (.45, 67), (1, 43)], 1.4, vib=1.1, rate=6.5, vib_from=0) * env([(0, 0), (.06, 1), (.7, .8), (1, 0)], 1.4))

    o["tick_A1"] = ("tick", "A", "Woodblock, tick and tock", block(1150), "tick")
    o["tick_A2"] = ("tick", "A", "Woodblock, tick and tock", block(860), "tick")
    for i, m in enumerate((62, 64, 67, 69, 74), 1):
        o[f"tick_B{i}"] = ("tick", "B", "Plucks climbing each second", mix((0, 1, pluck(m, .25, .7)), (0, .6, pluck(m - 12, .25, .7))), "tick")

    s = 4.4
    t = t_(s)
    two = lambda m, d: tone(np.full(len(t), m) + d * np.sin(2 * np.pi * 5 * t), [(1, 1), (2, .4), (3, .2)])
    add("hum", "A", "Two theremins, close together", steady((two(57, .12) + two(57.12, .1) + .6 * two(64, .1)) * (1 + .25 * np.sin(2 * np.pi * 2 * t)), 4))
    add("hum", "B", "Film saucer, pulsing", steady(two(50, 0) * (0.55 + 0.45 * np.sin(2 * np.pi * 8 * t)) + .5 * two(62, .5), 4))
    add("hum", "C", "Moving air", steady(peak(air([(0, 900), (.25, 1300), (.5, 900), (.75, 1300), (1, 900)], s, .12)) + .25 * two(62, .2), 4))

    add("button", "A", "Small pluck", pluck(74, .12, .5))
    add("button", "B", "Pop", lift_pop(1))

    add("race", "A", "Up and land: a slide and a bell", mix((0, .8, theremin([(0, 62), (1, 74)], .28, vib=0) * env([(0, 0), (.2, .9), (1, .2)], .28)), (.28, 1, bell(81, .6)), (.28, .5, block(900))))
    add("buy", "A", "Credits: quick bells up", mix(*[(i * .05, .8, bell(m, .4)) for i, m in enumerate((74, 78, 81, 86))]))
    return o


# ---- packs on the PC ---------------------------------------------------------------------------------------------------

K = {"i": "Kenney - Interface Sounds", "m": "Kenney - Impact Sounds", "j": "Kenney - Music Jingles", "r": "Kenney - RPG Audio", "c": "Kenney - Casino Audio", "u": "Kenney - UI Audio"}
KENNEY = [
    ("lift_D1", "D", "Real things knocked", "i", "pluck_001", "lift1"), ("lift_D2", "D", "Real things knocked", "m", "impactWood_light_000", "lift2"),
    ("lift_D3", "D", "Real things knocked", "m", "impactWood_medium_000", "lift3"), ("lift_D4", "D", "Real things knocked", "m", "impactPlank_medium_000", "lift4"),
    ("lift_D5", "D", "Real things knocked", "m", "impactWood_heavy_000", "lift5"),
    ("bump_B", "B", "Tin, the saucer's own hull", "m", "impactTin_medium_000", "bump"), ("bump_C", "C", "Wood, the wall", "m", "impactWood_medium_002", "bump"),
    ("goal_C", "C", "Clean chime", "i", "confirmation_002", "goal"),
    ("win_C", "C", "Plucked strings running up", "j", "jingles_PIZZI10", "win"), ("win_D", "D", "Saxophone running up", "j", "jingles_SAX10", "win"),
    ("fail_C", "C", "Saxophone, four notes down", "j", "jingles_SAX07", "fail"), ("fail_D", "D", "Plucked strings, four notes down", "j", "jingles_PIZZI07", "fail"),
    ("tick_C1", "C", "Dry clock tick", "i", "tick_001", "tick"), ("button_C", "C", "Plain click", "i", "click_003", "button"),
    ("race_B", "B", "Cards sliding", "c", "card-slide-1", "race"), ("buy_B", "B", "Coins in the hand", "r", "handleCoins", "buy"), ("buy_C", "C", "Chips stacked", "c", "chips-stack-4", "buy"),
    ("drop_C", "C", "Soft thud only", "m", "impactSoft_heavy_000", "drop"),
]
SL = {"p": "Soundtrack Loops - CS Video Game Phrases 1 WAV", "f": "Soundtrack Loops - Foley V3 Human Body WAV",
      "s": "Soundtrack Loops - Scary Voices WAV", "v": "Soundtrack Loops - Vocal Magic WAV"}


def find(folder, name):
    hit = [f for f in glob.glob(f"{glob.escape(folder)}/**/*", recursive=True) if os.path.splitext(os.path.basename(f))[0] == name]
    if not hit:
        sys.exit(f"missing: {name} under {folder}")
    return hit[0]


def packs():
    o = {}
    for sid, opt, name, pack, stem, lev in KENNEY:
        y = trim(decode(find(f"{PACKS}/{K[pack]}", stem)), longest=1.9)
        if sid.startswith("lift_D"):  # a knock is no lift: a short rush of air in front of it
            c = int(sid[-1])
            s = (.06, .08, .12, .2, .35)[c - 1]
            y = mix((0, .5, peak(air([(0, 500), (1, 2600)], s)) * env([(0, 0), (.9, 1), (1, 0)], s)), (s * .8, 1, peak(y)))
        o[sid] = (sid.split("_")[0], opt, name, y, lev, f"{K[pack].replace('Kenney - ', 'Kenney, ')}: {stem}", "CC0")
    return o


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--yells")
    ap.add_argument("--only", help="moments to write, commas between")
    ap.add_argument("--soft", action="store_true", help="each sound gentler (TOR-T26-Q23)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    all_ = {k: (*v, "made in code (art/audio/sfx_make.py)", "our own") for k, v in own().items()}
    all_.update(packs())
    if a.yells:
        from voices import voices
        all_.update(voices(a.yells))
    listing = []
    for sid, (cue, opt, name, y, lev, src, lic) in sorted(all_.items()):
        if a.only and cue not in a.only.split(","):
            continue
        y = np.asarray(y, dtype=float)
        want = (SOFT_LEVEL if a.soft else LEVEL)[lev]
        y = level(soften(y, cue) if a.soft else y, want)
        if cue != "hum":
            y = fade(y, 0.001, 0.008)
        with wave.open(os.path.join(a.out, sid + ".wav"), "wb") as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
            w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
        listing.append({"id": sid, "cue": cue, "opt": opt, "name": name, "s": round(len(y) / SR, 3), "heard": round(heard(y), 1),
                        "want": want, "peak": round(float(np.max(np.abs(y))), 2), "source": src, "licence": lic})
    if a.only:  # the moments not written this time keep their rows
        done = {r["id"] for r in listing}
        old = os.path.join(a.out, "sounds.json")
        kept = json.load(open(old, encoding="utf-8")) if os.path.exists(old) else []
        listing = sorted(listing + [r for r in kept if r["id"] not in done], key=lambda r: r["id"])
    with open(os.path.join(a.out, "sounds.json"), "w", encoding="utf-8", newline="") as h:
        json.dump(listing, h, indent=1)
    for r in listing:
        off = r["heard"] - r["want"]
        print(f"{r['id']:12s} {r['s']:6.2f} s  heard {r['heard']:6.1f} (want {r['want']}{'' if abs(off) < 1 else f', OFF {off:+.1f}'})  peak {r['peak']:.2f}  {r['source']}")


if __name__ == "__main__":
    main()
