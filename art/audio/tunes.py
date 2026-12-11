"""TOR-T26-Q18, Q19: four tunes written as notes and played by instruments made in code, so nothing in them can be out of tune and
each loops to the sample (a note's tail that passes the end rings on over the start).

  python art/audio/tunes.py <out folder> [--only play_movie]

  play_movie, home_movie     the 1950s B-movie comedy without a theremin: clarinet, vibraphone, plucked strings, upright bass
  play_light, home_light     light casual music: marimba, ukulele, round bass

Writes <name>.flac and <name>.json (bpm, key, seconds). A tune is a list of bars; a bar's notes are "beat length note" with
commas between, beats from 0. Every instrument is a sum of exact harmonics, each fading in its own time, dull on purpose:
little above 3 kHz (TOR-T26-Q23).
"""
import argparse, json, os, subprocess, wave
import numpy as np
from sfx_make import FFMPEG, SR, hz

NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(n):
    return 12 * (int(n[-1]) + 1) + NAMES[n[0]] + n.count("#") - n[1:].count("b")


# ---- instruments: (midi, seconds held, loudness) -> mono samples ------------------------------------------------------

def soft(y, a, r):
    n, m = max(1, int(a * SR)), max(1, int(r * SR))
    y[:n] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
    y[-m:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(m) / m)
    return y


def struck(m, s, parts, attack):
    """parts: (harmonic, gain, seconds to fall by 60 dB)."""
    t = np.arange(int(s * SR)) / SR
    f = float(hz(m))
    return soft(sum(g * np.sin(2 * np.pi * f * k * t) * 10 ** (-3 * t / d) for k, g, d in parts if f * k < 9000), attack, 0.06)


def marimba(m, s, v):
    d = 1.5 * 2 ** ((60 - m) / 18)
    return v * struck(m, max(0.5, d * 0.8), [(1, 1, d), (4, 0.16 * v, d * 0.28), (10, 0.03 * v, d * 0.08)], 0.004)


def vibes(m, s, v):
    d = 4.5 * 2 ** ((65 - m) / 24)
    y = struck(m, s + 0.5, [(1, 1, d), (4, 0.10 * v, d * 0.3), (10, 0.015 * v, 0.12)], 0.005)
    n = int(0.45 * SR)  # the damper comes down when the note ends
    y[-n:] *= np.linspace(1, 0, n) ** 2
    t = np.arange(len(y)) / SR
    return v * y * (1 - 0.13 * (0.5 - 0.5 * np.cos(2 * np.pi * 4.6 * t)))


def string(m, s, v, at, dull, d, body):
    """A plucked string: plucked at the share `at` of its length, its harmonics thinning by `dull`, its ring `d` seconds."""
    parts = [(k, np.sin(np.pi * k * at) / k ** dull, d / (1 + 0.35 * (k - 1))) for k in range(1, 15)]
    y = struck(m, min(s + 0.25, d), parts, 0.003)
    t = np.arange(len(y)) / SR
    return v * (y / (np.abs(y).max() + 1e-9) + body * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60))


def pizz(m, s, v):
    return string(m, 0.5, v, 0.23, 1.5, 0.75 * 2 ** ((60 - m) / 30), 0.12)


def uke(m, s, v):
    return string(m, s, v, 0.3, 1.45, 1.3 * 2 ** ((67 - m) / 30), 0.10)


def bass(m, s, v):
    return string(m, s, v, 0.28, 1.35, 1.9, 0.10)


def clarinet(m, s, v):
    s += 0.05
    t = np.arange(int(s * SR)) / SR
    f = float(hz(m)) * 2 ** (0.05 * np.sin(2 * np.pi * 5.0 * t) * np.clip((t - 0.35) / 0.4, 0, 1) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    open_ = 0.6 + 0.4 * np.clip(t / 0.12, 0, 1)  # the tone opens as the note speaks
    top = np.clip((84 - m) / 24, 0.25, 1)  # higher notes are purer
    y = sum(g * np.sin(k * ph) * open_ ** k for k, g in ((1, 1), (2, 0.05), (3, 0.36 * top), (4, 0.03), (5, 0.15 * top), (7, 0.05 * top)))
    swell = 0.82 + 0.18 * np.sin(np.pi * np.clip(t / s, 0, 1))
    return v * soft(y * swell, 0.035, 0.07)


def noise(rng, s, lo, hi, shape):
    n = int(s * SR)
    f = np.fft.rfft(rng.standard_normal(n))
    q = np.fft.rfftfreq(n, 1 / SR)
    y = np.fft.irfft(f * np.exp(-0.5 * (np.log2(np.maximum(q, 1) / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2)) ** 2), n)
    return y / np.abs(y).max() * shape(np.arange(n) / n)


def knock(m, s, v):
    t = np.arange(int(0.12 * SR)) / SR
    f = float(hz(m))
    return v * soft((np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 60)) * np.exp(-t * 45), 0.001, 0.02)


# ---- the band --------------------------------------------------------------------------------------------------------

class Band:
    def __init__(self, bpm, bars, swing=0.5, seed=1):
        self.beat, self.bars, self.swing = 60 / bpm, bars, swing
        self.n = int(round(bars * 4 * self.beat * SR))
        self.out = np.zeros((self.n, 2))
        self.rng = np.random.default_rng(seed)

    def time(self, bar, beat):
        whole, part = int(beat // 1), beat % 1
        part = part * 2 * self.swing if part <= 0.5 else self.swing + (part - 0.5) * 2 * (1 - self.swing)
        return (bar * 4 + whole + part) * self.beat

    def put(self, y, t, pan):
        i = (int(round(t * SR)) + np.arange(len(y))) % self.n  # past the end is the start again: the loop has no seam
        a = (pan + 1) * np.pi / 4
        np.add.at(self.out, (i, 0), y * np.cos(a)), np.add.at(self.out, (i, 1), y * np.sin(a))

    def note(self, play, bar, beat, length, m, v, pan, loose=0.005):
        t = self.time(bar, beat) + self.rng.normal(0, loose)
        self.put(play(m, length * self.beat, v * self.rng.uniform(0.9, 1.06)), t, pan)

    def line(self, play, first, text, v, pan, up=0):
        """Bars apart by |, notes "beat length note" apart by commas."""
        for i, bar in enumerate(text.split("|")):
            for part in bar.split(","):
                if part.strip():
                    beat, length, n = part.split()
                    self.note(play, first + i, float(beat), float(length), midi(n) + up, v, pan)

    def chords(self, play, first, names, shapes, hits, v, pan, spread=0.0):
        """A chord on each hit (beat, length, gain, up or down); spread: seconds from string to string."""
        for i, name in enumerate(names.split()):
            for part, (name_, half) in enumerate([(x, len(name.split("/"))) for x in name.split("/")]):
                for beat, length, g, way in hits:
                    if not part * 4 / half <= beat < (part + 1) * 4 / half:
                        continue
                    notes = [midi(x) for x in shapes[name_].split()]
                    t = self.time(first + i, beat) + self.rng.normal(0, 0.004)
                    for k, m in enumerate(notes if way > 0 else notes[::-1]):
                        self.put(play(m, length * self.beat, v * g * self.rng.uniform(0.9, 1.05)), t + k * spread, pan + 0.12 * (k - 1.5) / 1.5)

    def brush(self, first, bars, hits, v, lo=900, hi=3200, pan=0.25):
        for b in range(first, first + bars):
            for beat, s, g in hits:
                self.put(v * g * self.rng.uniform(0.8, 1.1) * noise(self.rng, s, lo, hi, lambda u: np.sin(np.pi * u ** 0.45) ** 2), self.time(b, beat), pan)

    def room(self, wet=0.16, s=0.9):
        """A small warm room, laid round the loop's end as the notes are."""
        n = int(s * SR)
        t = np.arange(n) / SR
        q = np.fft.rfftfreq(self.n, 1 / SR)
        for c in (0, 1):
            ir = np.zeros(self.n)
            ir[int(0.012 * SR):int(0.012 * SR) + n] = self.rng.standard_normal(n) * 10 ** (-3 * t / s)
            h = np.fft.rfft(ir) / (1 + (q / 2200) ** 2) * (q / (q + 200))
            h /= np.sqrt(np.mean(np.abs(h) ** 2))
            dry = np.fft.rfft(self.out[:, c])
            self.out[:, c] = np.fft.irfft(dry + wet * dry * h, self.n)
        return self.out


# ---- the tunes -------------------------------------------------------------------------------------------------------

MINOR = {"Dm": "F3 A3 D4", "Gm": "G3 Bb3 D4", "Gm6": "G3 Bb3 E4", "A7": "G3 C#4 E4", "Bb": "F3 Bb3 D4", "F": "F3 A3 C4", "C7": "E3 Bb3 C4",
         "Em": "G3 Bb3 D4", "Dm7": "F3 A3 C4", "Gm7": "F3 Bb3 D4"}
UKE = {"D": "A4 D4 F#4 A4", "G": "G4 D4 G4 B4", "A": "A4 C#4 E4 A4", "Bm": "B4 D4 F#4 B4", "Em": "G4 E4 G4 B4", "F#m": "A4 C#4 F#4 A4", "A7": "G4 C#4 E4 A4"}

SNEAK = ("0.5 .5 A4, 1 .9 D5, 2 .5 E5, 2.5 1.4 F5 | 0 .5 E5, .5 .5 D5, 1 2 A4 | 0.5 .5 Bb4, 1 .9 D5, 2 .5 E5, 2.5 1.4 G5 | 0 .5 F5, .5 .5 E5, 1 2 C#5 |"
         "0.5 .5 A4, 1 .9 D5, 2 .5 E5, 2.5 1.4 F5 | 0 .5 F5, .5 .5 G5, 1 .9 F5, 2 1.5 D5 | 0 .9 E5, 1 .5 C#5, 1.5 .5 D5, 2 .9 E5, 3 .9 A4 | 0 2 D5")


def play_movie():
    b = Band(116, 32, swing=0.58, seed=3)
    a = "Dm Dm Gm6 A7 Dm Bb A7 Dm"
    mid = "F C7 Dm A7 Bb F Gm A7"
    two = ("0 1 D2, 2 1 A2 | 0 1 D2, 2 1 A2, 3.5 .5 F#2 | 0 1 G2, 2 1 D2 | 0 1 A2, 2 1 E2, 3.5 .5 C#2 | 0 1 D2, 2 1 A2 | 0 1 Bb2, 2 1 F2 | 0 1 A2, 2 1 E2 | 0 1 D2, 2 .9 A2, 3 .9 D2")
    walk = ("0 1 D2, 1 1 F2, 2 1 A2, 3 1 F2 | 0 1 D2, 1 1 E2, 2 1 F2, 3 1 F#2 | 0 1 G2, 1 1 Bb2, 2 1 D3, 3 1 Bb2 | 0 1 A2, 1 1 G2, 2 1 E2, 3 1 C#2 |"
            "0 1 D2, 1 1 F2, 2 1 A2, 3 1 C3 | 0 1 Bb2, 1 1 A2, 2 1 F2, 3 1 Bb2 | 0 1 A2, 1 1 G2, 2 1 E2, 3 1 C#2 | 0 1 D2, 2 .9 A2, 3 .9 D2")
    for first in (0, 8):
        b.line(bass, first, two, 0.62, 0)
    b.line(bass, 16, "0 1 F2, 2 1 C3 | 0 1 C3, 2 1 G2 | 0 1 D2, 2 1 A2 | 0 1 A2, 2 1 E2 | 0 1 Bb2, 2 1 F2 | 0 1 F2, 2 1 C3 | 0 1 G2, 2 1 D3 | 0 1 A2, 1 1 G2, 2 1 E2, 3 1 C#2", 0.62, 0)
    b.line(bass, 24, walk, 0.58, 0)
    off = [(1, .5, 1, 1), (3, .5, 1, 1)]
    for first, names in ((0, a), (8, a), (16, mid), (24, a)):
        b.chords(pizz, first, names, MINOR, off, 0.17, -0.35)
    b.line(clarinet, 0, SNEAK, 0.30, 0.1)
    b.line(vibes, 0, "| 3 1 A4 || 3 1 E5 |||| 2 .5 A4, 2.5 .5 D5, 3 1 F5", 0.24, 0.4)
    b.line(pizz, 8, SNEAK, 0.42, -0.2)                            # second time: plucked, the vibraphone above it
    b.line(vibes, 8, SNEAK, 0.20, 0.4)
    b.line(clarinet, 8, "0 3.6 F4 | 0 3.6 F4 | 0 3.6 G4 | 0 3.6 G4 | 0 3.6 F4 | 0 3.6 F4 | 0 3.6 E4 | 0 2 F4", 0.15, 0.1)
    b.line(vibes, 16, "0 1.5 F5, 1.5 .5 E5, 2 1 F5, 3 1 A5 | 0 3 G5, 3 1 E5 | 0 1.5 F5, 1.5 .5 E5, 2 1 F5, 3 1 D5 | 0 3 E5, 3 1 C#5 |"
                      "0 1.5 D5, 1.5 .5 C5, 2 1 D5, 3 1 F5 | 0 3 C5, 3 1 A4 | 0 1 Bb4, 1 1 D5, 2 1 G5, 3 1 F5 | 0 2 E5, 2 1 C#5, 3 1 A4", 0.34, 0.3)
    b.line(clarinet, 16, "0 3.8 A4 | 0 3.8 Bb4 | 0 3.8 A4 | 0 3.8 G4 | 0 3.8 F4 | 0 3.8 F4 | 0 3.8 G4 | 0 3.8 G4", 0.16, -0.1)
    b.line(clarinet, 24, SNEAK, 0.30, 0.1)
    b.line(vibes, 24, "0 3.5 D4 | 0 3.5 F4 | 0 3.5 G4 | 0 3.5 E4 | 0 3.5 F4 | 0 3.5 D4 | 0 3.5 E4 | 2 .5 A4, 2.5 .5 D5, 3 1 F5", 0.18, 0.4)
    b.brush(0, 32, [(1, .16, 1), (3, .16, 1), (0, .3, .4), (2, .3, .4)], 0.035)
    for bar in range(0, 32, 2):
        b.note(knock, bar + 1, 3.5, .2, 79, 0.06, 0.5), b.note(knock, bar + 1, 3, .2, 84, 0.05, 0.5)
    return b.room(), 116, "D minor"


def home_movie():
    b = Band(80, 16, swing=0.6, seed=5)
    names = "Dm7 Gm7 C7 F Bb Em/A7 Dm A7"
    tune = ("0 1.5 A4, 1.5 .5 D5, 2 2 F5 | 0 1 D5, 1 1 Bb4, 2 2 G4 | 0 1.5 G4, 1.5 .5 C5, 2 2 E5 | 0 1 C5, 1 1 A4, 2 2 F4 |"
            "0 1.5 F4, 1.5 .5 Bb4, 2 2 D5 | 0 1 G4, 1 1 Bb4, 2 1 C#5, 3 1 E5 | 0 1.5 F5, 1.5 .5 E5, 2 2 D5 |")
    for first in (0, 8):
        b.line(bass, first, "0 2 D2, 2 2 A2 | 0 2 G2, 2 2 D3 | 0 2 C3, 2 2 G2 | 0 2 F2, 2 2 C3 | 0 2 Bb2, 2 2 F2 | 0 2 E2, 2 2 A2 | 0 2 D2, 2 2 A2 | 0 2 A2, 2 1 G2, 3 1 E2", 0.58, 0)
    b.chords(pizz, 0, names, MINOR, [(1, .5, 1, 1), (3, .5, .8, 1)], 0.12, -0.35)
    b.chords(vibes, 8, names, MINOR, [(1, .9, 1, 1), (3, .9, .8, 1)], 0.10, 0.35)
    b.line(vibes, 0, tune + " 1 .5 A4, 1.5 .5 C#5, 2 2 E5", 0.34, 0.25)
    b.line(clarinet, 0, "0 3.8 F4 | 0 3.8 F4 | 0 3.8 E4 | 0 3.8 C4 | 0 3.8 D4 | 0 1.9 D4, 2 1.9 C#4 | 0 3.8 F4 | 0 3.8 E4", 0.12, -0.1)
    b.line(clarinet, 8, tune + " 1 .5 A4, 1.5 .5 C#5, 2 1.9 E5", 0.27, 0.05)
    b.brush(0, 16, [(1, .22, 1), (3, .22, 1), (0, .5, .5), (2, .5, .5)], 0.03)
    return b.room(0.2, 1.1), 80, "D minor"


STRUM = [(0, 1.2, 1, 1), (1, .6, .75, 1), (1.5, .6, .55, -1), (2.5, .6, .6, -1), (3, .6, .8, 1), (3.5, .5, .5, -1)]


def play_light():
    b = Band(112, 32, swing=0.53, seed=7)
    a = "D G D A Bm G A D"
    mid = "G A F#m Bm G A D A7"
    tune = ("0 .5 F#5, .5 .5 A5, 1.5 .5 F#5, 2 .5 E5, 2.5 .5 D5, 3 1 A4 | 0 .5 B4, .5 .5 D5, 1.5 .5 B4, 2 1 D5, 3 1 E5 |"
            "0 .5 F#5, .5 .5 A5, 1.5 .5 F#5, 2 .5 E5, 2.5 .5 D5, 3 1 F#5 | 0 1.5 E5, 2 .5 C#5, 2.5 .5 B4, 3 1 A4 |"
            "0 .5 D5, .5 .5 F#5, 1.5 .5 D5, 2 .5 F#5, 2.5 .5 E5, 3 1 D5 | 0 .5 B4, .5 .5 D5, 1.5 .5 G5, 2 .5 F#5, 2.5 .5 E5, 3 1 D5 |"
            "0 .5 C#5, .5 .5 E5, 1.5 .5 A5, 2 .5 G5, 2.5 .5 E5, 3 1 C#5 | 0 2 D5")
    roots = {"D": ("D2", "A2"), "G": ("G2", "D3"), "A": ("A2", "E2"), "A7": ("A2", "E2"), "Bm": ("B2", "F#2"), "F#m": ("F#2", "C#3")}
    for first, names in ((0, a), (8, a), (16, mid), (24, a)):
        b.chords(uke, first, names, UKE, STRUM, 0.085, -0.3, spread=0.011)
        for i, c in enumerate(names.split()):
            r, f = roots[c]
            b.line(bass, first + i, f"0 1.4 {r}, 1.5 .5 {r}, 2 1 {f}, 3.5 .5 {r}", 0.5, 0)
    b.line(marimba, 0, tune, 0.46, 0.2)
    b.line(marimba, 8, tune, 0.42, 0.2), b.line(vibes, 8, tune, 0.16, 0.4)
    b.line(clarinet, 8, "|||| 0 3.8 F#4 | 0 3.8 G4 | 0 3.8 G4 | 0 2 F#4", 0.12, -0.1)
    b.line(clarinet, 16, "0 1.5 B4, 1.5 .5 D5, 2 1.9 G5 | 0 1.5 E5, 1.5 .5 C#5, 2 1.9 A4 | 0 1.5 A4, 1.5 .5 C#5, 2 1.9 F#5 | 0 3 D5 |"
                         "0 1.5 B4, 1.5 .5 D5, 2 .9 G5, 3 .9 A5 | 0 1.9 E5, 2 1.9 C#5 | 0 3 F#5 | 0 1 E5, 1 1 C#5, 2 1.9 A4", 0.26, 0.05)
    arps = {"G": "G4 B4 D5", "A": "A4 C#5 E5", "F#m": "F#4 A4 C#5", "Bm": "F#4 B4 D5", "D": "F#4 A4 D5", "A7": "G4 C#5 E5"}
    for i, c in enumerate(mid.split()):
        x, y, z = arps[c].split()
        b.line(marimba, 16 + i, f".5 .5 {x}, 1 .5 {y}, 1.5 .5 {z}, 2.5 .5 {y}, 3 .5 {z}, 3.5 .5 {y}", 0.2, 0.3)
    b.line(marimba, 24, tune, 0.46, 0.2)
    b.brush(0, 32, [(x / 2, .07, 1 if x % 2 else .5) for x in range(8)], 0.026, 1500, 4200, 0.35)
    return b.room(0.14, 0.7), 112, "D major"


def home_light():
    b = Band(84, 16, swing=0.5, seed=9)
    names = "D Bm G A D Bm Em/A D"
    second = "G D G D Em G A A7"
    roots = {"D": "D2", "G": "G2", "A": "A2", "A7": "A2", "Bm": "B2", "Em": "E2"}
    for first, line in ((0, names), (8, second)):
        for i, name in enumerate(line.split()):
            halves = name.split("/")
            for h, c in enumerate(halves):
                g, c_, e, a = [x for x in UKE[c].split()]
                at = h * 2
                for k, (n, v) in enumerate([(c_, 1), (e, .7), (a, .85), (e, .6)] * (1 if len(halves) > 1 else 2)):
                    b.note(uke, first + i, at + k * 0.5, 1.2, midi(n), 0.2 * v, -0.25)
                b.note(bass, first + i, at, 1.8, midi(roots[c]), 0.46, 0)
                if len(halves) == 1:
                    b.note(bass, first + i, 2.5, 1.2, midi(roots[c]), 0.28, 0)
    b.line(marimba, 0, "0 1 F#5, 1 .5 E5, 1.5 .5 D5, 2 2 A4 | 0 1 D5, 1 .5 C#5, 1.5 .5 B4, 2 2 F#4 | 0 1 G4, 1 1 B4, 2 1 D5, 3 1 G5 | 0 1.5 E5, 1.5 .5 D5, 2 2 C#5 |"
                       "0 1 F#5, 1 .5 E5, 1.5 .5 D5, 2 2 A4 | 0 1 D5, 1 .5 C#5, 1.5 .5 B4, 2 2 F#4 | 0 1 G4, 1 1 B4, 2 1 C#5, 3 1 E5 | 0 3 D5", 0.4, 0.2)
    b.line(vibes, 8, "0 2 B4, 2 1 D5, 3 1 G5 | 0 3 F#5 | 0 2 B4, 2 1 D5, 3 1 G5 | 0 3 A5 | 0 2 G5, 2 1 F#5, 3 1 E5 | 0 2 D5, 2 1 B4, 3 1 G4 | 0 2 A4, 2 1 C#5, 3 1 E5 | 0 1 G5, 1 1 E5, 2 2 C#5", 0.27, 0.3)
    b.line(clarinet, 0, "0 3.8 F#4 | 0 3.8 D4 | 0 3.8 D4 | 0 3.8 E4 | 0 3.8 F#4 | 0 3.8 D4 | 0 1.9 E4, 2 1.9 E4 | 0 3.6 F#4", 0.09, 0)
    b.line(clarinet, 8, "0 3.8 D4 | 0 3.8 F#4 | 0 3.8 D4 | 0 3.8 F#4 | 0 3.8 E4 | 0 3.8 G4 | 0 3.8 E4 | 0 3.8 E4", 0.09, 0)
    return b.room(0.2, 1.0), 84, "D major"


TUNES = {f.__name__: f for f in (play_movie, play_light, home_movie, home_light)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out"), ap.add_argument("--only", choices=list(TUNES))
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for name, tune in TUNES.items():
        if a.only in (None, name):
            y, bpm, key = tune()
            y = y / np.abs(y).max() * 0.8
            path = os.path.join(a.out, name)
            with wave.open(path + ".wav", "wb") as w:
                w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
                w.writeframes((y * 32767).astype(np.int16).tobytes())
            subprocess.run([FFMPEG, "-v", "error", "-y", "-i", path + ".wav", path + ".flac"], check=True)
            os.remove(path + ".wav")
            with open(path + ".json", "w", encoding="utf-8", newline="") as h:
                json.dump({"made": "written as notes, instruments in code (art/audio/tunes.py)", "bpm": bpm, "key": key, "seconds": len(y) / SR, "whole": True}, h, indent=1)
            print(f"{name}: {len(y) / SR:.2f} s, {bpm} bpm, {key}, peak over rms {20 * np.log10(np.abs(y).max() / np.sqrt(np.mean(y ** 2))):.1f} dB", flush=True)


if __name__ == "__main__":
    main()
