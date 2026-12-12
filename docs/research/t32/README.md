# TOR-T32 chat 2's measures (docs/research/mobile-3d.md, section C)

Scratch probes pasted into the dev page (`npm run dev`, `?test&fresh&noclock&level=N&stage=x,z,5&stand`); they change
no game code. The three.js module URL carries Vite's version hash of 2026-12-12 (`?v=d053de96`): take the current one
from the page's loaded resources.

- `split_probe.js`: one frame's calls, triangles, vertices and instances in view, per layer.
- `front_probe.js`: the share of pixels `FrontSide` changes, with its pass and fail cases.
- `scan_iframe_run.js`: every scan spot of round 1 staged on the PC; its output is `pc_scan.json`.
- `spots.json`: round 1's scan spots and their fps, from `node tools/stand_read.ts docs/sessions/frames --round t32-1-scan --json`.
- `join.py`: joins the two and fits the loss (`python join.py`, run in this folder; writes `joined.json`, not kept);
  `join_fail.py` its fail cases (needs `joined.json`).

Chat 3's (2026-12-12):

- `chunk_draws.ts`: per level, the kind-and-variant groups today and with 32 m chunks (`node docs/research/t32/chunk_draws.ts`
  from the project root; the thing counts are the sim's, 410 at level 6 against the page's 424, not traced).
- `mutate.py`: runs a test file against mutated copies of its module in `.t32-mut/` (removed after), for the fail cases.
- `save_server.mjs`: takes PNGs posted from the dev page into `./shots` (port 5199, 20 min limit); `m2_crops.py` cuts the
  before, after and red-mask crops (3x) round a cluster of changed pixels. The M2 probe itself (the page's `__m2(level,
  spots)`: stage, pause, a shot with both sides, `FrontSide` on every opaque double sided material of an InstancedMesh, a
  shot, restored, a shot; the changed pixels clustered in 24 px cells) is described in the ticket's run log, chat 3.
