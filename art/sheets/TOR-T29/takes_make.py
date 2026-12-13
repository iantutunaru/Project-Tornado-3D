"""TOR-T29 chat 2b: the pick sheet's captures. For each take recorded by tab_video.mjs (chat 2b; the kit's page_video.mjs before it; scenes in
page_video.json): lays it into the wide frame with page_cut.py (trimmed by --start, since the game's first frame differs
from the rest: one hard cut at 1.12 to 1.15 s in the untrimmed level 20), reads the framed take with the kit's trailer_probe.py,
keeps its sheet as a JPG, and writes takes/takes.json for pick.html.
    python art/sheets/TOR-T29/takes_make.py <frame.png> <takes folder> <scene>=<title> [<scene>=<title> ...] [--start 1.2]
      e.g. python art/sheets/TOR-T29/takes_make.py <scratch>/frame.png <scratch>/takes "L20=Level 20, high bot"
Writes art/sheets/TOR-T29/takes/<scene>.mp4 (git ignores them), <scene>.jpg and takes.json (each take's probe numbers). Exit 1 when a step fails.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

here = Path(__file__).parent
kit = Path.home() / ".claude/skills/browser-game-kit/scripts"
a = argparse.ArgumentParser()
a.add_argument("frame")
a.add_argument("takes")
a.add_argument("scenes", nargs="+")
a.add_argument("--start", type=float, default=1.2)
o = a.parse_args()
out = here / "takes"
out.mkdir(exist_ok=True)
rows = []
for k, pair in enumerate(o.scenes):
    name, _, title = pair.partition("=")
    src = Path(o.takes) / f"{name}.mp4"
    mp4 = out / f"{name}.mp4"
    r = subprocess.run([sys.executable, str(here / "page_cut.py"), o.frame, str(src), str(mp4), "--start", str(o.start)], timeout=360)
    if r.returncode:
        raise SystemExit(f"page_cut failed on {src}")
    r = subprocess.run([sys.executable, str(kit / "trailer_probe.py"), str(mp4), str(out), name], capture_output=True, text=True,
                       timeout=300)
    print(r.stdout.strip() or r.stderr.strip())
    if r.returncode:
        raise SystemExit(f"trailer_probe failed on {mp4}")
    pj = out / f"{name}.json"
    probe = json.loads(pj.read_text(encoding="utf-8"))
    probe.pop("src", None)  # an absolute path on this PC
    pj.unlink()
    png = out / f"{name}.png"
    Image.open(png).convert("RGB").save(out / f"{name}.jpg", quality=82)
    png.unlink()
    rows.append({"letter": chr(ord("A") + k), "name": name, "title": title, "probe": probe})
for row in rows:
    p = row["probe"]
    row["facts"] = f"{p['seconds']} s, {len(p['cuts'])} hard cuts, sound mean {p['mean_db']} dB, peak {p['peak_db']} dB"
(out / "takes.json").write_text(json.dumps(rows, indent=1) + "\n", encoding="utf-8", newline="\n")
print(out / "takes.json")
