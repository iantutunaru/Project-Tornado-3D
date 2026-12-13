"""TOR-T29 chat 2c: builds the store page's picked files into page/ from the pick sheet's sources.
  screenshots  the five picked shots (TOR-T29-Q13), in order, as page/screenshots/<n>-<name>.png (1080 x 1920, from the WebPs)
  trailer      the picked take, A level 20 (TOR-T29-Q14), copied to page/trailer.mp4 (git ignores it, page/.gitignore)
  gif          6 s of that take for the README: the game column (x 656, 608 wide in the 1920 x 1080 frame, page_cut.py)
               from 14.2 s (the greenhouse, the silos in the beam, the barn lifted at 19 s; the win card shows at 20.35 s),
               300 px wide like Sushi Parade's gameplay.gif (300 x 534); 12 frames a second and 128 colours, no dither:
               5.2 MB, 5,197,211 bytes (the camera moves every frame: 15 a second with dither gave 8 to 9 MB; 64 colours turned the barn brown)
  readme       the five screenshots at 432 x 768 for the README, page/readme/shot-<n>.jpg (JPEG, quality 85), scaled
               from page/screenshots/: run it after `screenshots` whenever a screenshot is made again (TOR-T29 chat 3c)
    python art/sheets/TOR-T29/page_make.py [screenshots] [readme] [trailer] [gif]     (none: all four)
Each step checks what it wrote (size, frame count, length) and exits 1 when a check fails.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

here = Path(__file__).parent
page = here.parents[2] / "page"
SHOTS = [("02_L1_old_farmer", "1-level-1-old-farmer"), ("04_L12_tractor", "2-level-12-tractor"),
         ("05_L20_barn", "3-level-20-barn"), ("08_race", "4-saucer-race"), ("07_win", "5-order-filled")]
TAKE = here / "takes" / "L20.mp4"
GIF_START, GIF_SECONDS, GIF_W, GIF_FPS = 14.2, 6.0, 300, 12
README_SIZE = (432, 768)  # twice the 216 px the README shows a shot at
COLUMN = (608, 1080, 656, 0)  # w, h, x, y of the game in the wide frame (page_cut.py)


def fail(msg: str) -> None:
    raise SystemExit(f"FAIL {msg}")


def screenshots() -> None:
    out = page / "screenshots"
    out.mkdir(parents=True, exist_ok=True)
    for src, name in SHOTS:
        im = Image.open(here / "shots" / f"{src}.webp").convert("RGB")
        if im.size != (1080, 1920):
            fail(f"{src} is {im.size}, not 1080 x 1920")
        p = out / f"{name}.png"
        im.save(p, optimize=True)
        print(f"ok {p.name} {Image.open(p).size} {p.stat().st_size // 1024} KB")
    extra = sorted(set(f.name for f in out.glob("*.png")) - {f"{n}.png" for _, n in SHOTS})
    if extra:
        fail(f"page/screenshots holds files that are not picks: {extra}")


def readme() -> None:
    out = page / "readme"
    out.mkdir(parents=True, exist_ok=True)
    for n, (_, name) in enumerate(SHOTS, 1):
        src = page / "screenshots" / f"{name}.png"
        if not src.exists():
            fail(f"page/screenshots/{name}.png is missing: run the screenshots step first")
        im = Image.open(src).convert("RGB")
        if im.size != (1080, 1920):
            fail(f"{name}.png is {im.size}, not 1080 x 1920")
        p = out / f"shot-{n}.jpg"
        im.resize(README_SIZE, Image.LANCZOS).save(p, quality=85, optimize=True)
        if Image.open(p).size != README_SIZE:
            fail(f"{p.name} is {Image.open(p).size}, not {README_SIZE}")
        print(f"ok {p.name} {Image.open(p).size} {p.stat().st_size // 1024} KB, from {name}.png")
    extra = sorted(set(f.name for f in out.iterdir()) - {f"shot-{n}.jpg" for n in range(1, len(SHOTS) + 1)})
    if extra:
        fail(f"page/readme holds files that are not the five shots: {extra}")


def probe(path: Path) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries",
                        "stream=codec_name,width,height,nb_read_frames:format=duration", "-of", "json", str(path)],
                       capture_output=True, text=True, timeout=120)
    if r.returncode:
        fail(f"ffprobe on {path}: {r.stderr.strip()}")
    return json.loads(r.stdout)


def trailer() -> None:
    p = page / "trailer.mp4"
    shutil.copyfile(TAKE, p)
    info = probe(p)
    v = next(s for s in info["streams"] if s.get("width"))
    a = [s for s in info["streams"] if s["codec_name"] == "aac"]
    secs = float(info["format"]["duration"])
    if (v["width"], v["height"]) != (1920, 1080) or not a or not 20 <= secs <= 30:
        fail(f"trailer: {v['width']} x {v['height']}, sound {bool(a)}, {secs:.2f} s")
    print(f"ok trailer.mp4 1920 x 1080, sound, {secs:.2f} s, {p.stat().st_size // (1 << 20)} MB")


def gif() -> None:
    p = page / "gameplay.gif"
    w, h, x, y = COLUMN
    graph = (f"crop={w}:{h}:{x}:{y},fps={GIF_FPS},scale={GIF_W}:-2:flags=lanczos,split[a][b];"
             "[a]palettegen=max_colors=128:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle")
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(GIF_START), "-t", str(GIF_SECONDS), "-i", str(TAKE),
                        "-filter_complex", graph, "-loop", "0", str(p)], timeout=300)
    if r.returncode:
        fail("ffmpeg could not make the GIF")
    im = Image.open(p)
    n = im.n_frames
    want = round(GIF_SECONDS * GIF_FPS)
    if im.size[0] != GIF_W or not 520 <= im.size[1] <= 540 or abs(n - want) > 1:
        fail(f"gif: {im.size}, {n} frames, want {GIF_W} wide, about 533 tall, {want} frames")
    print(f"ok gameplay.gif {im.size}, {n} frames, {im.info.get('duration')} ms a frame, {p.stat().st_size // 1024} KB")


steps = {"screenshots": screenshots, "readme": readme, "trailer": trailer, "gif": gif}
for name in sys.argv[1:] or list(steps):
    if name not in steps:
        fail(f"no step {name}; steps: {', '.join(steps)}")
    steps[name]()
