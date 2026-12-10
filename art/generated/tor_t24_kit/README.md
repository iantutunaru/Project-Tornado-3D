# TOR-T24 sheet 1's kit pictures

The pictures behind `art/sheets/TOR-T24/kit-A/`, `kit-B/` and `kit-C/` (TOR-T24-Q9, Q12, Q15), made in chat 3.
The raw runs (`r1/`) stay out of git: each picture is re-made from its job file with the same seed, and the exact
graph of every picked one is kept in `picks/`.

- `make_jobs.py` writes `jobs_A.json`, `jobs_B.json` and `jobs_C.json` (nine pieces, seeds 11 and 23). A and B ran
  with the style model `torui` at step 1250 (`loras/tor/torui_1250.safetensors` in ComfyUI, copied from
  `E:/AI/train/tor-t24/output/torui/torui_000001250.safetensors`), C with `--lora none`; every run with `--cutout`,
  `--out art/generated/tor_t24_kit/r1/<A|B|C>`.
- `jobs2_*`: a second sound icon (still a 3D box). `jobs3_*`: the sound icon as a style pass over `speaker_init.png`
  (drawn by `speaker.py`), denoise 0.70 at 8 steps. `jobs4_*`: the gear on a dark navy background.
- `holefill.py` cuts each pick (the cut-out tool's outline with its holes filled back); `finals.py picks.json`
  shrinks the picks into the sheet's kit folders and writes the page's CSS block to `kit.css`.

**The cuts are not good enough yet** (the user, chat 3): outlines and glows shaved off, grey background left in
corners and shadows, cracks in light pieces. Chat 4 re-cuts them; the hand-over in the ticket says how.
