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
