# TOR-T33 sheet 1's pictures

The pictures behind `art/sheets/TOR-T33-sheet1.html` (TOR-T33-Q2 to Q6), made in chat 2. The raw runs (`r1/`) stay out of
git: each picture is re-made from its job file with the same seed. No reference picture comes from outside this folder and
`art/hero/` (TOR-Q13, TOR-Q10); the cat is never painted here, it is set in from the hero's poses.

- `make_jobs.py` draws a guide for each simple shape (`guides/`) and writes `jobs1.json`: 19 pieces, seeds 11 and 23, the style
  model `torui` at step 1250, run from the project's root with
  `comfy_gen.py art/generated/tor_t33/jobs1.json --lora tor/torui_1250.safetensors --out art/generated/tor_t33/r1/a` (38 jobs,
  about 14 s each). The guided ones (star, sockets, arrow, note, clock, banner, tube, card frames, plate) repaint their guide
  at denoise 0.70 over 8 steps; the saucers, the medal and the icon's three scenes come from words.
- `picks.json` names the pieces cut for the sheet (option `N`: no glow asked, its halo goes; `G`: a glow kept). The cut is
  TOR-T24's two-background matte: `make_matte_jobs.py` and `matte.py`, copied from `../tor_t24_kit/` (a985e78) with only the
  halo's option changed. From this folder: `python make_matte_jobs.py picks.json jobs_matte.json`, then
  `comfy_gen.py jobs_matte.json --lora none --out r1/m` (48 jobs), then `python matte.py --picks picks.json`. The banner was cut again from seed 23 (`jobs_matte_banner.json`, `make_matte_jobs.py picks.json jobs_matte_banner.json N_banner`):
  seed 11 had uneven squares at its left end. Three black edits came back 1 px off (the second seed's socket, both notes) and were
  moved back by the shift, as the kit's rocket was; the raw ones are `r1/m/*_k_raw.png`.
- `compose.py <poses folder> <out folder>` sets the cat in: `python art/hero/pilot.py <poses folder>` makes the poses (about
  100 s). The cheer in the logo's saucer, the idle in the race's cyan saucer and, recoloured, in each rival's (the crews);
  the racers' saucers are the side saucer with its cyan lights turned to each racer's colour (the colours race.css's `--race-c` held before TOR-T33); the
  idle in the dome icon and the cheer in the beam icon. The cat's places are in `places.json`, shares of each picture.
- `finals.py <out folder>` shrinks the cuts and the composed pictures into `art/sheets/TOR-T33/s1/` as WebP at about 3x their
  size on the sheet; the silver, bronze and steel medals are the gold one recoloured, the rivals' lane the cyan one paled.

## Sheet 2 (chat 3, TOR-T33-Q8 to Q14)

The pictures behind `art/sheets/TOR-T33-sheet2.html`; the raw runs (`r2/`) stay out of git, as `r1/`.

- `compose.py` now stands the cat in front of the cockpit's floor (Q8, Q9): `places.json` gives each place a fifth share, the
  floor's back edge, above which alone the glass lies over the cat; the rim moved down to the hull's front lip (front
  0.527, side 0.44, the dome icon's base 0.775, the beam icon 0.325). The cat's size and place are unchanged.
- `make_jobs2.py` writes `jobs2.json`: two new Restart arrow guides (`againA`, `againB`, a smooth ring with its head on its
  own end; sheet 1's guide had the head at a kink) at denoise 0.60, and the gold medal's ribbon repainted through a mask
  (`guides/medal_ribbon_mask.png`) for a glow; seeds 11 and 23, `torui` at 1250. From the project's root:
  `comfy_gen.py art/generated/tor_t33/jobs2.json --lora tor/torui_1250.safetensors --out art/generated/tor_t33/r2/a` (6 jobs,
  about 12 s each).
- Cut as sheet 1's, all with the glow kept (`picks2.json`, option `G`): from this folder
  `python make_matte_jobs.py picks2.json jobs_matte2.json`, `comfy_gen.py jobs_matte2.json --lora none --out r1/m` (12 jobs,
  about 10 s each this time), `python matte.py --picks picks2.json` (exit 0, no shift).
- `finals2.py <composed folder>` writes `art/sheets/TOR-T33/s2/` (27 WebP, 434 KB): the composed cat pictures, the four
  arrows, the glowing medals (gold and, recoloured, silver, bronze and steel), the finish banner in three pieces
  (`banner_postL`, `banner_postR` and one 77 px period of the chequer, `banner_strip`, which the CSS tiles so the squares
  stay square), and the kit's small panel in purple, green and teal for the ad button (`panel_navy` is the kit's own).

## In the game (chat 4, TOR-T33-Q15 to Q21)

The picked pictures, copied unchanged from `art/sheets/TOR-T33/` into the game (WebP as made by `finals.py` and
`finals2.py`):

- `src/ui/kit/`: `logo_plate` (s1 `plate`), `logo_saucer` (s2 `catsaucer`), `star_gold` and `star_socket` (s1 `starN1`,
  `socketN1`), `again` (s2 `again_A11`), `note` and `noteoff` (s1 `note_11`, `noteoff_11`), `frame_blue`, `frame_orange`,
  `frame_locked` (s1 `frame_*_11`), `panel_ad` (s2 `panel_purple`).
- `src/race/art/`: `crew_c0` to `crew_c4` (s2), `banner_left`, `banner_right`, `banner_strip` (s2 `banner_postL`,
  `banner_postR`, `banner_strip`), `medal_1` to `medal_4` (s2 `medalg23_*`), `tube_rival`, `tube_you`, `clock` (s1).
- `public/`: `apple-touch-icon.png` (180 px, from s2 `icon_beam`), `favicon-32.png` and `favicon-16.png` (from s2
  `icon_face`), resized with Pillow's Lanczos; the 540 px sources are full-bleed squares, the phone rounds the corners.
