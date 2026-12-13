"""TOR-T29 chat 2: writes art/sheets/TOR-T29/page_shots.json, the store page's screens for the kit's page_shots.mjs, from a
lived-in save (level 9 open, 22 stars, 11 of 16 cards, the pink saucer and the propeller cap, a race running in 2nd). The
race's end is set 45 h from when this runs, so the home card's countdown reads like a real one: run it right before the shots.
    python art/sheets/TOR-T29/page_shots_make.py
then  node <kit>/scripts/page_shots.mjs http://localhost:4180/ art/sheets/TOR-T29/page_shots.json <scratch out> [names]
"""
import json
import time
from pathlib import Path

prog = {"unlocked": 9, "credits": 640, "upgrades": {"startSize": 2, "speed": 2, "time": 1}, "metUpgrades": True,
        "cards": ["farmer-2", "farmer-1", "farmer-0", "crop", "bucket", "fence", "crate", "scarecrow", "tractor", "cart", "shed"],
        "newCards": [], "stars": [3, 3, 2, 3, 3, 3, 2, 3], "warnRace": True, "saucer": "S1-pink", "hat": "propeller",
        "seenLooks": ["straw", "S1-pink", "propeller"]}
race = {"v": 1, "status": "running", "race": 1, "arm": "A", "openedAt": 0, "endsAt": int(time.time() * 1000) + 45 * 3600 * 1000,
        "startLevel": 6, "player": 3,
        "rivals": [{"wins": 2, "level": 6, "seed": 11}, {"wins": 4, "level": 6, "seed": 22}, {"wins": 1, "level": 6, "seed": 33},
                   {"wins": 3, "level": 6, "seed": 44}],
        "finished": 3, "last": None, "result": None, "paid": False}
store = {"tor.progress.v1": json.dumps(prog), "tor.race.v1": json.dumps(race)}
home = [{"wait": {"screen": "home"}, "ms": 20000}, {"sleep": 1500}]


def screen(tap: str, flag: str) -> list:
    return home + [{"tap": tap}, {"wait": {flag: True}, "ms": 5000}, {"sleep": 1500}]


win = [{"wait": {"phase": "won", "carded": True}, "ms": 90000}, {"sleep": 1500}]
spec = {"size": "360x640@3", "shots": [
    {"name": "title", "link": "fresh", "storage": "clear", "steps": [{"wait": {"title": True}, "ms": 20000}, {"sleep": 2000}]},
    {"name": "home", "link": "ab=A", "storage": store, "steps": home},
    {"name": "upgrades", "link": "ab=A", "storage": store, "steps": screen("upgrades", "upgrades")},
    {"name": "album", "link": "ab=A", "storage": store, "steps": screen("album", "album")},
    {"name": "looks", "link": "ab=A", "storage": store, "steps": screen("looks", "looks")},
    {"name": "levels", "link": "ab=A", "storage": store, "steps": screen("levels", "levels")},
    {"name": "win", "link": "level=9&bot=high&ab=A", "storage": store, "steps": win, "limit": 120},
    {"name": "race", "link": "level=9&bot=high&ab=A", "storage": store,
     "steps": win + [{"tap": "card"}, {"wait": {"race.strip": True}, "ms": 5000}, {"sleep": 2500}], "limit": 120},
]}
out = Path(__file__).with_name("page_shots.json")
out.write_text(json.dumps(spec, indent=1) + "\n", encoding="utf-8", newline="\n")
print(out)
